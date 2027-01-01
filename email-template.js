// Voucher email: edit the wording here
const logo = require('./logo-data');
const WA_COMMUNITY = 'https://chat.whatsapp.com/E8eU0K7VayHG47RjwZvWbG';
const LINKS = [
  ['WHATSAPP COMMUNITY', 'Join our community', WA_COMMUNITY],
  ['INSTAGRAM', 'ihub_school_<wbr>of_learning', 'https://www.instagram.com/ihub_school_of_learning'],
  ['LINKEDIN', 'IHUB School', 'https://www.linkedin.com/company/ihubschool/'],
  ['WEBSITE', 'ihubschool.com', 'https://ihubschool.com/']
];
const TAGLINE = 'Kerala’s most advanced AI and robotics institute';

const row = (html, style = '') => `<tr><td align="center" style="padding:11px 24px;${style}">${html}</td></tr>`;
const tile = ([name, label, url]) => `<td width="50%" style="padding:5px"><a href="${url}" style="display:block;background:#0f1a10;border:1px solid #1f3320;border-radius:10px;padding:12px 8px;text-decoration:none;text-align:center"><span style="display:block;font-size:10px;letter-spacing:1px;color:#8b978d">${name}</span><span style="display:block;font-size:13px;font-weight:bold;color:#8be835;word-break:break-word">${label}</span></a></td>`;

const escape = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

module.exports = (code, email, name) => ({
  subject: `Your IHUB voucher code: ${code}`,
  attachments: [{ filename: 'ihub-logo.png', content: logo, cid: 'ihublogo' }],
  html: `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#030503">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#030503"><tr><td align="center" style="padding:16px 8px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#080e09" style="max-width:600px;background:#080e09;border-top:7px solid #7ee030;border-radius:20px;font-family:Arial,sans-serif;color:#9ba79d;font-size:15px;line-height:1.6">
${row(`<span style="display:inline-block;background:#ffffff;border-radius:10px;padding:8px 14px"><img src="cid:ihublogo" width="130" alt="IHUB School of Learning" style="display:block"></span><div style="font-size:12px;letter-spacing:1px;text-transform:uppercase;padding-top:10px">${TAGLINE}</div>`, 'padding-top:30px')}
${row(`<div style="font-size:20px;font-weight:bold;color:#ffffff">Hello ${escape(name)},</div>`)}
${row(`<h1 style="margin:0;font-size:24px;line-height:1.35;color:#ffffff">Here is a small gift from us to <span style="color:#7ee030">propel your career forward!</span></h1>`)}
${row(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0f1a10;border:1px solid #1f3320;border-radius:16px">
<tr><td align="center" style="padding:18px 14px 12px"><div style="font-size:11px;letter-spacing:1.5px;font-weight:bold">VOUCHER CODE</div><div style="font-family:Consolas,monospace;font-size:36px;font-weight:bold;color:#8be835">${code}</div></td></tr>
<tr><td style="padding:0 16px"><div style="background:#1c3310;border:1px solid #4c8a24;border-radius:12px;padding:18px;text-align:center"><div style="font-size:21px;font-weight:bold;line-height:1.4;color:#ffffff">Congratulations! You can get a <span style="color:#8be835">10% discount</span> on all courses and internships.</div><div style="font-size:19px;font-weight:bold;color:#8be835;padding-top:12px">Valid until May 2027</div></div></td></tr>
<tr><td align="center" style="padding:14px 16px 18px"><div style="font-size:11px;letter-spacing:1.5px">REGISTERED EMAIL</div><div style="font-size:14px;font-weight:bold;color:#ffffff;word-break:break-all">${email}</div></td></tr></table>`)}
${row(`<div style="text-align:left"><div style="font-size:17px;font-weight:bold;color:#7ee030">How to use it</div><ol style="margin:6px 0 0;padding-left:20px"><li>Keep this email safe.</li><li>Share your code with our team when you enquire about a course or internship.</li></ol></div>`)}
${row(`<div style="font-size:17px;font-weight:bold;color:#7ee030;padding-bottom:6px">Follow for more updates</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${tile(LINKS[0])}${tile(LINKS[1])}</tr><tr>${tile(LINKS[2])}${tile(LINKS[3])}</tr></table>`)}
${row(`<div style="border-top:1px solid #1f3320;padding-top:18px;font-size:12px;color:#8b978d"><div style="font-size:16px;font-weight:bold;color:#ffffff">IHUB <span style="color:#7ee030">School of Learning</span></div><div>${TAGLINE}</div><div>You received this email because this address was used to request a voucher.</div><div style="font-size:14px;color:#ffffff;padding:6px 0">Have questions? WhatsApp <a href="https://wa.me/917902899111" style="color:#8be835">7902899111</a> or email <a href="mailto:teamihsl31@gmail.com" style="color:#8be835">teamihsl31@gmail.com</a></div><div>© 2027 IHUB School of Learning</div></div>`, 'padding-bottom:24px')}
</table></td></tr></table></body></html>`,
  text: `Hello ${name},

${TAGLINE}

Here is a small gift from us to propel your career forward!

Voucher code: ${code}
Congratulations! You can get a 10% discount on all courses and internships.
Valid until May 2027
Registered email: ${email}

How to use it
1. Keep this email safe.
2. Share your code with our team when you enquire about a course or internship.

Follow for more updates
${LINKS.map(([n, , u]) => `${n}: ${u}`).join('\n')}

Have questions? WhatsApp 7902899111 or email teamihsl31@gmail.com
IHUB School of Learning`
});
