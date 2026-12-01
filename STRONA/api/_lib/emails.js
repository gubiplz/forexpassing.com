// Transactional emails sent after the application questionnaire.
//
// Files under api/ that start with "_" are not routed by Vercel, so this is a
// plain module rather than an endpoint.
//
// Two emails, one per outcome:
//   qualified     — we are taking it on; here is what happens next
//   notQualified  — we are not, and here is what would change that
//
// Styled the way Apple writes transactional mail: a white sheet on light grey,
// one large quiet headline, generous space, hairline rules instead of boxes,
// a single pill button, and legal text small and grey at the bottom. Colour is
// used once — on the button — rather than as a banner.
//
// Inline-styled tables throughout, because that is the only layout email
// clients agree on: no flexbox, no grid, no external stylesheet.

const BRAND = 'Forex Passing';
const SITE = 'forexpassing.com';
const TELEGRAM = 'https://t.me/forex_passing_admin';
// The free challenge (/freeaccount) is answered from its own account. Kept in
// step with FREE_TELEGRAM_HREF in src/constants.ts — this file cannot import it,
// because api/ and src/ are built by different toolchains.
const FREE_TELEGRAM = 'https://t.me/FXPassing_free';
const CONTACT = 'contact@forexpassing.com';
// Footer of every email: why the person gets it and how to stop it. Forex Passing keeps no
// mailing list, so "unsubscribe" is a request to the contact inbox (also in List-Unsubscribe).
const UNSUBSCRIBE = `mailto:${CONTACT}?subject=unsubscribe`;
const PRIVACY = `https://${SITE}/privacy`;
const WHY = `You're receiving this because you sent a request on ${SITE}.`;
const TEXT_FOOTER = [
  `${BRAND} · https://${SITE} · ${CONTACT}`,
  'Trading carries risk. A prop firm evaluation can fail and no outcome is',
  'guaranteed. Nothing here is investment advice.',
  '',
  WHY,
  `No more emails from us: ${UNSUBSCRIBE} · Privacy: ${PRIVACY}`,
];

/**
 * Telegram prefills the composer from ?text=, so the chat opens with the first
 * message already written. Two things follow from that: the person does not
 * have to work out how to open, and the desk can tell at a glance which email
 * the conversation came from.
 */
const telegramWith = (message, base = TELEGRAM) => `${base}?text=${encodeURIComponent(message)}`;

const TELEGRAM_ACCEPTED = telegramWith(
  'My application was accepted. I am ready to get funded and start earning payouts. What happens next?',
);

const TELEGRAM_ACCEPTED_FREE = telegramWith(
  'My free challenge application was accepted. I am ready to get started, what happens next?',
  FREE_TELEGRAM,
);

const TELEGRAM_REJECTED = telegramWith(
  'I applied recently and was not accepted. Can we go through what would change that?',
);

const TELEGRAM_INFO = telegramWith(
  'I requested information on your website. Can you walk me through how this works?',
);

// Where the logo is fetched from. The custom domain does not serve yet (its
// Vercel CNAME is behind Cloudflare's proxy), so this points at the deployment
// URL until that is sorted; then set PUBLIC_BASE_URL to https://forexpassing.com.
const ASSETS = process.env.PUBLIC_BASE_URL || 'https://forexpassing-com.vercel.app';

// Apple's neutral ramp, with our green as the one accent.
const PAGE = '#f5f5f7';
const SHEET = '#ffffff';
const INK = '#1d1d1f';
const SUBTLE = '#6e6e73';
const FAINT = '#86868b';
const HAIRLINE = '#d2d2d7';
const ACCENT = '#16a34a';

const FONT =
  "-apple-system,BlinkMacSystemFont,'SF Pro Text','SF Pro Display','Helvetica Neue',Helvetica,Arial,sans-serif";

// Same leash as the channel post and the sheet write: this is awaited before the
// applicant gets an answer, so a provider that hangs instead of failing would
// cost them the response rather than just the email.
const TIMEOUT_MS = 6000;

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** First name only — "Hey Bartholomew Kowalski," reads like a bank letter. */
function firstName(name) {
  const first = String(name ?? '').trim().split(/\s+/)[0];
  return first ? esc(first) : 'there';
}

function shell({ eyebrow, heading, intro, body }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<meta name="color-scheme" content="light" />
<title>${esc(heading)}</title>
</head>
<body style="margin:0;padding:0;background:${PAGE};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAGE};padding:40px 16px;">
    <tr><td align="center">

      <table role="presentation" width="580" cellpadding="0" cellspacing="0"
        style="width:580px;max-width:100%;background:${SHEET};border-radius:18px;overflow:hidden;font-family:${FONT};">

        <!-- wordmark. The alt text is the fallback that matters: most clients
             block remote images by default, so this has to read as the brand
             name on its own. -->
        <tr><td align="center" style="padding:34px 40px 0;">
          <img src="${ASSETS}/logo-email-v2.png" width="128" height="85" alt="${BRAND}"
            style="display:block;margin:0 auto;width:128px;height:auto;border:0;outline:none;text-decoration:none;font-size:13px;font-weight:600;color:${INK};" />
        </td></tr>

        <!-- headline -->
        <tr><td align="center" style="padding:34px 40px 0;">
          ${
            eyebrow
              ? `<div style="font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:${ACCENT};margin-bottom:12px;">${esc(eyebrow)}</div>`
              : ''
          }
          <h1 style="margin:0;color:${INK};font-size:34px;line-height:1.12;font-weight:600;letter-spacing:-.021em;">
            ${esc(heading)}
          </h1>
          ${
            intro
              ? `<p style="margin:16px 0 0;color:${SUBTLE};font-size:17px;line-height:1.5;">${intro}</p>`
              : ''
          }
        </td></tr>

        <!-- body -->
        <tr><td style="padding:32px 40px 40px;color:${INK};font-size:17px;line-height:1.55;">
          ${body}
        </td></tr>

      </table>

      <!-- footer, outside the sheet, the way Apple sets it -->
      <table role="presentation" width="580" cellpadding="0" cellspacing="0" style="width:580px;max-width:100%;font-family:${FONT};">
        <tr><td align="center" style="padding:22px 24px 8px;color:${FAINT};font-size:12px;line-height:1.6;">
          ${BRAND} &nbsp;·&nbsp; <a href="https://${SITE}" style="color:${FAINT};text-decoration:none;">${SITE}</a>
          &nbsp;·&nbsp; <a href="mailto:${CONTACT}" style="color:${FAINT};text-decoration:none;">${CONTACT}</a>
        </td></tr>
        <tr><td align="center" style="padding:0 24px 12px;color:${FAINT};font-size:11px;line-height:1.6;">
          Trading carries risk. A prop firm evaluation can fail and no outcome is guaranteed.
          Nothing here is investment advice.
        </td></tr>
        <tr><td align="center" style="padding:0 24px 22px;color:${FAINT};font-size:11px;line-height:1.6;">
          ${WHY}
          <a href="${UNSUBSCRIBE}" style="color:${FAINT};text-decoration:underline;">Unsubscribe</a>
          &nbsp;·&nbsp; <a href="${PRIVACY}" style="color:${FAINT};text-decoration:underline;">Privacy policy</a>
        </td></tr>
      </table>

    </td></tr>
  </table>
</body>
</html>`;
}

/**
 * Apple's pill button: solid accent, generous padding, no border.
 *
 * The colour is declared three times on purpose, and the repetition is the
 * whole point. A white label on a cell whose fill got stripped is an invisible
 * button — the reader sees a gap where the call to action was, not an ugly one.
 * So: `bgcolor` for the clients that only read attributes, `background-color`
 * rather than the `background` shorthand because sanitizers drop the shorthand
 * on sight (it can carry a URL), and the same fill on the anchor so the button
 * still paints even if the cell loses it.
 *
 * `align="center"` sits alongside `margin:auto` for the same reason: Outlook's
 * Word engine ignores auto margins and would shunt the button to the left.
 */
function button(label, href, color = ACCENT) {
  return `<table role="presentation" align="center" cellpadding="0" cellspacing="0" style="margin:6px auto 0;">
    <tr><td align="center" bgcolor="${color}" style="background-color:${color};border-radius:980px;">
      <a href="${href}" style="display:inline-block;background-color:${color};border-radius:980px;padding:13px 30px;color:#ffffff;font-size:16px;font-weight:600;letter-spacing:-.01em;text-decoration:none;">${label}</a>
    </td></tr>
  </table>`;
}

function hairline(space = 28) {
  return `<div style="height:1px;line-height:1px;font-size:0;background:${HAIRLINE};margin:${space}px 0;">&nbsp;</div>`;
}

/** A step: number in grey, title, one line of detail. Separated by hairlines. */
function step(n, title, desc, last = false) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td width="30" valign="top" style="padding-right:14px;color:${FAINT};font-size:15px;font-weight:600;padding-top:2px;">${n}</td>
      <td valign="top">
        <div style="color:${INK};font-size:17px;font-weight:600;letter-spacing:-.01em;">${title}</div>
        <div style="color:${SUBTLE};font-size:15px;line-height:1.5;margin-top:4px;">${desc}</div>
      </td>
    </tr>
  </table>${last ? '' : hairline(20)}`;
}

/* -------------------------------------------------------------------------- */

/**
 * `free` switches the mail to the /freeaccount offer. Two things have to change
 * together: the sentence about the evaluation, because on that offer WE pay for
 * it and telling the applicant to run their own contradicts the page they just
 * applied from, and the Telegram address, because the free challenge is worked
 * from a different account.
 */
export function qualifiedEmail({ name, free = false }) {
  const opener = free
    ? 'Your application has been accepted. We are covering your prop firm challenge and our desk will pass it and manage the funded account on your behalf.'
    : 'Your application has been accepted. Our desk is ready to run your prop firm evaluation and manage the funded account on your behalf.'
  const telegram = free ? TELEGRAM_ACCEPTED_FREE : TELEGRAM_ACCEPTED

  const body = `
    <p style="margin:0 0 26px;">Hey ${firstName(name)},</p>

    <p style="margin:0 0 30px;color:${SUBTLE};font-size:17px;line-height:1.55;">
      ${opener}
    </p>

    ${hairline(0)}

    <div style="margin:28px 0 22px;font-size:13px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:${FAINT};">
      What happens next
    </div>

    ${step(1, 'Message us on Telegram', 'Onboarding happens there. Bring any questions and we answer them before anything is signed.')}
    ${step(2, 'We check your firm&rsquo;s rules', 'Before we touch anything we confirm the firm allows a third party to trade the account. If it does not, we say so.')}
    ${step(3, 'Agreement, then we trade', 'Risk limits and the split go in writing first. You keep 70% of every payout; we invoice 30% only once the money has reached you.', true)}

    ${hairline(30)}

    ${button('Open Telegram', telegram)}

    <p style="margin:18px 0 0;color:${FAINT};font-size:14px;line-height:1.5;text-align:center;">
      Someone from the team will reach out within one business day.
    </p>

    <p style="margin:26px 0 0;color:${FAINT};font-size:13px;line-height:1.6;">
      Nothing has been charged and nothing is owed. If you would rather talk over email, just reply
      to this message.
    </p>`;

  const text = [
    `Hey ${firstName(name)},`,
    '',
    opener,
    '',
    'WHAT HAPPENS NEXT',
    '1. Message us on Telegram. Onboarding happens there.',
    "2. We check your firm's rules before we touch anything.",
    '3. Agreement in writing, then we trade. You keep 70% of every payout;',
    '   we invoice 30% only once the money has reached you.',
    '',
    `Open Telegram: ${telegram}`,
    '',
    'Someone from the team will reach out within one business day.',
    'Nothing has been charged and nothing is owed.',
    '',
    ...TEXT_FOOTER,
  ].join('\n');

  return {
    subject: `Your ${BRAND} application was accepted`,
    text,
    html: shell({
      eyebrow: 'Application accepted',
      heading: 'You’re in.',
      intro: 'Here is what happens from here.',
      body,
    }),
  };
}

/**
 * The light touch for the information-request form (the one without the
 * questionnaire). These people were not rejected and must not read like they
 * were — no verdict, no conditions. One thank-you, one sentence on what we do,
 * and the two ways to talk to a human. Sent from api/event/subscribe.js for
 * leads that arrive without a `source`.
 */
export function infoEmail({ name }) {
  const body = `
    <p style="margin:0 0 26px;">Hey ${firstName(name)},</p>

    <p style="margin:0 0 22px;color:${SUBTLE};font-size:17px;line-height:1.55;">
      Thanks for reaching out — your request landed with the team.
    </p>

    <p style="margin:0 0 30px;color:${SUBTLE};font-size:17px;line-height:1.55;">
      In one sentence: our desk passes prop firm evaluations and manages the funded account for
      traders, and we only earn a share of a payout after it has actually reached you.
    </p>

    ${hairline(0)}

    <p style="margin:28px 0 24px;color:${SUBTLE};font-size:17px;line-height:1.55;">
      If you want the details — how the split works, which firms we support, what the guarantee
      covers — the fastest way is a short conversation. No commitment on either side.
    </p>

    ${button('Message us on Telegram', TELEGRAM_INFO)}

    <p style="margin:26px 0 0;color:${FAINT};font-size:13px;line-height:1.6;">
      Nothing has been charged and nothing is owed. You can also just reply to this message and a
      person will answer.
    </p>`;

  const text = [
    `Hey ${firstName(name)},`,
    '',
    'Thanks for reaching out — your request landed with the team.',
    '',
    'In one sentence: our desk passes prop firm evaluations and manages the',
    'funded account for traders, and we only earn a share of a payout after it',
    'has actually reached you.',
    '',
    'If you want the details, the fastest way is a short conversation:',
    TELEGRAM_INFO,
    '',
    'Nothing has been charged and nothing is owed. You can also just reply to',
    'this message and a person will answer.',
    '',
    ...TEXT_FOOTER,
  ].join('\n');

  return {
    subject: `Your ${BRAND} information request`,
    text,
    html: shell({
      eyebrow: 'Request received',
      heading: 'Thanks for reaching out.',
      intro: 'Here is what we do, in a minute of reading.',
      body,
    }),
  };
}

/**
 * Currently unwired. api/event/subscribe.js writes only to HQ applicants, so
 * nothing calls this — it is kept whole, and correct, because turning the
 * rejection email back on is meant to stay a one-line decision there rather
 * than a rewrite here. Do not delete without checking that endpoint first.
 */
export function notQualifiedEmail({ name }) {
  const body = `
    <p style="margin:0 0 26px;">Hey ${firstName(name)},</p>

    <p style="margin:0 0 22px;color:${SUBTLE};font-size:17px;line-height:1.55;">
      Thank you for taking the time to fill in the application.
    </p>

    <p style="margin:0 0 30px;color:${SUBTLE};font-size:17px;line-height:1.55;">
      Based on your answers we are not taking this on right now. That is not a judgement on you as a
      trader. It usually comes down to timing, or to the account not being ready yet. We would
      rather say so than take your time.
    </p>

    ${hairline(0)}

    <div style="margin:28px 0 22px;font-size:13px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:${FAINT};">
      What usually changes the answer
    </div>

    ${step('•', 'You can fund an evaluation comfortably', 'Without stretching yourself or using money you need elsewhere.')}
    ${step('•', 'Your prop firm permits third-party trading', 'Some allow it under a written arrangement; others void results outright.')}
    ${step('•', 'You want to start in the next few weeks', 'Rather than at some undecided point later on.', true)}

    ${hairline(30)}

    <p style="margin:0 0 24px;color:${SUBTLE};font-size:17px;line-height:1.55;">
      If any of that changes, apply again or just message us and we will look at it with you. No hard
      feelings and no queue to rejoin.
    </p>

    ${button('Message us', TELEGRAM_REJECTED, '#1d1d1f')}

    <p style="margin:26px 0 0;color:${FAINT};font-size:13px;line-height:1.6;">
      Nothing has been charged and nothing is owed. You can reach us any time by replying to this
      message.
    </p>`;

  const text = [
    `Hey ${firstName(name)},`,
    '',
    'Thank you for taking the time to fill in the application.',
    '',
    'Based on your answers we are not taking this on right now. That is not a',
    'judgement on you as a trader. It usually comes down to timing, or to the',
    'account not being ready yet. We would rather say so than take your time.',
    '',
    'WHAT USUALLY CHANGES THE ANSWER',
    '- You can fund an evaluation comfortably.',
    '- Your prop firm permits third-party trading.',
    '- You want to start in the next few weeks.',
    '',
    `If any of that changes, apply again or message us: ${TELEGRAM_REJECTED}`,
    'Nothing has been charged and nothing is owed.',
    '',
    ...TEXT_FOOTER,
  ].join('\n');

  return {
    subject: `About your ${BRAND} application`,
    text,
    html: shell({
      eyebrow: 'Application reviewed',
      heading: 'Not this time.',
      intro: 'A straight answer, and what would change it.',
      body,
    }),
  };
}

/**
 * Password reset for the partner portal.
 *
 * Supabase Auth sends this one, not sendEmail() below, so it is a template
 * rather than a finished message: `{{ .SiteURL }}`, `{{ .TokenHash }}` and
 * `{{ .Email }}` are filled in by Supabase. Built from the same shell and
 * button as the application mail so a partner cannot tell the two senders
 * apart.
 *
 * The link is on our domain and carries only the token hash; the portal
 * redeems it with verifyOtp (src/pages/PartnerPortal.tsx). `{{ .ConfirmationURL }}`
 * would have put a supabase.co address in our email, and its one-time token
 * can be spent by a mail scanner "clicking" it before the partner does.
 *
 * bin/email-templates.mjs renders it to supabase/email-templates/; that file is
 * what goes into Authentication → Emails → Reset password whenever this changes.
 */
// Supabase "Confirm sign up" template. Same token_hash pattern as the reset link
// below: the link stays on our domain and the portal redeems it with verifyOtp,
// so mail scanners cannot spend the one-time token on a supabase.co address.
export function partnerConfirmTemplate() {
  const link = '{{ .SiteURL }}/partner-portal?token_hash={{ .TokenHash }}&type=email';

  const body = `
    <p style="margin:0 0 26px;">Hi,</p>

    <p style="margin:0 0 30px;color:${SUBTLE};font-size:17px;line-height:1.55;">
      Thanks for opening a ${BRAND} partner account for
      <span style="color:${INK};font-weight:600;">{{ .Email }}</span>. Confirm the address below
      and you will land straight on your dashboard with your referral link.
    </p>

    ${button('Confirm my email', link)}

    <p style="margin:18px 0 0;color:${FAINT};font-size:14px;line-height:1.5;text-align:center;">
      The link works once and expires after 24 hours.
    </p>

    ${hairline(30)}

    <p style="margin:0 0 14px;color:${FAINT};font-size:13px;line-height:1.6;">
      Did not sign up? Ignore this email. Without the confirmation the account stays inactive.
    </p>

    <p style="margin:0;color:${FAINT};font-size:13px;line-height:1.6;word-break:break-all;">
      Button not working? Paste this into your browser:<br />
      <a href="${link}" style="color:${ACCENT};text-decoration:none;">${link}</a>
    </p>`;

  return {
    subject: `Confirm your ${BRAND} partner account`,
    html: shell({
      eyebrow: 'Partner portal',
      heading: 'Confirm your email.',
      intro: 'One click and your partner account is live.',
      body,
    }),
  };
}

export function partnerResetTemplate() {
  const link = '{{ .SiteURL }}/partner-portal?token_hash={{ .TokenHash }}&type=recovery';

  const body = `
    <p style="margin:0 0 26px;">Hi,</p>

    <p style="margin:0 0 30px;color:${SUBTLE};font-size:17px;line-height:1.55;">
      Someone asked to reset the password for the ${BRAND} partner account registered to
      <span style="color:${INK};font-weight:600;">{{ .Email }}</span>. If that was you, set a new
      one below and you will land straight on your dashboard.
    </p>

    ${button('Set a new password', link)}

    <p style="margin:18px 0 0;color:${FAINT};font-size:14px;line-height:1.5;text-align:center;">
      The link works once and expires after one hour.
    </p>

    ${hairline(30)}

    <p style="margin:0 0 14px;color:${FAINT};font-size:13px;line-height:1.6;">
      Did not ask for this? Ignore this email and your password stays as it is. Nobody can change
      it without opening the link above.
    </p>

    <p style="margin:0;color:${FAINT};font-size:13px;line-height:1.6;word-break:break-all;">
      Button not working? Paste this into your browser:<br />
      <a href="${link}" style="color:${ACCENT};text-decoration:none;">${link}</a>
    </p>`;

  return {
    subject: `Reset your ${BRAND} partner password`,
    html: shell({
      eyebrow: 'Partner portal',
      heading: 'Reset your password.',
      intro: 'One link and you are back in.',
      body,
    }),
  };
}

/* -------------------------------------------------------------------------- */

/**
 * Sends one email through Resend.
 *
 * Returns false and logs instead of throwing: the application itself has
 * already been recorded by the time this runs, and a mail outage must never
 * turn a captured lead into a 500 for the person who just applied.
 */
export async function sendEmail({ to, subject, html, text }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.warn('[email] RESEND_API_KEY not set, skipping', subject);
    return false;
  }

  // The domain has to be verified in Resend before this address will send.
  // Until then set RESEND_FROM to onboarding@resend.dev, which only delivers
  // to the Resend account owner — enough to test the flow end to end.
  const from = process.env.RESEND_FROM || `${BRAND} <noreply@${SITE}>`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${key}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject,
        html,
        // A plain-text part is one of the strongest deliverability signals there
        // is: HTML-only mail scores badly with every major filter.
        text,
        reply_to: CONTACT,
        headers: {
          // Gmail and Yahoo expect List-Unsubscribe on anything they treat as bulk.
          // No List-Unsubscribe-Post: one-click (RFC 8058) needs an HTTPS URL, and
          // announcing it next to a mailto-only header reads as a broken setup.
          'List-Unsubscribe': `<${UNSUBSCRIBE}>`,
        },
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) {
      console.error('[email] resend rejected', res.status, (await res.text()).slice(0, 300));
      return false;
    }
    return true;
  } catch (err) {
    console.error('[email] send failed', err);
    return false;
  }
}
