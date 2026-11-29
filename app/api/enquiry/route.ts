import { NextResponse, type NextRequest } from "next/server";
import { SITE_CONTENT } from "@/lib/content";

const CONFIG = { maxFileBytes: 5 * 1024 * 1024, windowMs: 60 * 60 * 1000, maxRequests: 5 };
const requestLog = new Map<string, number[]>();

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]!);
}

function error(message: string, status = 400) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

const errors = SITE_CONTENT.enquiry.errors;

export async function POST(request: NextRequest) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return error(errors.invalidSubmission);
  }

  // Bots receive the same success response as a delivered enquiry.
  if (String(form.get("website") ?? "").trim()) return NextResponse.json({ ok: true });
  const startedAt = Number(form.get("startedAt"));
  if (!Number.isFinite(startedAt) || Date.now() - startedAt < 3000 || Date.now() - startedAt > 24 * 60 * 60 * 1000) {
    return NextResponse.json({ ok: true });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  const now = Date.now();
  const recent = (requestLog.get(ip) ?? []).filter((time) => now - time < CONFIG.windowMs);
  if (recent.length >= CONFIG.maxRequests) return error(errors.tooManyRequests, 429);
  recent.push(now);
  requestLog.set(ip, recent);

  const value = (key: string) => {
    const field = form.get(key);
    return typeof field === "string" ? field.trim() : "";
  };
  const name = value("name");
  const company = value("company");
  const email = value("email");
  const phone = value("phone");
  const labelType = value("labelType");
  const message = value("message");
  const quantity = Number(value("quantity"));
  const labels = SITE_CONTENT.enquiry.labelTypes as readonly string[];

  if (!name || name.length > 120) return error(errors.checkName);
  if (company.length > 160) return error(errors.companyTooLong);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return error("Enter a valid email address.");
  if (!phone || phone.length > 40) return error(errors.invalidPhone);
  if (!labels.includes(labelType)) return error(errors.invalidLabel);
  if (!Number.isInteger(quantity) || quantity < 100 || quantity > 100000) return error(errors.invalidQuantity);
  if (message.length > 5000) return error(errors.messageTooLong);

  const upload = form.get("artwork");
  let attachment: { filename: string; content: string } | undefined;
  if (upload instanceof File && upload.size > 0) {
    if (upload.size > CONFIG.maxFileBytes) return error(errors.fileTooLarge);
    if (!(upload.type.startsWith("image/") || upload.type === "application/pdf")) return error(errors.invalidFileType);
    const safeName = upload.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 180) || "artwork";
    attachment = { filename: safeName, content: Buffer.from(await upload.arrayBuffer()).toString("base64") };
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.ENQUIRY_TO;
  const from = process.env.ENQUIRY_FROM;
  if (!apiKey || !to || !from) {
    console.warn("Enquiry email is not configured: set RESEND_API_KEY, ENQUIRY_TO, and ENQUIRY_FROM.");
    return error(errors.notConfigured, 500);
  }

  const fields = [
    [SITE_CONTENT.enquiry.name, name], [SITE_CONTENT.enquiry.company, company || "—"], [SITE_CONTENT.enquiry.email, email], [SITE_CONTENT.enquiry.phone, phone],
    [SITE_CONTENT.enquiry.labelType, labelType], [SITE_CONTENT.enquiry.quantity, `${quantity.toLocaleString()} ${SITE_CONTENT.enquiry.pieces}`], [SITE_CONTENT.enquiry.message, message],
  ] as const;
  const subject = `${SITE_CONTENT.enquiry.subjectPrefix} ${labelType}, ${quantity.toLocaleString()} ${SITE_CONTENT.enquiry.pieces}, ${name}`;
  const text = fields.map(([label, content]) => `${label}:\n${content}`).join("\n\n");
  const html = `<div>${fields.map(([label, content]) => `<p><strong>${escapeHtml(label)}</strong><br>${escapeHtml(content).replace(/\n/g, "<br>")}</p>`).join("")}</div>`;
  const payload: Record<string, unknown> = {
    from,
    to: [to],
    ...(process.env.ENQUIRY_CC ? { cc: [process.env.ENQUIRY_CC] } : {}),
    reply_to: email,
    subject,
    text,
    html,
    ...(attachment ? { attachments: [attachment] } : {}),
  };

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) return error(errors.sendFailed, 502);
    return NextResponse.json({ ok: true });
  } catch {
    return error(errors.sendFailed, 502);
  }
}
