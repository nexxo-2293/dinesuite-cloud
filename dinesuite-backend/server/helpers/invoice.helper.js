// helpers/invoice.helper.js
const PDFDocument = require('pdfkit');
const fs = require('fs');

function generateInvoicePdf(paymentDetails, hotelDetails, planDetails, razorpayPaymentEntity) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 50, left: 50, right: 50, bottom: 50 }
    });

    // --- FONT HANDLING ---
    const regularFontPath = 'assets/fonts/NotoSans-Regular.ttf';
    const boldFontPath = 'assets/fonts/NotoSans-Bold.ttf';

    let fontRegular = 'Helvetica';
    let fontBold = 'Helvetica-Bold';

    try {
      if (fs.existsSync(regularFontPath) && fs.existsSync(boldFontPath)) {
        doc.registerFont('Noto-Sans-Regular', regularFontPath);
        doc.registerFont('Noto-Sans-Bold', boldFontPath);
        fontRegular = 'Noto-Sans-Regular';
        fontBold = 'Noto-Sans-Bold';
        console.log('INFO: Using custom Noto Sans fonts for PDF generation.');
      } else {
        console.warn('WARN: Noto Sans font files not found in assets/fonts. Falling back to default PDF fonts. Invoice layout may be affected.');
      }
    } catch (fontError) {
      console.error("FONT REGISTRATION ERROR:", fontError.message);
      console.warn("Falling back to default PDF fonts.");
    }


    const buffers = [];
    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => resolve(Buffer.concat(buffers)));
    doc.on('error', reject);

    let y = 50;

    /* ================= HEADER ================= */
    doc.font(fontBold).fontSize(20);
    doc.text('TAX INVOICE', 50, y, { align: 'center' });
    y += 40;

    /* ================= SELLER / BUYER ================= */
    doc.fontSize(10).font(fontBold);
    doc.text('Sold By:', 50, y);
    doc.text('Bill To:', 350, y);

    y += 15;

    doc.font(fontRegular);
    doc.text('Dine Suite Technologies', 50, y);
    doc.text(hotelDetails.name, 350, y, { width: 180 });

    y += 15;
    doc.text('Pune, Maharahtra, India', 50, y);
    doc.text(paymentDetails.billingAddress || hotelDetails.address, 350, y, {
      width: 180
    });

    y += 15;
    doc.text('GSTIN: 29ABCDE1234F1Z5', 50, y);

    if (paymentDetails.gstNumber) {
      doc.text(`GSTIN: ${paymentDetails.gstNumber}`, 350, y);
    }

    y += 25;
    doc.moveTo(50, y).lineTo(545, y).stroke();
    y += 20;

    /* ================= INVOICE META ================= */
    doc.font(fontBold).text('Invoice No:', 50, y);
    doc.font(fontRegular).text(paymentDetails.razorpayOrderId, 130, y);

    doc.font(fontBold).text('Invoice Date:', 350, y);
    doc.font(fontRegular).text(
      new Date(paymentDetails.createdAt).toLocaleDateString('en-IN'),
      445,
      y
    );

    y += 15;

    doc.font(fontBold).text('Payment ID:', 50, y);
    doc.font(fontRegular).text(paymentDetails.razorpayPaymentId, 130, y);

    doc.font(fontBold).text('Payment Method:', 350, y);
    doc.font(fontRegular).text(
      razorpayPaymentEntity.method.toUpperCase(),
      445,
      y
    );

    y += 25;

    /* ================= TABLE HEADER ================= */
    doc.rect(50, y, 495, 20).fill('#eeeeee');
    doc.fillColor('#000').font(fontBold);

    doc.text('Description', 55, y + 6);
    doc.text('Amount (₹)', 300, y + 6, { width: 80, align: 'right' });
    doc.text('GST (₹)', 390, y + 6, { width: 70, align: 'right' });
    doc.text('Total (₹)', 470, y + 6, { width: 70, align: 'right' });

    y += 30;

    /* ================= TABLE ROW ================= */
    doc.font(fontRegular);

    doc.text(
      `Subscription: ${planDetails.name}\nValidity: ${planDetails.duration} Days`,
      55,
      y,
      { width: 230 }
    );

    doc.text(paymentDetails.amount.toFixed(2), 300, y, {
      width: 80,
      align: 'right'
    });

    doc.text(paymentDetails.gstAmount.toFixed(2), 390, y, {
      width: 70,
      align: 'right'
    });

    doc.text(paymentDetails.finalAmount.toFixed(2), 470, y, {
      width: 70,
      align: 'right'
    });

    y += 40;
    doc.moveTo(50, y).lineTo(545, y).stroke();
    y += 20;

    /* ================= TOTALS ================= */
    doc.font(fontRegular);

    doc.text('Subtotal:', 350, y, { width: 120, align: 'right' });
    doc.text(`₹${paymentDetails.amount.toFixed(2)}`, 470, y, { align: 'right' });

    y += 15;
    doc.text('GST (18%):', 350, y, { width: 120, align: 'right' });
    doc.text(`₹${paymentDetails.gstAmount.toFixed(2)}`, 470, y, {
      align: 'right'
    });

    y += 20;
    doc.font(fontBold).fontSize(13);
    doc.text('Grand Total:', 350, y, { width: 120, align: 'right' });
    doc.text(`₹${paymentDetails.finalAmount.toFixed(2)}`, 470, y, {
      align: 'right'
    });

    doc.fontSize(14).fillColor('green');
    doc.text('PAID', 50, y);

    doc.fillColor('#000');
    y += 40;

    /* ================= FOOTER ================= */
    if (y < 720) y = 720;

    doc.moveTo(50, y).lineTo(545, y).stroke();
    y += 10;

    doc.fontSize(9).font(fontBold).text('Notes:', 50, y);
    y += 12;

    doc.font(fontRegular);
    doc.text(
      '• This is a computer-generated invoice.\n• Subscription fees are non-refundable once activated.\n• For support, contact support@dinesuite.com',
      50,
      y,
      { width: 495 }
    );

    doc.end();
  });
}

module.exports = { generateInvoicePdf };