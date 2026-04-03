const Anthropic = require('@anthropic-ai/sdk');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method not allowed' };
  }

  let data;
  try {
    data = JSON.parse(event.body);
  } catch {
    return { statusCode: 400, body: 'Invalid JSON' };
  }

  const { name, email, company, message, package: pkg } = data;
  if (!name || !email || !message) {
    return { statusCode: 400, body: 'Missing required fields' };
  }

  // Send via AgentMail
  const agentMailOrg = process.env.AGENTMAIL_ORG_ID;
  const agentMailKey = process.env.AGENTMAIL_API_KEY;

  const subject = `New Lead from makebox.ai — ${name}${pkg ? ` (${pkg})` : ''}`;
  const body = `New contact form submission from makebox.ai landing page:

Name: ${name}
Email: ${email}
Company/Website: ${company || 'Not provided'}
Package interested in: ${pkg || 'Not selected'}

Message:
${message}

---
Reply to: ${email}`;

  try {
    const res = await fetch('https://api.agentmail.to/v0/inboxes/okxi@agentmail.to/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${agentMailKey}`
      },
      body: JSON.stringify({
        to: ['sales@makebox.ai'],
        subject,
        text: body,
        reply_to: email
      })
    });

    if (!res.ok) {
      const err = await res.text();
      console.error('AgentMail error:', err);
      throw new Error('AgentMail failed');
    }

    // Auto-reply to client
    await fetch('https://api.agentmail.to/v0/inboxes/okxi@agentmail.to/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${agentMailKey}`
      },
      body: JSON.stringify({
        to: [email],
        subject: `Got your message, ${name.split(' ')[0]}! — MAKEBOX.AI`,
        text: `Hi ${name.split(' ')[0]},

Thanks for reaching out to MAKEBOX.AI!

We've received your message and will get back to you within 24 hours.

In the meantime, feel free to explore our services at https://agents.makebox.ai

Best,
Oksana
MAKEBOX.AI — AI Agents & Automation
sales@makebox.ai`
      })
    });

    return { statusCode: 200, body: JSON.stringify({ ok: true }) };
  } catch (err) {
    console.error('Contact form error:', err);
    return { statusCode: 500, body: JSON.stringify({ error: 'Failed to send' }) };
  }
};
