import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

// Build the SMTP transporter from environment variables
function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 465),
    secure: Number(process.env.SMTP_PORT ?? 465) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, brand, phone, email, city } = body;

    if (!name || !email || !phone) {
      return NextResponse.json(
        { success: false, error: "Name, email, and phone are required." },
        { status: 400 }
      );
    }

    const transporter = createTransporter();
    const fromAddress = `"DineSuite POS" <${process.env.SMTP_FROM_EMAIL}>`;
    const adminEmail = process.env.ADMIN_EMAIL ?? "info@synrova.com";
    const siteUrl = process.env.SITE_URL ?? "https://www.dinesuite.com";

    // ─── 1. Customer Confirmation Email ──────────────────────────────────────
    const customerHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Your Demo Request is Confirmed</title>
</head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:'Segoe UI',sans-serif;">
  <table align="center" width="600" style="margin:40px auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 30px rgba(0,0,0,0.08);">
    <tr>
      <td style="background:#1E3A5F;padding:32px 40px;text-align:center;">
        <h1 style="color:#D4920A;margin:0;font-size:26px;letter-spacing:1px;">DineSuite POS</h1>
        <p style="color:rgba(255,255,255,0.8);margin:8px 0 0;font-size:14px;">Smart Restaurant &amp; Hotel Management</p>
      </td>
    </tr>
    <tr>
      <td style="padding:40px;">
        <h2 style="color:#1E3A5F;margin-top:0;">Hi ${name}, we've received your request! 🎉</h2>
        <p style="color:#555;line-height:1.7;font-size:16px;">
          Thank you for your interest in DineSuite POS. We're excited to show you how our platform can transform operations at <strong>${brand || "your restaurant"}</strong>.
        </p>
        <p style="color:#555;line-height:1.7;font-size:16px;">
          Our team will reach out to you at <strong>${phone}</strong> within <strong>24 hours</strong> to schedule a personalized one-on-one demo session.
        </p>

        <div style="background:#f8f9fa;border-left:4px solid #D4920A;border-radius:8px;padding:20px;margin:28px 0;">
          <p style="margin:0;color:#333;font-size:15px;font-weight:600;">What to expect in your demo:</p>
          <ul style="color:#555;font-size:14px;line-height:2;margin:10px 0 0;padding-left:20px;">
            <li>A guided walkthrough of the full POS dashboard</li>
            <li>CRM, reporting, and multi-outlet management overview</li>
            <li>A customized Q&amp;A session for your specific business needs</li>
          </ul>
        </div>

        <p style="color:#555;line-height:1.7;font-size:16px;">
          In the meantime, feel free to reply to this email with any questions.
        </p>

        <div style="text-align:center;margin-top:36px;">
          <a href="${siteUrl}" style="display:inline-block;background:#1E3A5F;color:#ffffff;text-decoration:none;padding:14px 36px;border-radius:50px;font-weight:700;font-size:15px;">
            Visit DineSuite POS →
          </a>
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding:24px 40px;text-align:center;border-top:1px solid #f0f0f0;">
        <p style="margin:0;color:#aaa;font-size:13px;">
          © ${new Date().getFullYear()} DineSuite POS &nbsp;|&nbsp;
          <a href="https://www.synrova.com" style="color:#aaa;text-decoration:none;">Powered by Synrova Technologies</a>
        </p>
      </td>
    </tr>
  </table>
</body>
</html>
    `;

    // ─── 2. Admin Notification Email ─────────────────────────────────────────
    const adminHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>New Demo Enquiry</title>
</head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:'Segoe UI',sans-serif;">
  <table align="center" width="580" style="margin:40px auto;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
    <tr>
      <td style="background:#1E3A5F;padding:24px 32px;">
        <h2 style="color:#D4920A;margin:0;font-size:20px;">🔔 New Demo Request Received</h2>
        <p style="color:rgba(255,255,255,0.7);margin:6px 0 0;font-size:13px;">DineSuite POS — Sales Notification</p>
      </td>
    </tr>
    <tr>
      <td style="padding:32px;">
        <table width="100%" cellpadding="8" style="border-collapse:collapse;font-size:15px;">
          <tr><td style="color:#888;width:140px;font-weight:600;">Name</td><td style="color:#222;font-weight:700;">${name}</td></tr>
          <tr style="background:#f9f9f9;"><td style="color:#888;font-weight:600;">Brand / Restaurant</td><td style="color:#222;font-weight:700;">${brand || "—"}</td></tr>
          <tr><td style="color:#888;font-weight:600;">Phone</td><td style="color:#222;font-weight:700;">${phone}</td></tr>
          <tr style="background:#f9f9f9;"><td style="color:#888;font-weight:600;">Email</td><td style="color:#222;font-weight:700;">${email}</td></tr>
          <tr><td style="color:#888;font-weight:600;">City / Region</td><td style="color:#222;font-weight:700;">${city || "—"}</td></tr>
          <tr style="background:#f9f9f9;"><td style="color:#888;font-weight:600;">Time Submitted</td><td style="color:#222;">${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST</td></tr>
        </table>

        <div style="margin-top:28px;text-align:center;">
          <p style="color:#555;font-size:14px;margin-bottom:12px;">Please follow up with this lead within 24 hours.</p>
          <a href="tel:${phone}" style="display:inline-block;background:#D4920A;color:#fff;text-decoration:none;padding:12px 30px;border-radius:50px;font-weight:700;font-size:14px;">
            📞 Call ${name}
          </a>
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding:16px 32px;text-align:center;border-top:1px solid #f0f0f0;">
        <p style="margin:0;color:#ccc;font-size:12px;">DineSuite POS Automated Notifications · <a href="https://www.synrova.com" style="color:#ccc;">Synrova Technologies</a></p>
      </td>
    </tr>
  </table>
</body>
</html>
    `;

    // Send customer confirmation email
    try {
      await transporter.sendMail({
        from: fromAddress,
        to: email,
        subject: `Your DineSuite POS Demo Request is Confirmed, ${name}!`,
        html: customerHtml,
      });
      console.log(`[Enquiry API] ✅ Customer email sent to: ${email}`);
    } catch (customerErr) {
      console.error(`[Enquiry API] ❌ Failed to send customer email to ${email}:`, customerErr);
    }

    // Send admin notification email
    try {
      await transporter.sendMail({
        from: fromAddress,
        to: adminEmail,
        replyTo: email, // Admin can reply directly to the lead
        subject: `🔔 New Demo Enquiry: ${name} from ${brand || "Unknown Brand"}`,
        html: adminHtml,
      });
      console.log(`[Enquiry API] ✅ Admin notification sent to: ${adminEmail}`);
    } catch (adminErr) {
      console.error(`[Enquiry API] ❌ Failed to send admin email to ${adminEmail}:`, adminErr);
      // Return partial success — customer already got their email
      return NextResponse.json({
        success: true,
        warning: "Enquiry received but admin notification failed. Check server logs.",
      });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[Enquiry API] Error sending email:", err);
    return NextResponse.json(
      { success: false, error: "Failed to send email. Please try again later." },
      { status: 500 }
    );
  }
}
