"use client";
import { useContent } from "@/components/content-provider";
import { Mail, Phone, MessageCircle, ArrowRight, Plus } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { PageHeading } from "@/components/catalog";
import { Button } from "@/components/ui/button";
import { useRef, useState } from "react";

export function ContactPage({ enabled = false }: { enabled?: boolean }) {
  const { copy: allCopy } = useContent();
  const copy = allCopy["components/contact.tsx"];
  const { faqs, settings } = useContent();
  const email = String(settings.contactDetails.email ?? "").trim();
  const emailHref =
    /^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(email) &&
    !email.toLowerCase().endsWith(".example")
      ? `mailto:${email}`
      : undefined;
  const phone = String(settings.contactDetails.phone ?? "");
  const phoneNumber = phone.replace(/[\s()-]/g, "");
  const phoneHref = /^\+?[0-9]{7,15}$/.test(phoneNumber)
    ? `tel:${phoneNumber}`
    : undefined;
  const whatsapp = String(settings.contactDetails.whatsapp ?? "");
  const whatsappNumber = whatsapp.replace(/[\s()-]/g, "");
  const whatsappHref = /^\+[1-9][0-9]{6,14}$/.test(whatsappNumber)
    ? `https://wa.me/${whatsappNumber.slice(1)}`
    : undefined;
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const submission = useRef<{ fingerprint: string; id: string } | null>(null);

  return (
    <div className="site-container page-bottom">
      <PageHeading
        eyebrow={copy["copy-9"]}
        title={copy["copy-10"]}
        description={copy["copy-11"]}
      />
      <div className="contact-grid">
        <form
          className="contact-form"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!enabled) {
              toast(copy["copy-12"]);
              return;
            }
            if (busy) return;
            const form = e.currentTarget;
            const fields = Object.fromEntries(new FormData(form));
            const fingerprint = JSON.stringify(fields);
            if (submission.current?.fingerprint !== fingerprint)
              submission.current = { fingerprint, id: crypto.randomUUID() };
            setBusy(true);
            setStatus("");
            try {
              const response = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  ...fields,
                  requestId: submission.current.id,
                }),
                signal: AbortSignal.timeout(15000),
              });
              const result = await response.json();
              if (!response.ok)
                throw new Error(result.error || "Please try again.");
              setStatus(result.message);
              form.reset();
              submission.current = null;
            } catch (error) {
              setStatus(
                error instanceof Error ? error.message : "Please try again.",
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          <h2>{copy["copy-13"]}</h2>
          <p className="text-sm text-neutral-500 mb-7">
            {enabled
              ? "Send your question to the pantry team."
              : copy["copy-14"]}
          </p>
          <div hidden aria-hidden="true">
            <label>
              Website
              <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="contact-name">{copy["copy-15"]}</label>
              <input
                id="contact-name"
                name="name"
                minLength={2}
                maxLength={120}
                placeholder={copy["copy-16"]}
                required
                autoComplete="off"
              />
            </div>
            <div className="field">
              <label htmlFor="contact-email">{copy["copy-17"]}</label>
              <input
                id="contact-email"
                name="email"
                maxLength={254}
                type="email"
                placeholder={copy["copy-18"]}
                required
                autoComplete="off"
              />
            </div>
            <div className="field col-span-2">
              <label htmlFor="contact-subject">{copy["copy-19"]}</label>
              <select
                id="contact-subject"
                name="subject"
                defaultValue="general"
              >
                <option value="general">{copy["copy-20"]}</option>
                <option value="product">{copy["copy-21"]}</option>
                <option value="order">{copy["copy-22"]}</option>
                <option value="other">{copy["copy-23"]}</option>
              </select>
            </div>
            <div className="field col-span-2">
              <label htmlFor="contact-message">{copy["copy-24"]}</label>
              <textarea
                id="contact-message"
                name="message"
                minLength={10}
                maxLength={5000}
                placeholder={copy["copy-25"]}
                rows={6}
                required
              />
            </div>
          </div>
          <Button type="submit" className="mt-6" disabled={busy}>
            {" "}
            {busy ? "Sending…" : copy["copy-26"]} <ArrowRight />
          </Button>
          <p className="fine-print mt-4">
            {enabled
              ? "Your details will be saved so our team can respond to your inquiry."
              : copy["copy-27"]}
          </p>
          <p role="status" className="mt-4">
            {status}
          </p>
        </form>
        <aside className="contact-details">
          <span className="eyebrow">{copy["copy-28"]}</span>
          <h2>
            {" "}
            {copy["copy-29"]} <br /> {copy["copy-30"]}{" "}
          </h2>
          <p> {copy["copy-31"]} </p>
          {[
            {
              icon: Mail,
              title: copy["copy-32"],
              detail: email,
              href: emailHref,
            },
            {
              icon: Phone,
              title: copy["copy-34"],
              detail: phone,
              href: phoneHref,
            },
            {
              icon: MessageCircle,
              title: copy["copy-36"],
              detail: whatsapp,
              href: whatsappHref,
            },
          ]
            .filter(({ href }) => href)
            .map(({ icon: Icon, title, detail, href }) => (
              <div className="contact-channel" key={title}>
                <Icon size={20} strokeWidth={1.4} />
                <div>
                  <h3>{title}</h3>
                  <span>
                    <a href={href}>{detail}</a>
                  </span>
                </div>
              </div>
            ))}
          <p className="fine-print"> {copy["copy-39"]} </p>
        </aside>
      </div>
      <section className="faq-section">
        <div>
          <span className="eyebrow">{copy["copy-40"]}</span>
          <h2>{copy["copy-41"]}</h2>
          <p>{copy["copy-42"]}</p>
          <Link className="text-link mt-5" href="/shipping">
            {" "}
            {copy["copy-43"]} <ArrowRight size={15} />
          </Link>
        </div>
        <div>
          {faqs.map(([question, answer]) => (
            <details key={question}>
              <summary>
                {question}
                <Plus size={16} />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
