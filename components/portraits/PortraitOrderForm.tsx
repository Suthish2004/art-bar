"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { calculatePortraitPrice, estimateDelivery, formatPrice, peopleOptions, portraitFinishes, portraitSizes, type Portrait } from "../../data/portraits";
import { openWhatsApp } from "../../lib/whatsapp";

type InitialSelection = { size?: string; finish?: string; people?: string };
type FormValues = { name: string; whatsapp: string; email: string; address: string; city: string; state: string; pincode: string; note: string };
type FormErrors = Partial<Record<keyof FormValues, string>>;

const emptyValues: FormValues = { name: "", whatsapp: "", email: "", address: "", city: "", state: "", pincode: "", note: "" };

function normaliseWhatsApp(value: string) {
  const digits = value.replace(/\D/g, "");
  return digits.startsWith("91") && digits.length === 12 ? digits.slice(2) : digits;
}

export function PortraitOrderForm({ portrait, initialSelection }: { portrait: Portrait; initialSelection: InitialSelection }) {
  const sizeId = portraitSizes.some((size) => size.id === initialSelection.size) ? initialSelection.size! : portraitSizes[1].id;
  const finishId = portraitFinishes.some((finish) => finish.id === initialSelection.finish) ? initialSelection.finish! : portraitFinishes[0].id;
  const parsedPeople = Number(initialSelection.people);
  const people = peopleOptions.some((option) => option.value === parsedPeople) ? parsedPeople : 1;
  const [values, setValues] = useState<FormValues>(emptyValues);
  const [errors, setErrors] = useState<FormErrors>({});

  const size = portraitSizes.find((option) => option.id === sizeId)!;
  const finish = portraitFinishes.find((option) => option.id === finishId)!;
  const price = useMemo(() => calculatePortraitPrice({ basePrice: portrait.basePrice, sizeId, finishId, people }), [portrait.basePrice, sizeId, finishId, people]);
  const delivery = useMemo(() => estimateDelivery(portrait, finishId), [portrait, finishId]);

  function update(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function validate() {
    const next: FormErrors = {};
    if (!values.name.trim()) next.name = "Please enter your full name.";
    const phone = normaliseWhatsApp(values.whatsapp);
    if (!/^[6-9]\d{9}$/.test(phone)) next.whatsapp = "Enter a valid 10-digit Indian WhatsApp number.";
    if (values.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.email)) next.email = "Enter a valid email address.";
    if (!values.address.trim()) next.address = "Please enter your address.";
    if (!values.city.trim()) next.city = "Please enter your city.";
    if (!values.state.trim()) next.state = "Please enter your state.";
    if (!/^[1-9]\d{5}$/.test(values.pincode.trim())) next.pincode = "Enter a valid 6-digit Indian pincode.";
    setErrors(next);
    return { next, phone };
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { next, phone } = validate();
    if (Object.keys(next).length > 0) return;
    const message = [
      "Hi ART BAR,", "", "I would like to place a portrait order.", "",
      `Portrait: ${portrait.title}`, `Size: ${size.label}`, `Finish: ${finish.label}`, `People: ${people}`, "",
      `Estimated Price: ${formatPrice(price.total)}`, "", "Customer Details:",
      `Name: ${values.name.trim()}`, `WhatsApp: ${phone}`, `Email: ${values.email.trim() || "Not provided"}`, "",
      "Address:", values.address.trim(), `${values.city.trim()}, ${values.state.trim()}`, values.pincode.trim(), "",
      "Note:", values.note.trim() || "Please contact me to confirm the order.", "", "Thank you."
    ].join("\n");
    openWhatsApp(message);
  }

  return <section className="order-layout shell">
    <div className="order-intro">
      <p className="eyebrow">A QUIET BEGINNING</p>
      <h1>Order your portrait</h1>
      <p>Tell us where to send it and how to reach you. The ART BAR team will review your request and confirm the final details with you on WhatsApp.</p>
    </div>
    <form className="order-form" onSubmit={submit} noValidate>
      <div className="order-form-fields">
        <div className="order-section-heading"><span>01</span><h2>Your details</h2></div>
        <div className="form-grid">
          <FormField label="Full Name" name="name" value={values.name} error={errors.name} required onChange={(value) => update("name", value)} />
          <FormField label="WhatsApp Number" name="whatsapp" value={values.whatsapp} error={errors.whatsapp} required inputMode="tel" onChange={(value) => update("whatsapp", value)} />
          <FormField label="Email" name="email" value={values.email} error={errors.email} type="email" inputMode="email" onChange={(value) => update("email", value)} />
          <FormField label="Address" name="address" value={values.address} error={errors.address} required wide onChange={(value) => update("address", value)} />
          <FormField label="City" name="city" value={values.city} error={errors.city} required onChange={(value) => update("city", value)} />
          <FormField label="State" name="state" value={values.state} error={errors.state} required onChange={(value) => update("state", value)} />
          <FormField label="Pincode" name="pincode" value={values.pincode} error={errors.pincode} required inputMode="numeric" onChange={(value) => update("pincode", value)} />
          <FormField label="Customer Note" name="note" value={values.note} wide textarea onChange={(value) => update("note", value)} />
        </div>
      </div>
      <div className="order-summary">
        <div className="order-section-heading"><span>02</span><h2>Your portrait order</h2></div>
        <div className="summary-portrait"><Image src={portrait.image} alt={portrait.imageAlt} width={180} height={225} /><div><p className="eyebrow">SELECTED PORTRAIT</p><h3>{portrait.title}</h3><Link href={`/portraits/${portrait.slug}`}>Change portrait</Link></div></div>
        <dl className="summary-details"><div><dt>Size</dt><dd>{size.label}</dd></div><div><dt>Finish</dt><dd>{finish.label}</dd></div><div><dt>People</dt><dd>{people}</dd></div><div><dt>Estimated price</dt><dd>{formatPrice(price.total)}</dd></div><div><dt>Delivery estimate</dt><dd>{delivery.min}–{delivery.max} days</dd></div></dl>
        <p className="summary-note">This is an estimated price. The ART BAR team will confirm the final order, framing and payment details through WhatsApp.</p>
        <button className="button button-dark order-submit" type="submit">Order via WhatsApp <span aria-hidden="true">↗</span></button>
      </div>
    </form>
  </section>;
}

function FormField({ label, name, value, error, required, wide, textarea, type = "text", inputMode, onChange }: { label: string; name: keyof FormValues; value: string; error?: string; required?: boolean; wide?: boolean; textarea?: boolean; type?: string; inputMode?: "text" | "tel" | "email" | "numeric"; onChange: (value: string) => void }) {
  const id = `order-${name}`;
  return <label className={`form-field${wide ? " wide" : ""}`} htmlFor={id}><span>{label}{required ? " *" : ""}</span>{textarea ? <textarea id={id} name={name} value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} rows={3} /> : <input id={id} name={name} type={type} inputMode={inputMode} value={value} onChange={(event) => onChange(event.target.value)} aria-required={required} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} />}{error && <small id={`${id}-error`} className="form-error">{error}</small>}</label>;
}