import { cleanIndianPhone, formatINR } from './format';

export function toWhatsAppNumber(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits;
  const cleaned = cleanIndianPhone(phone);
  return cleaned.length === 10 ? `91${cleaned}` : digits;
}

export function buildWhatsAppUrl(phone, message) {
  const waNumber = toWhatsAppNumber(phone);
  return `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
}

/**
 * Generates the WhatsApp order message sent by the customer to either
 * Main Admin (primary store) or the specific Subadmin (subadmin link).
 */
export function buildOrderMessage(order, lang = 'en', brandName = 'Bhagvathi') {
  const items = order.items || order.order_items || [];
  const itemLines = items.map((item) => {
    const name = lang === 'hi' ? item.product_name_hi || item.product_name_en : item.product_name_en;
    const variant = lang === 'hi' ? item.variant_label_hi || item.variant_label_en : item.variant_label_en;
    const lineTotal = item.line_total ?? item.unit_price * item.quantity;
    return `• ${name} (${variant}) × ${item.quantity} = ${formatINR(lineTotal)}`;
  });

  const paymentLabels = {
    whatsapp: lang === 'hi' ? 'व्हाट्सएप पर तय करें' : 'Confirm on WhatsApp',
    cod: lang === 'hi' ? 'कैश ऑन डिलीवरी (COD)' : 'Cash on Delivery (COD)',
    upi: lang === 'hi' ? 'UPI ट्रांसफर' : 'UPI Transfer',
  };

  if (lang === 'hi') {
    return [
      `नमस्ते! 🙏 मैं *${brandName}* से नया ऑर्डर देना चाहता/चाहती हूँ।`,
      ``,
      `*ऑर्डर नंबर:* ${order.order_number}`,
      order.subadmin_name && order.subadmin_id ? `*पार्टनर:* ${order.subadmin_name}` : '',
      ``,
      `*उत्पाद:*`,
      ...itemLines,
      ``,
      `*कुल राशि:* ${formatINR(order.total_amount)}${Number(order.shipping_fee) === 0 ? ' (मुफ़्त डिलीवरी)' : ` (डिलीवरी ${formatINR(order.shipping_fee)} सहित)`}`,
      `*भुगतान:* ${paymentLabels[order.payment_method] || paymentLabels.whatsapp}`,
      ``,
      `*ग्राहक विवरण:*`,
      `नाम: ${order.customer_name}`,
      `मोबाइल: ${order.customer_phone}`,
      `पता: ${order.address_line}, ${order.city}, ${order.state} - ${order.pin_code}`,
      order.notes ? `नोट: ${order.notes}` : '',
    ]
      .filter((line) => line !== undefined && !(line === '' && false))
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  return [
    `Namaste! 🙏 I would like to place an order from *${brandName}*.`,
    ``,
    `*Order No:* ${order.order_number}`,
    order.subadmin_name && order.subadmin_id ? `*Ordered via:* ${order.subadmin_name}` : '',
    ``,
    `*Items:*`,
    ...itemLines,
    ``,
    `*Total:* ${formatINR(order.total_amount)}${Number(order.shipping_fee) === 0 ? ' (Free Delivery)' : ` (incl. ${formatINR(order.shipping_fee)} delivery)`}`,
    `*Payment:* ${paymentLabels[order.payment_method] || paymentLabels.whatsapp}`,
    ``,
    `*Customer Details:*`,
    `Name: ${order.customer_name}`,
    `Phone: ${order.customer_phone}`,
    `Address: ${order.address_line}, ${order.city}, ${order.state} - ${order.pin_code}`,
    order.notes ? `Note: ${order.notes}` : '',
  ]
    .filter((line) => line !== undefined)
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function buildSubadminShareMessage(subadminName, storeUrl, lang = 'en') {
  if (lang === 'hi') {
    return [
      `नमस्ते! *भगवथी* के शुद्ध देसी गाय घी, ताज़ा देसी अंडे, शुद्ध हल्दी और रोज़मर्रा के ताज़ा उत्पाद अब आप मेरे लिंक से सीधे ऑर्डर कर सकते हैं:`,
      ``,
      `${storeUrl}`,
      ``,
      `— ${subadminName}`,
    ].join('\n');
  }
  return [
    `Namaste! Order pure desi cow ghee, farm-fresh eggs, organic haldi, and daily essentials from *Bhagvathi* directly through my link:`,
    ``,
    `${storeUrl}`,
    ``,
    `— ${subadminName}`,
  ].join('\n');
}

export function buildSellerReplyUrl(order, lang = 'en') {
  const msg =
    lang === 'hi'
      ? `नमस्ते ${order.customer_name} जी! 🙏 *भगवथी* से आपका ऑर्डर *${order.order_number}* (${formatINR(order.total_amount)}) प्राप्त हो गया है। हम जल्द ही डिलीवरी की पुष्टि करेंगे।`
      : `Namaste ${order.customer_name}! 🙏 We have received your *Bhagvathi* order *${order.order_number}* (${formatINR(order.total_amount)}). We will confirm your delivery shortly.`;
  return buildWhatsAppUrl(order.customer_phone, msg);
}
