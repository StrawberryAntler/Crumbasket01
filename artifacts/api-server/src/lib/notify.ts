import { ReplitConnectors } from "@replit/connectors-sdk";
import { logger } from "./logger";

// Gmail integration (connection:conn_google-mail_01KD3WSWXVG5Q8CCCQQQNMY5CQ)
// Sends via the Gmail API proxy — do not cache the connectors client, tokens refresh per call.
const NOTIFY_TO = "kevin@crumbbasket.org";

function buildRawMessage(opts: {
  to: string;
  subject: string;
  html: string;
}): string {
  const messageParts = [
    `To: ${opts.to}`,
    `Subject: ${opts.subject}`,
    "MIME-Version: 1.0",
    "Content-Type: text/html; charset=utf-8",
    "",
    opts.html,
  ];
  const message = messageParts.join("\r\n");
  return Buffer.from(message)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendHtmlEmail(opts: {
  to?: string;
  subject: string;
  html: string;
}): Promise<void> {
  const to = opts.to ?? NOTIFY_TO;
  const connectors = new ReplitConnectors();
  const raw = buildRawMessage({
    to,
    subject: opts.subject,
    html: opts.html,
  });

  const response = await connectors.proxy(
    "google-mail",
    "/gmail/v1/users/me/messages/send",
    {
      method: "POST",
      body: JSON.stringify({ raw }),
      headers: { "Content-Type": "application/json" },
    },
  );

  if (!response.ok) {
    const text = await response.text();
    throw new Error(
      `Gmail send failed with status ${response.status}: ${text}`,
    );
  }
}

export async function sendFormNotification(opts: {
  subject: string;
  fields: Record<string, string | number | null | undefined>;
}): Promise<void> {
  const rows = Object.entries(opts.fields)
    .map(
      ([key, value]) =>
        `<tr><td style="padding:4px 12px 4px 0;color:#555;font-weight:600;vertical-align:top;">${escapeHtml(
          key,
        )}</td><td style="padding:4px 0;white-space:pre-wrap;">${escapeHtml(
          String(value ?? "-"),
        )}</td></tr>`,
    )
    .join("");

  const html = `<div style="font-family:sans-serif;font-size:14px;color:#1F3A57;">
    <h2 style="margin:0 0 12px;">${escapeHtml(opts.subject)}</h2>
    <table style="border-collapse:collapse;">${rows}</table>
  </div>`;

  try {
    await sendHtmlEmail({
      to: NOTIFY_TO,
      subject: opts.subject,
      html,
    });

    logger.info({ subject: opts.subject }, "Form notification email sent");
  } catch (err) {
    logger.error(
      { err, subject: opts.subject },
      "Failed to send form notification email",
    );
  }
}
