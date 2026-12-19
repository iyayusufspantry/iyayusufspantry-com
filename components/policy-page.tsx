import { getContent } from "@/lib/content/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import { PageHeading } from "@/components/catalog";
import { fulfillmentOptions } from "@/lib/commerce/fulfillment";
import { pickupTaxAddress } from "@/lib/payments/fulfillment";
export async function PolicyPage({
  type,
}: {
  type: "shipping" | "privacy" | "terms";
}) {
  const { copy: allCopy, policies } = await getContent();
  const copy = allCopy["components/policy-page.tsx"];

  const content = policies[type];
  if (!content) notFound();
  return (
    <div className="site-container page-bottom">
      <PageHeading
        eyebrow={copy["copy-33"]}
        title={content.title}
        description={content.subtitle}
      />
      <div className="policy-layout">
        <aside>
          <FileText size={28} strokeWidth={1.3} />
          <h2>{copy["copy-34"]}</h2>
          <p> {copy["copy-35"]} </p>
          <Link href="/contact" className="text-link">
            {" "}
            {copy["copy-36"]} <ArrowRight size={14} />
          </Link>
        </aside>
        <div>
          {type === "shipping" && (
            <>
              <section>
                <h2>{fulfillmentOptions.pickup.label}</h2>
                <p>
                  {pickupTaxAddress()
                    ? fulfillmentOptions.pickup.detail
                    : "Manvel, TX 77578 · Fridays and Saturdays, 10 am–6 pm Central. Contact us for pickup availability."}
                </p>
              </section>
              <section>
                <h2>{fulfillmentOptions["local-delivery"].label}</h2>
                <p>{fulfillmentOptions["local-delivery"].detail}</p>
              </section>
            </>
          )}
          {content.sections.map(([title, text]) => (
            <section key={title}>
              <h2>{title}</h2>
              <p>{text}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
