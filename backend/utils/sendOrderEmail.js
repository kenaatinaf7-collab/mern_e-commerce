const nodemailer = require('nodemailer');

const CURRENCY = 'ETB'; // change if your prices are in another currency

const esc = (v) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function getTransporter() {
  const { EMAIL_USER, EMAIL_PASS } = process.env;
  if (!EMAIL_USER || !EMAIL_PASS) return null;
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: { user: EMAIL_USER, pass: EMAIL_PASS },
  });
}

// Sends a "new order" email to the admin. Never throws into the order flow.
async function sendOrderEmail(order, user) {
  const transporter = getTransporter();
  const to = process.env.ADMIN_EMAIL;
  if (!transporter || !to) {
    console.log('Order email skipped: EMAIL_USER, EMAIL_PASS or ADMIN_EMAIL is missing in .env');
    return;
  }

  const rows = order.orderItems
    .map(
      (i) =>
        `<tr>
          <td style="padding:6px 10px;border-bottom:1px solid #eee">${esc(i.name)}</td>
          <td style="padding:6px 10px;border-bottom:1px solid #eee;text-align:center">${esc(i.qty)}</td>
          <td style="padding:6px 10px;border-bottom:1px solid #eee;text-align:right">${esc(i.price)} ${CURRENCY}</td>
        </tr>`
    )
    .join('');

  const addr = order.shippingAddress || {};
  const addrText = Object.values(addr).filter(Boolean).map(esc).join(', ') || '-';

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px">
      <h2 style="color:#ff6a00">New order on ShopNest</h2>
      <p><strong>Customer:</strong> ${esc(user?.name)} (${esc(user?.email)})</p>
      <p><strong>Order ID:</strong> ${esc(order._id)}</p>
      <table style="width:100%;border-collapse:collapse">
        <thead>
          <tr style="background:#f5f5f5">
            <th style="padding:6px 10px;text-align:left">Product</th>
            <th style="padding:6px 10px">Qty</th>
            <th style="padding:6px 10px;text-align:right">Price</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      <p style="font-size:1.1em"><strong>Total: ${esc(order.totalPrice)} ${CURRENCY}</strong></p>
      <p><strong>Shipping address:</strong> ${addrText}</p>
      <p><strong>Payment:</strong> ${esc(order.paymentMethod)}</p>
    </div>`;

  await transporter.sendMail({
    from: `"ShopNest" <${process.env.EMAIL_USER}>`,
    to,
    subject: `New order: ${order.totalPrice} ${CURRENCY} from ${user?.name || 'a customer'}`,
    html,
  });
}

module.exports = sendOrderEmail;