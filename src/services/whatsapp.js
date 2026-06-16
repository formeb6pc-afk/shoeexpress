const ACCOUNT_SID = import.meta.env.VITE_TWILIO_ACCOUNT_SID;
const AUTH_TOKEN = import.meta.env.VITE_TWILIO_AUTH_TOKEN;
const FROM = import.meta.env.VITE_TWILIO_WHATSAPP_FROM;
const API_URL = `https://api.twilio.com/2010-04-01/Accounts/${ACCOUNT_SID}/Messages.json`;

const TEMPLATE_ORDER_RECEIVED = 'HX1d0d3028c0ec4a08dd525630365fa7ed';
const TEMPLATE_ORDER_READY = 'HX11f1ea1f03201205d6c7a35a39c256a9';

function toWhatsAppNumber(phone) {
  const digits = phone.replace(/\s+/g, '').replace(/^\+/, '');
  return `whatsapp:+${digits}`;
}

async function sendWhatsAppTemplate(to, contentSid, variables) {
  const params = new URLSearchParams({
    To: toWhatsAppNumber(to),
    From: FROM,
    ContentSid: contentSid,
    ContentVariables: JSON.stringify(variables),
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
    return { success: false, message: JSON.stringify(variables), error: data?.message || 'Unknown error', timestamp: new Date().toISOString() };
  }

  console.log('WhatsApp template sent:', data);
  return { success: true, message: JSON.stringify(variables), messageId: data?.sid, timestamp: new Date().toISOString() };
}

export const sendOrderReceived = async (customerPhone, customerName, serialNumber) => {
  return sendWhatsAppTemplate(customerPhone, TEMPLATE_ORDER_RECEIVED, {
    '1': customerName,
    '2': serialNumber,
  });
};

export const sendOrderReady = async (customerPhone, customerName, serialNumber) => {
  return sendWhatsAppTemplate(customerPhone, TEMPLATE_ORDER_READY, {
    '1': customerName,
    '2': serialNumber,
  });
};
