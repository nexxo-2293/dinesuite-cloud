// helpers/license.helper.js
const crypto = require('crypto');

function generateLicenseFile(hotel, expiryDate, planName) {
  const payload = {
    hotelId:     hotel.id,
    hotelIdCode: hotel.hotelIdCode,
    hotelName:   hotel.name,
    licenseKey:  hotel.licenseKey,
    apiKey:      hotel.licenseKey,
    plan:        planName || 'BASIC',
    expiryDate:  expiryDate.toISOString(),
    generatedAt: new Date().toISOString(),
    features: {
      cloudSync:   true,
      crm:         true,
      multiDevice: planName?.includes('PREMIUM') || false
    }
  };

  const payloadString = JSON.stringify(payload);
  const signature = crypto
    .createHmac('sha256', process.env.LICENSE_SECRET || 'super_secret_key')
    .update(payloadString)
    .digest('hex');

  return Buffer.from(JSON.stringify({ ...payload, signature })).toString('base64');
}

module.exports = { generateLicenseFile };