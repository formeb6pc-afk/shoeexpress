const ACCOUNT_SID = import.meta.env.VITE_TWILIO_ACCOUNT_SID;
const AUTH_TOKEN = import.meta.env.VITE_TWILIO_AUTH_TOKEN;
const FROM = import.meta.env.VITE_TWILIO_WHATSAPP_FROM;
const API_URL = `https://api.twilio.com/2010-04-01/Accounts/${ACCOUNT_SID}/Messages.json`;

function toWhatsAppNumber(phone) {
  const digits = phone.replace(/\s+/g, '').replace(/^\+/, '');
  return `whatsapp:+${digits}`;
}

async function sendWhatsAppMessage(to, body) {
  const params = new URLSearchParams({
    To: toWhatsAppNumber(to),
    From: FROM,
    Body: body,
  });

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${btoa(`${ACCOUNT_SID}:${AUTH_TOKEN}`)}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params,
  });

  const data = await response.json();

  if (!response.ok) {
    console.error('Twilio API error:', data);
    return { success: false, message: body, error: data?.message || 'Unknown error', timestamp: new Date().toISOString() };
  }

  console.log('WhatsApp sent:', data);
  return { success: true, message: body, messageId: data?.sid, timestamp: new Date().toISOString() };
}

export const sendOrderReceived = async (customerPhone, customerName, serialNumber) => {
  const message = `Hello ${customerName}, your order ${serialNumber} has been received at Shoe Express. We will notify you as soon as it is ready. Thank you!`;
  return sendWhatsAppMessage(customerPhone, message);
};

export const sendOrderReady = async (customerPhone, customerName, serialNumber) => {
  const message = `Hello ${customerName}, your order ${serialNumber} is now ready for pickup at Shoe Express. We look forward to seeing you!`;
  return sendWhatsAppMessage(customerPhone, message);
};
