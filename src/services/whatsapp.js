export const sendOrderReceived = async (customerPhone, customerName, serialNumber) => {
  const message = `Hello ${customerName}, your order ${serialNumber} has been received at Shoe Express. We will notify you as soon as it is ready. Thank you!`;

  // Real API call — replace with actual credentials when ready
  // const response = await fetch(`https://graph.facebook.com/v18.0/${PHONE_NUMBER_ID}/messages`, {
  //   method: 'POST',
  //   headers: {
  //     'Authorization': `Bearer ${ACCESS_TOKEN}`,
  //     'Content-Type': 'application/json'
  //   },
  //   body: JSON.stringify({
  //     messaging_product: 'whatsapp',
  //     to: customerPhone,
  //     type: 'text',
  //     text: { body: message }
  //   })
  // });

  console.log('WhatsApp sent:', message);
  return { success: true, message, timestamp: new Date().toISOString() };
};

export const sendOrderReady = async (customerPhone, customerName, serialNumber) => {
  const message = `Hello ${customerName}, your order ${serialNumber} is now ready for pickup at Shoe Express. We look forward to seeing you!`;

  console.log('WhatsApp sent:', message);
  return { success: true, message, timestamp: new Date().toISOString() };
};
