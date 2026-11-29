"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { SITE_CONTENT } from "@/lib/content";

const CONFIG = { min: 100, max: 100000, sliderSteps: 1000, maxFileBytes: 5 * 1024 * 1024 };
type FieldErrors = Partial<Record<"name" | "email" | "phone" | "labelType" | "message" | "artwork", string>>;

function quantityFromSlider(position: number) {
  const raw = CONFIG.min * Math.pow(CONFIG.max / CONFIG.min, position / CONFIG.sliderSteps);
  const step = raw <= 1000 ? 100 : raw <= 10000 ? 500 : 5000;
  return Math.min(CONFIG.max, Math.max(CONFIG.min, Math.round(raw / step) * step));
}

export function EnquiryForm() {
  const copy = SITE_CONTENT.enquiry;
  const formRef = useRef<HTMLFormElement>(null);
  const startedAt = useRef<HTMLInputElement>(null);
  const [quantity, setQuantity] = useState(1000);
  const [labelType, setLabelType] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const sliderValue = useMemo(() => Math.round(CONFIG.sliderSteps * Math.log(quantity / CONFIG.min) / Math.log(CONFIG.max / CONFIG.min)), [quantity]);

  useEffect(() => { if (startedAt.current) startedAt.current.value = String(Date.now()); }, []);

  const onFileChange = (next: File | null) => {
    setFile(next);
    setErrors((current) => ({ ...current, artwork: next && !next.type.startsWith("image/") && next.type !== "application/pdf" ? copy.errors.fileType : next && next.size > CONFIG.maxFileBytes ? copy.errors.fileSize : undefined }));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const nextErrors: FieldErrors = {};
    for (const field of ["name", "email", "phone", "labelType"] as const) {
      if (!String(data.get(field) ?? "").trim()) nextErrors[field] = copy.errors.required;
    }
    const email = String(data.get("email") ?? "").trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = copy.errors.email;
    if (file && !file.type.startsWith("image/") && file.type !== "application/pdf") nextErrors.artwork = copy.errors.fileType;
    if (file && file.size > CONFIG.maxFileBytes) nextErrors.artwork = copy.errors.fileSize;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) { setStatus("idle"); return; }

    data.set("quantity", String(quantity));
    if (file) data.set("artwork", file);
    setStatus("sending");
    try {
      const response = await fetch("/api/enquiry", { method: "POST", body: data });
      const result = await response.json() as { ok?: boolean; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error || copy.retryError);
      form.reset();
      setQuantity(1000);
      setLabelType("");
      setFile(null);
      setErrors({});
      if (startedAt.current) startedAt.current.value = String(Date.now());
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  const inputClass = "mt-2 w-full rounded-xl border border-brand-green/25 bg-brand-cream-soft px-4 py-3 text-brand-green outline-none transition focus-visible:border-brand-green focus-visible:ring-2 focus-visible:ring-brand-mint";
  const field = (name: keyof FieldErrors) => errors[name] ? <span className="mt-1 block text-sm text-red-800" id={`${name}-error`}>{errors[name]}</span> : null;

  return (
    <section id="contact" className="surface-light px-6 py-20 sm:px-10 sm:py-28 lg:px-16" aria-labelledby="enquiry-heading">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <p className="max-w-xl text-lg leading-relaxed text-brand-green/80">{copy.intro}</p>
          <h2 id="enquiry-heading" className="mt-4 font-display text-4xl font-extrabold tracking-tight sm:text-6xl">{copy.heading}</h2>
          <p className="mt-8 text-brand-green/85">{copy.preferToTalk} <a className="font-semibold underline decoration-brand-mint decoration-2 underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-green" href="tel:+923007226681">+92-300-7226681</a>.</p>
        </div>
        <form ref={formRef} onSubmit={submit} noValidate className="rounded-3xl border border-brand-green/10 bg-brand-cream-soft p-5 shadow-sm sm:p-8">
          <input ref={startedAt} type="hidden" name="startedAt" />
          <div className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden" aria-hidden="true"><label htmlFor="website">Website</label><input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" /></div>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-semibold">{copy.name}<input className={inputClass} name="name" autoComplete="name" required aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error" : undefined} />{field("name")}</label>
            <label className="text-sm font-semibold">{copy.company}<input className={inputClass} name="company" autoComplete="organization" /></label>
            <label className="text-sm font-semibold">{copy.email}<input className={inputClass} name="email" type="email" autoComplete="email" required aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} />{field("email")}</label>
            <label className="text-sm font-semibold">{copy.phone}<input className={inputClass} name="phone" type="tel" autoComplete="tel" required aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "phone-error" : undefined} />{field("phone")}</label>
            <label className="text-sm font-semibold sm:col-span-2">{copy.labelType}<select className={inputClass} name="labelType" value={labelType} onChange={(event) => setLabelType(event.target.value)} required aria-invalid={!!errors.labelType} aria-describedby={errors.labelType ? "labelType-error" : undefined}><option value="">{copy.chooseLabel}</option>{copy.labelTypes.map((type) => <option key={type} value={type}>{type}</option>)}</select>{field("labelType")}</label>
            <div className="sm:col-span-2">
              <div className="mb-2 flex items-end justify-between gap-4"><label htmlFor="quantity" className="text-sm font-semibold">{copy.quantity}</label><p className="text-right"><strong className="block text-3xl font-bold tabular-nums">{quantity.toLocaleString()}</strong><span className="text-sm">{copy.pieces}</span></p></div>
              <input id="quantity" name="quantitySlider" type="range" min={0} max={CONFIG.sliderSteps} step={1} value={sliderValue} onChange={(event) => setQuantity(quantityFromSlider(Number(event.target.value)))} aria-valuetext={`${quantity.toLocaleString()} ${copy.pieces}`} className="h-2 w-full cursor-pointer accent-brand-green" />
            </div>
            <div className="sm:col-span-2 rounded-2xl bg-brand-green px-5 py-4 text-brand-cream" aria-live="polite"><span className="text-xs uppercase tracking-wider text-brand-cream/70">{copy.orderSummary}</span><p className="mt-1 font-semibold">{labelType || copy.selectLabel} · {quantity.toLocaleString()} {copy.pieces}</p></div>
            <label className="text-sm font-semibold sm:col-span-2">{copy.message}<textarea data-lenis-prevent className={`${inputClass} min-h-32 resize-y`} name="message" aria-invalid={!!errors.message} aria-describedby={errors.message ? "message-error" : undefined} />{field("message")}</label>
            <div className="sm:col-span-2" data-lenis-prevent><label className="text-sm font-semibold" htmlFor="artwork">{copy.artwork}</label><p className="mt-1 text-sm text-brand-green/70">{copy.artworkHelp}</p><input id="artwork" className="mt-2 block w-full text-sm file:mr-4 file:rounded-full file:border-0 file:bg-brand-green file:px-4 file:py-2 file:font-semibold file:text-brand-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-green" type="file" name="artwork" accept="image/*,application/pdf" onChange={(event) => onFileChange(event.target.files?.[0] ?? null)} aria-describedby={errors.artwork ? "artwork-error" : undefined} />{file && <div className="mt-2 flex items-center gap-3 text-sm"><span className="break-all">{file.name}</span><button type="button" className="font-semibold underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-green" onClick={() => { onFileChange(null); const input = formRef.current?.elements.namedItem("artwork"); if (input instanceof HTMLInputElement) input.value = ""; }}>{copy.removeFile}</button></div>}{field("artwork")}</div>
          </div>
          {/* TODO: Add a client-approved CAPTCHA option if spam warrants it. */}
          <div className="mt-6 flex flex-wrap items-center gap-4"><button type="submit" disabled={status === "sending"} className="rounded-full bg-brand-green px-7 py-3.5 font-semibold text-brand-cream transition-colors hover:bg-brand-green-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green disabled:cursor-wait disabled:opacity-60">{status === "sending" ? copy.sending : copy.send}</button><p className="min-h-6 text-sm" aria-live="polite" role="status">{status === "success" ? copy.success : status === "error" ? copy.retryError : Object.keys(errors).length ? copy.errors.generic : ""}</p></div>
        </form>
      </div>
    </section>
  );
}
