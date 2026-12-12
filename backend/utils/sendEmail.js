// Sends email through the Brevo HTTP API (works on Render free plan, no SMTP needed)
async function sendEmail({ to, subject, html }) {
  const key = process.env.BREVO_API_KEY;
  const from = process.env.MAIL_FROM;

  if (!key || !from) {
    console.log('Email is not configured (BREVO_API_KEY / MAIL_FROM). Skipping email to', to);
    return false;
  }

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': key, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: { name: 'ShopNest', email: from },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
  });

  if (!res.ok) {
    console.error('Brevo error', res.status, await res.text());
    return false;
  }
  return true;
}

module.exports = sendEmail;