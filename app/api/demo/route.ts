import { NextResponse } from "next/server";
import { Resend } from "resend";
import { recordLead } from "@/lib/leads";
import { SITE_URL } from "@/lib/site";
import { EVAL_FILE_NAME } from "@/lib/eval";
import { issueDownloadToken } from "@/lib/eval-token";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FROM = process.env.DEMO_FROM_EMAIL;
const TO = process.env.DEMO_TO_EMAIL;
// Where replies to the visitor's confirmation email land. DEMO_TO_EMAIL is an
// internal notification inbox and isn't a valid reply destination, so the
// auto-responder points at a monitored, public-facing address instead.
const SALES_EMAIL = process.env.SALES_EMAIL || "sales@procela.ai";
const RESEND_API_KEY = process.env.RESEND_API_KEY;

const resend = RESEND_API_KEY ? new Resend(RESEND_API_KEY) : null;

function isEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

function escapeHtml(v: string) {
  return v.replace(
    /[<>&"]/g,
    (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" })[c] as string,
  );
}

type ReplyConfig = {
  subject: string;
  heading: string;
  intro: string;
  links: { label: string; href: string }[];
};

/** Per-intent copy and links for the automated confirmation sent to the
 *  person who submitted the form. Links are absolute (email clients need it). */
function replyConfig(intent: string, downloadToken?: string): ReplyConfig {
  const S = SITE_URL;
  switch (intent) {
    case "pilot":
      return {
        subject: "Thanks — let's scope your Procela pilot",
        heading: "Thanks for your interest in a pilot",
        intro:
          "We've received your request and a member of our team will reach out shortly to scope a pilot and map it to your environment. In the meantime, a few things you might find useful:",
        links: [
          { label: "How a pilot runs", href: `${S}/pilot` },
          { label: "Take the interactive tour", href: `${S}/tour` },
          { label: "Security & deployment", href: `${S}/security` },
        ],
      };
    case "starter-kit":
      return {
        subject: "Your Data Governance Starter Kit",
        heading: "Your Starter Kit is ready",
        intro:
          "Thanks for downloading the Data Governance Starter Kit. If the download didn't start automatically, you can grab it below — and the companion article walks through how to use it:",
        links: [
          { label: "Download the Starter Kit (.xlsx)", href: `${S}/downloads/procela-data-governance-starter-kit.xlsx` },
          { label: "Where to begin with data governance", href: `${S}/resources/blog/where-to-begin-with-data-governance` },
          { label: "Take the interactive tour", href: `${S}/tour` },
        ],
      };
    case "scorecard":
      return {
        subject: "Your Governance Scorecard Template",
        heading: "Your Scorecard Template is ready",
        intro:
          "Thanks for downloading the Governance Scorecard Template. If the download didn't start automatically, you can grab it below — and the companion article explains what belongs on a scorecard:",
        links: [
          { label: "Download the Scorecard Template (.xlsx)", href: `${S}/downloads/procela-governance-scorecard-template.xlsx` },
          { label: "What belongs on a governance scorecard", href: `${S}/resources/blog/what-belongs-on-a-governance-scorecard` },
          { label: "Take the interactive tour", href: `${S}/tour` },
        ],
      };
    case "value-model":
      return {
        subject: "Your Governance Value Model Worksheet",
        heading: "Your Value Model Worksheet is ready",
        intro:
          "Thanks for downloading the Governance Value Model Worksheet. If the download didn't start automatically, you can grab it below — and the companion article walks through how to measure the value of governance:",
        links: [
          { label: "Download the Value Model Worksheet (.xlsx)", href: `${S}/downloads/procela-governance-value-model.xlsx` },
          { label: "How to measure the value of data governance", href: `${S}/resources/blog/measuring-the-value-of-data-governance` },
          { label: "Take the interactive tour", href: `${S}/tour` },
        ],
      };
    case "eval":
      return {
        subject: "Your Procela evaluation download",
        heading: "Your evaluation build is ready",
        intro:
          `Thanks for trying Procela. Download ${EVAL_FILE_NAME}, unzip it, then run "docker compose -f docker-compose.eval.yml up" and open http://localhost:3000 — no config edits and no docker login needed. Sign in with the Test Accounts on the login screen. The full quick-start is on the download page:`,
        links: [
          {
            label: `Download ${EVAL_FILE_NAME}`,
            href: downloadToken
              ? `${S}/api/download/eval?t=${encodeURIComponent(downloadToken)}`
              : `${S}/api/download/eval`,
          },
          { label: "Quick-start steps", href: `${S}/download` },
          { label: "Take the interactive tour", href: `${S}/tour` },
        ],
      };
    case "partner":
      return {
        subject: "Thanks for your interest in the Procela Partner Program",
        heading: "Thanks for your interest in partnering",
        intro:
          "We've received your application and a member of our partnerships team will reach out shortly to talk through how we'd work together. In the meantime, a few things you might find useful:",
        links: [
          { label: "Explore the platform", href: `${S}/platform` },
          { label: "Take the interactive tour", href: `${S}/tour` },
          { label: "Security & deployment", href: `${S}/security` },
        ],
      };
    default: // demo
      return {
        subject: "Thanks for requesting a Procela demo",
        heading: "Thanks for requesting a demo",
        intro:
          "We've received your request and a member of our team will reach out shortly to schedule a walkthrough tailored to your environment. In the meantime, a few things you might find useful:",
        links: [
          { label: "Take the interactive tour", href: `${S}/tour` },
          { label: "Explore the platform", href: `${S}/platform` },
          { label: "Security & deployment", href: `${S}/security` },
        ],
      };
  }
}

/** Build the confirmation email (html + text) sent back to the submitter. */
function buildConfirmation(intent: string, name: string, downloadToken?: string) {
  const r = replyConfig(intent, downloadToken);
  const firstName = name.split(/\s+/)[0] || "";
  const greetHtml = firstName ? `Hi ${escapeHtml(firstName)},` : "Hi,";
  const greetText = firstName ? `Hi ${firstName},` : "Hi,";

  const linksHtml = r.links
    .map(
      (l) =>
        `<li style="margin:0 0 10px"><a href="${l.href}" style="color:#2f7052;font-weight:600;text-decoration:underline">${escapeHtml(l.label)} &rarr;</a></li>`,
    )
    .join("");

  const html =
    `<div style="font-family:Arial,Helvetica,sans-serif;color:#0d1f17;max-width:560px;margin:0 auto;padding:8px">` +
    `<div style="margin:0 0 20px"><img src="${SITE_URL}/procela-logo.png" alt="Procela" width="115" height="32" style="display:block;border:0;height:32px;width:auto"></div>` +
    `<h2 style="font-size:20px;margin:0 0 14px;color:#0d1f17">${escapeHtml(r.heading)}</h2>` +
    `<p style="font-size:15px;line-height:1.6;margin:0 0 10px">${greetHtml}</p>` +
    `<p style="font-size:15px;line-height:1.6;margin:0 0 16px">${escapeHtml(r.intro)}</p>` +
    `<ul style="font-size:15px;line-height:1.6;padding-left:18px;margin:0 0 20px">${linksHtml}</ul>` +
    `<p style="font-size:15px;line-height:1.6;margin:0 0 16px">Have questions? Contact us at <a href="mailto:${SALES_EMAIL}" style="color:#2f7052;font-weight:600;text-decoration:underline">${SALES_EMAIL}</a>.</p>` +
    `<p style="font-size:15px;line-height:1.6;margin:0">&mdash; The Procela team</p>` +
    `<p style="font-size:12px;color:#6b7a72;margin:22px 0 0">Datalign Technology LLC (DBA Procela) &middot; procela.ai</p>` +
    `</div>`;

  const text = [
    r.heading,
    "",
    greetText,
    r.intro,
    "",
    ...r.links.map((l) => `- ${l.label}: ${l.href}`),
    "",
    `Have questions? Contact us at ${SALES_EMAIL}.`,
    "",
    "— The Procela team",
    "Datalign Technology LLC (DBA Procela) · procela.ai",
  ].join("\n");

  return { subject: r.subject, html, text };
}

export async function POST(req: Request) {
  let data: Record<string, unknown>;
  try {
    data = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = String(data.name ?? "").trim();
  const email = String(data.email ?? "").trim();
  const company = String(data.company ?? "").trim();
  const role = String(data.role ?? "").trim();
  const phone = String(data.phone ?? "").trim();
  const companySize = String(data.companySize ?? "").trim();
  const deployment = String(data.deployment ?? "").trim();
  const industry = String(data.industry ?? "").trim();
  const message = String(data.message ?? "").trim();
  const intent = String(data.intent ?? "demo").trim() || "demo";
  const resource = String(data.resource ?? "").trim();
  const partnerType = String(data.partnerType ?? "").trim();
  const website = String(data.website ?? "").trim();
  const INTENT_LABELS: Record<string, string> = {
    demo: "Demo",
    pilot: "Pilot",
    "starter-kit": "Starter kit",
    scorecard: "Scorecard",
    "value-model": "Value model",
    eval: "Evaluation",
    partner: "Partner",
  };
  const label = INTENT_LABELS[intent] ?? "Demo";
  // Honeypot: bots fill this hidden field. Silently accept and drop.
  const honeypot = String(data.company_website ?? "").trim();

  if (honeypot) {
    return NextResponse.json({ ok: true });
  }

  if (!name || !email || !company) {
    return NextResponse.json(
      { error: "Please fill in your name, work email, and company." },
      { status: 400 },
    );
  }
  if (!isEmail(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  // For the eval intent, mint a short-lived token so the actual file download
  // can be attributed back to this registration when it's redeemed at
  // /api/download/eval. The success response carries it to the client.
  const downloadToken =
    intent === "eval" ? issueDownloadToken({ name, email, company, role }) : undefined;
  const okBody = downloadToken ? { ok: true, downloadToken } : { ok: true };

  // Persist first (best-effort, durable) to every configured sink. A sink
  // hiccup must never drop the request — the email below is another channel.
  let saved = false;
  try {
    saved = await recordLead({
      intent,
      resource,
      name,
      email,
      company,
      role,
      phone,
      companySize,
      deployment,
      industry,
      message,
      partnerType,
      website,
    });
  } catch (err) {
    console.error("Lead persistence failed:", err);
  }

  if (!resend || !FROM || !TO) {
    if (saved) {
      // The lead is safely in the datastore even though email isn't set up.
      return NextResponse.json(okBody);
    }
    console.error(
      "Form not configured: set RESEND_API_KEY, DEMO_FROM_EMAIL, and DEMO_TO_EMAIL " +
        "(or a persistence sink: LEADS_TABLE / LEADS_SHEETS_WEBHOOK_URL).",
    );
    return NextResponse.json(
      { error: "The form isn't configured yet. Please email us directly." },
      { status: 500 },
    );
  }

  const subject = `${label} request - ${company}`;
  const textBody = [
    `Request type: ${label}`,
    resource ? `Resource: ${resource}` : null,
    partnerType ? `Partnership type: ${partnerType}` : null,
    `Name: ${name}`,
    role ? `Role: ${role}` : null,
    `Email: ${email}`,
    phone ? `Phone: ${phone}` : null,
    `Company: ${company}`,
    website ? `Website: ${website}` : null,
    companySize ? `Company size: ${companySize}` : null,
    industry ? `Industry: ${industry}` : null,
    deployment ? `Deployment: ${deployment}` : null,
    "",
    message || "(no message)",
  ]
    .filter((v): v is string => v !== null)
    .join("\n");

  const row = (label: string, value: string) =>
    value ? `<br><strong>${label}:</strong> ${escapeHtml(value)}` : "";
  const htmlBody =
    `<h2>New ${label.toLowerCase()} request</h2>` +
    (resource ? `<p><strong>Resource:</strong> ${escapeHtml(resource)}</p>` : "") +
    (partnerType ? `<p><strong>Partnership type:</strong> ${escapeHtml(partnerType)}</p>` : "") +
    `<p><strong>Name:</strong> ${escapeHtml(name)}` +
    row("Role", role) +
    `<br><strong>Email:</strong> ${escapeHtml(email)}` +
    row("Phone", phone) +
    `<br><strong>Company:</strong> ${escapeHtml(company)}` +
    row("Website", website) +
    row("Company size", companySize) +
    row("Industry", industry) +
    row("Deployment", deployment) +
    `</p>` +
    `<p>${escapeHtml(message || "(no message)").replace(/\n/g, "<br>")}</p>`;

  try {
    const { error } = await resend.emails.send({
      from: FROM,
      to: [TO],
      replyTo: email,
      subject,
      text: textBody,
      html: htmlBody,
    });
    if (error) throw error;

    // Best-effort automated confirmation to the submitter. A failure here must
    // never affect the visitor's response — the request is already captured.
    try {
      const confirmation = buildConfirmation(intent, name, downloadToken);
      const { error: replyError } = await resend.emails.send({
        from: FROM,
        to: [email],
        replyTo: SALES_EMAIL,
        subject: confirmation.subject,
        text: confirmation.text,
        html: confirmation.html,
      });
      if (replyError) throw replyError;
    } catch (replyErr) {
      console.error("Auto-reply send failed:", replyErr);
    }

    return NextResponse.json(okBody);
  } catch (err) {
    console.error("Resend send failed:", err);
    // The lead is still captured in the datastore, so don't make the visitor
    // resubmit — only surface an error when we have no record at all.
    if (saved) {
      return NextResponse.json(okBody);
    }
    return NextResponse.json(
      {
        error:
          "Something went wrong sending your request. Please try again or email us directly.",
      },
      { status: 502 },
    );
  }
}
