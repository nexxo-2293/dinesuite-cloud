// helpers/otp.helper.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { sendOtpEmail } = require('./email.helper');

const OTP_EXPIRY_MINUTES = 10;

/**
 * Generates a 6-digit numeric OTP.
 * @returns {string}
 */
function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Stores or updates an OTP for a given email.
 * @param {string} email - The user's email.
 * @param {string} otp - The OTP to store.
 * @returns {Promise<void>}
 */
async function storeOtp(email, otp) {
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

  await prisma.otp.upsert({
    where: { email },
    update: { otp, expiresAt },
    create: { email, otp, expiresAt },
  });
}

/**
 * Verifies the OTP for a given email.
 * @param {string} email - The user's email.
 * @param {string} otp - The OTP to verify.
 * @returns {Promise<boolean>} - True if valid, false otherwise.
 */
async function verifyOtp(email, otp) {
  const otpRecord = await prisma.otp.findUnique({
    where: { email },
  });

  if (!otpRecord) {
    return false;
  }

  // Check if OTP has expired
  if (new Date() > otpRecord.expiresAt) {
    return false;
  }

  // Check if OTP matches
  if (otpRecord.otp !== otp) {
    return false;
  }
  
  // OTP is correct, delete it after verification
  await prisma.otp.delete({
    where: { email }
  });

  return true;
}

/**
 * Generates, stores, and sends an OTP to the user.
 * @param {string} email - The user's email.
 * @returns {Promise<void>}
 */
async function generateAndSendOtp(email) {
  const otp = generateOtp();
  await storeOtp(email, otp);
  await sendOtpEmail(email, otp);
}

module.exports = {
  generateAndSendOtp,
  verifyOtp,
};
