const PHONE_NUMBER_ID = '1083306971541928';
const ACCESS_TOKEN = 'EAAYrlKOnktcBRkrZAPktM5jiDZAAhqwHIsFZATGoZA0UkzAYmPcVL4CNufMAvWtFBvP4ZCPJ8Gj0ONFZBr5j6pZANZAfZBvn528z7QbhabkLlS7iISFo72BU1yI3hSruWg1K7Bd6bpoFe9iLrZCjx5rIn0P3GuzGjA5bvZCJlDdVZCSwZBkGl0HAwHNX73zOarZCDcOoFPZCjT0qUrUEBsOQePzUKxl5bHI1MBsiWC69edQR8rEBXIQIj4YdkuL8VdT7vUazPceh8WnM2s3XuPMrRS1z35X';
const API_URL = `https://graph.facebook.com/v18.0/${PHONE_NUMBER_ID}/messages`;

async function sendWhatsAppMessage(to, body) {
  // Normalize phone: strip spaces, ensure it starts with country code, no +
  const phone = to.replace(/\s+/g, '').replace(/^\+/, '');

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: phone,
      type: 'text',
      text: { body },
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    console.error('WhatsApp API error:', data);
    return { success: false, message: body, error: data?.error?.message || 'Unknown error', timestamp: new Date().toISOString() };
  }

  console.log('WhatsApp sent:', data);
  return { success: true, message: body, messageId: data?.messages?.[0]?.id, timestamp: new Date().toISOString() };
}

export const sendOrderReceived = async (customerPhone, customerName, serialNumber) => {
  const message = `Hello ${customerName}, your order ${serialNumber} has been received at Shoe Express. We will notify you as soon as it is ready. Thank you!`;
  return sendWhatsAppMessage(customerPhone, message);
};

export const sendOrderReady = async (customerPhone, customerName, serialNumber) => {
  const message = `Hello ${customerName}, your order ${serialNumber} is now ready for pickup at Shoe Express. We look forward to seeing you!`;
  return sendWhatsAppMessage(customerPhone, message);
};
