// routes/billing.routes.js
const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const Razorpay = require('razorpay');
const { PrismaClient } = require('@prisma/client');
const { authenticateToken } = require('../middleware/auth.middleware');
const { generateLicenseFile } = require('../helpers/license.helper');
const { generateInvoicePdf } = require('../helpers/invoice.helper');
const { sendEmailWithAttachment } = require('../helpers/email.helper');

const prisma = new PrismaClient();
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

const GST_RATE = 0.18; // 18%

// ─── Get Active Plans ─────────────────────────────────────────────────────────
router.get('/plans', authenticateToken, async (req, res) => {
  try {
    const plans = await prisma.plan.findMany({ where: { isActive: true }, orderBy: { price: 'asc' } });
    res.json(plans);
  } catch (error) {
    console.error('FETCH PLANS ERROR:', error);
    res.status(500).json({ error: 'Failed to fetch plans' });
  }
});

// ─── Create Payment Order ─────────────────────────────────────────────────────
router.post('/create-order', authenticateToken, async (req, res) => {
  const { hotelId, planId, wantsGstInvoice, billingAddress, gstNumber } = req.body;
  console.log('--- V4 SUBSCRIPTION LOGIC (WITH GST) ---');

  try {
    const plan = await prisma.plan.findUnique({ where: { id: planId } });
    if (!plan) return res.status(404).json({ error: 'Plan not found' });

    const basePrice = Number(plan.price);
    if (!basePrice || isNaN(basePrice) || basePrice <= 0) {
      return res.status(400).json({ error: 'Invalid plan price.' });
    }

    const gstAmount = basePrice * GST_RATE;
    const finalAmount = basePrice + gstAmount;

    const order = await razorpay.orders.create({
      amount: Math.round(finalAmount * 100),
      currency: 'INR',
      receipt: `sub_${Date.now()}`
    });

    await prisma.subscriptionPayment.create({
      data: {
        hotelId,
        amount: basePrice,
        gstAmount: gstAmount, // Always record the GST amount
        finalAmount: finalAmount,
        billingAddress: wantsGstInvoice ? billingAddress : null,
        gstNumber: wantsGstInvoice ? gstNumber : null,
        razorpayOrderId: order.id,
        status: 'CREATED',
        planDuration: plan.duration
      }
    });

    res.json(order);
  } catch (error) {
    console.error('RAZORPAY ERROR:', error);
    res.status(500).json({ error: 'Failed to init subscription' });
  }
});

// ─── Verify Payment ───────────────────────────────────────────────────────────
router.post('/verify', authenticateToken, async (req, res) => {
  const { hotelId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

  try {
    const access = await prisma.hotelAccess.findUnique({
      where: { userId_hotelId: { userId: req.user.userId, hotelId } }
    });
    if (!access) return res.status(403).json({ error: 'You do not have access to this hotel.' });

    // Verify signature
    const body = `${razorpayOrderId}|${razorpayPaymentId}`;
    const expectedSignature = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(body).digest('hex');
    if (expectedSignature !== razorpaySignature) return res.status(400).json({ error: 'Invalid Payment Signature!' });

    const subRecord = await prisma.subscriptionPayment.findUnique({ where: { razorpayOrderId } });
    if (!subRecord) return res.status(404).json({ error: 'Subscription order not found' });
    if (subRecord.status === 'SUCCESS') return res.json({ success: true, message: 'Payment already verified.' });

    const hotel = await prisma.hotel.findUnique({ where: { id: hotelId } });
    if (!hotel) return res.status(404).json({ error: 'Hotel not found' });

    let baseDate = hotel.licenseExpiry && hotel.licenseExpiry > new Date() ? new Date(hotel.licenseExpiry) : new Date();
    baseDate.setDate(baseDate.getDate() + subRecord.planDuration);

    await prisma.$transaction([
      prisma.hotel.update({ where: { id: hotelId }, data: { licenseExpiry: baseDate, isLicenseActive: true } }),
      prisma.subscriptionPayment.update({ where: { id: subRecord.id }, data: { status: 'SUCCESS', razorpayPaymentId } })
    ]);

    const licenseString = generateLicenseFile(hotel, baseDate, 'PREMIUM');
    res.json({ success: true, message: 'Subscription activated', licenseFile: licenseString });
  } catch (error) {
    console.error('VERIFY ERROR:', error);
    res.status(500).json({ error: 'Verification failed' });
  }
});

// ─── Razorpay Webhook for Automated Invoicing ─────────────────────────────────
router.post('/webhook', async (req, res) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const signature = req.headers['x-razorpay-signature'];

  try {
    // 1. Verify Webhook Signature
    const shasum = crypto.createHmac('sha256', secret);
    shasum.update(JSON.stringify(req.body));
    const digest = shasum.digest('hex');

    if (digest !== signature) {
      console.warn('WEBHOOK: Invalid signature');
      return res.status(400).json({ status: 'Invalid signature' });
    }

    const event = req.body;
    console.log('WEBHOOK: Received event:', event.event);

    // 2. Handle the 'payment.captured' event
    if (event.event === 'payment.captured') {
      const paymentEntity = event.payload.payment.entity;
      const { order_id, id: payment_id, email: rzpEmail } = paymentEntity;

      const paymentRecord = await prisma.subscriptionPayment.findUnique({
        where: { razorpayOrderId: order_id },
        include: { hotel: true }
      });

      if (!paymentRecord) {
        console.error(`WEBHOOK: Payment record for order ${order_id} not found.`);
        return res.status(404).send('Payment record not found');
      }

      // Find the primary owner of the hotel to use their email
      const ownerAccess = await prisma.hotelAccess.findFirst({
        where: { hotelId: paymentRecord.hotelId, role: 'OWNER' },
        include: { user: true }
      });

      // Find the plan details
      const plan = await prisma.plan.findFirst({
        where: { duration: paymentRecord.planDuration, price: paymentRecord.amount }
      });

      if (!plan) {
        console.error(`WEBHOOK: Plan details for payment ${paymentRecord.id} not found.`);
        return res.status(404).send('Plan details not found');
      }

      // Update payment ID if it's not already set
      if (!paymentRecord.razorpayPaymentId) {
        await prisma.subscriptionPayment.update({
          where: { id: paymentRecord.id },
          data: { razorpayPaymentId: payment_id, status: 'SUCCESS' } // Also update status here
        });
        paymentRecord.razorpayPaymentId = payment_id;
      }

      // 3. Generate PDF
      console.log(`WEBHOOK: Generating invoice for order ${order_id}...`);
      const pdfData = await generateInvoicePdf(paymentRecord, paymentRecord.hotel, plan, paymentEntity);

      try {
        // 4. Send Email with Invoice
        const recipientEmail = ownerAccess?.user?.email || rzpEmail || paymentRecord.hotel.email;
        console.log(`WEBHOOK: Determined recipient email: ${recipientEmail}`);

        const subject = `Your Invoice for ${paymentRecord.hotel.name} Subscription`;
        const text = `Hi ${paymentRecord.hotel.name},\n\nPlease find attached your invoice for your recent subscription purchase.\n\nThank you for your business!\n\nThe Dine Suite Team`;
        const attachmentFilename = `invoice_${order_id}.pdf`;

        await sendEmailWithAttachment(recipientEmail, subject, text, pdfData, attachmentFilename);

        // 5. Mark as processed
        await prisma.subscriptionPayment.update({
          where: { id: paymentRecord.id },
          data: { status: 'INVOICE_SENT' }
        });

        console.log(`WEBHOOK: Successfully processed and emailed invoice for order ${order_id}.`);

      } catch (emailError) {
        console.error(`WEBHOOK: Invoice generated for ${order_id}, but FAILED to email.`, emailError);
        // Optionally, update status to 'INVOICE_FAILED' to re-try later
        await prisma.subscriptionPayment.update({
          where: { id: paymentRecord.id },
          data: { status: 'INVOICE_FAILED' }
        });
      }
    }

    res.status(200).json({ status: 'ok' });
  } catch (error) {
    console.error('WEBHOOK ERROR:', error);
    res.status(500).send('Webhook processing failed.');
  }
});


// ─── Download License ─────────────────────────────────────────────────────────
router.get('/license/download/:hotelId', authenticateToken, async (req, res) => {
  const { hotelId } = req.params;

  try {
    const access = await prisma.hotelAccess.findUnique({
      where: { userId_hotelId: { userId: req.user.userId, hotelId } }
    });
    if (!access) return res.status(403).json({ error: 'You do not have access to this hotel.' });

    const hotel = await prisma.hotel.findUnique({
      where: { id: hotelId },
      select: { id: true, hotelIdCode: true, name: true, licenseKey: true, licenseExpiry: true }
    });
    if (!hotel) return res.status(404).json({ error: 'Hotel not found' });

    const now = new Date();
    let expiry, planName;

    if (hotel.licenseExpiry) {
      const licenseExpiry = new Date(hotel.licenseExpiry);
      if (licenseExpiry <= now) {
        return res.status(403).json({ error: 'License expired. Please renew your subscription.' });
      }
      expiry = licenseExpiry;
      planName = 'PREMIUM';
    } else {
      expiry = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
      planName = 'TRIAL';
    }

    const licenseString = generateLicenseFile(hotel, expiry, planName);
    const fileName = `synrova_${hotel.hotelIdCode}.lic`;

    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.setHeader('Content-Type', 'application/octet-stream');
    res.send(licenseString);
  } catch (error) {
    console.error('LICENSE DOWNLOAD ERROR:', error);
    res.status(500).json({ error: 'Download failed' });
  }
});

module.exports = router;