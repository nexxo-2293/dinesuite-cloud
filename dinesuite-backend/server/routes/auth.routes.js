// routes/auth.routes.js
const express = require('express');
const router  = express.Router();
const bcrypt  = require('bcrypt');
const jwt     = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const { generateAndSendOtp, verifyOtp } = require('../helpers/otp.helper.js');
const { sendWelcomeEmail } = require('../helpers/email.helper.js');

const prisma = new PrismaClient();
const SECRET = process.env.JWT_SECRET;

// ─── OTP ──────────────────────────────────────────────────────────────────────
router.post('/send-otp', async (req, res) => {
    const { email } = req.body;
    if (!email) {
        return res.status(400).json({ error: 'Email is required' });
    }

    try {
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ error: 'An account with this email already exists.' });
        }

        await generateAndSendOtp(email);
        res.json({ message: 'OTP sent successfully.' });
    } catch (error) {
        console.error('SEND_OTP_ERROR:', error);
        res.status(500).json({ error: 'Failed to send OTP.' });
    }
});

router.post('/verify-otp', async (req, res) => {
    const { email, otp } = req.body;
    if (!email || !otp) {
        return res.status(400).json({ error: 'Email and OTP are required' });
    }

    try {
        const isValid = await verifyOtp(email, otp);
        if (isValid) {
            res.json({ message: 'Email verified successfully.' });
        } else {
            res.status(400).json({ error: 'Invalid or expired OTP.' });
        }
    } catch (error) {
        console.error('VERIFY_OTP_ERROR:', error);
        res.status(500).json({ error: 'Failed to verify OTP.' });
    }
});


// ─── Register Owner ───────────────────────────────────────────────────────────
router.post('/register', async (req, res) => {
  const { email, password, fullName, phoneNumber } = req.body;

  if (!email || !password || !fullName) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash: hashedPassword,
        fullName,
        phoneNumber,
        role:       'HOTEL_OWNER',
        isApproved: false
      }
    });

    // Send welcome email
    await sendWelcomeEmail(user.email, user.fullName);

    res.json({ message: 'Registration successful. Please wait for Admin approval.', userId: user.id });
  } catch (error) {
    console.error('Registration Error:', error);
    res.status(400).json({ error: 'Email already exists or system error.' });
  }
});

// ─── Login Owner ──────────────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user)            return res.status(404).json({ error: 'User not found' });
    if (!user.isApproved) return res.status(403).json({ error: 'Account pending approval' });
    if (!user.isActive)   return res.status(403).json({ error: 'Account disabled' });

    const validPass = await bcrypt.compare(password, user.passwordHash);
    if (!validPass) return res.status(401).json({ error: 'Invalid password' });

    const token = jwt.sign({ userId: user.id, role: user.role }, SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: {
        id:          user.id,
        name:        user.fullName,
        email:       user.email,
        phoneNumber: user.phoneNumber,
        role:        user.role,
        requiresPasswordChange: user.requiresPasswordChange
      }
    });
  } catch (error) {
    console.error('LOGIN ERROR:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// ─── Change Password (Forced on first login) ──────────────────────────────────
router.post('/change-password', async (req, res) => {
  const { email, oldPassword, newPassword } = req.body;

  if (!email || !oldPassword || !newPassword) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const validPass = await bcrypt.compare(oldPassword, user.passwordHash);
    if (!validPass) return res.status(401).json({ error: 'Invalid old password' });

    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    
    await prisma.user.update({
      where: { email },
      data: {
        passwordHash: hashedNewPassword,
        requiresPasswordChange: false
      }
    });

    res.json({ message: 'Password changed successfully.' });
  } catch (error) {
    console.error('CHANGE_PASSWORD_ERROR:', error);
    res.status(500).json({ error: 'Failed to change password.' });
  }
});

module.exports = router;