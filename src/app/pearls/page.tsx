import Link from "next/link";
import { PEARLS, whatsappLink } from "@/lib/site";
import { SiteFooter, SiteHeader } from "@/components/site/site-chrome";
import { ChatIcon } from "@/components/site/icons";

export const metadata = {
  title: "Pearls",
  description:
    "Basra, South Sea, freshwater and Swarovski crystal pearls, loose, strung or set in gold.",
  alternates: { canonical: "/pearls" },
};

export default function PearlsPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background">
      <SiteHeader />

      <main className="flex-1">
        {/* Intro */}
        <section className="bg-sand px-4 pt-12 pb-12 sm:px-6 sm:pt-14">
          <div className="mx-auto max-w-6xl">
            <nav aria-label="Breadcrumb" className="text-sm text-muted">
              <Link href="/" className="hover:text-brand">
                Home
              </Link>
              <span className="mx-2">/</span>
              <Link href="/#collection" className="hover:text-brand">
                Collection
              </Link>
              <span className="mx-2">/</span>
              <span className="text-brand-deep">Pearls</span>
            </nav>
            <h1 className="font-display mt-6 text-[44px] leading-tight text-brand-deep sm:text-[56px]">Pearls</h1>
            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted">
              A curated collection of fine pearls, from rare natural Basra pearls and lustrous South Sea pearls to
              elegant freshwater and Swarovski crystal pearls. Each pearl is hand-selected for lustre, surface and
              shape, and offered loose, strung or set in gold to your design.
            </p>
          </div>
        </section>

        {/* Pearls */}
        {PEARLS.map((p) => (
          <section key={p.name} className="px-4 py-14 sm:px-6">
            <div className="mx-auto max-w-6xl">
              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-6">
                {p.images.map((src, i) => (
                  <img
                    key={src}
                    src={src}
                    alt={`${p.name}, photo ${i + 1}`}
                    loading={i === 0 ? "eager" : "lazy"}
                    className="aspect-[3/4] w-full rounded-lg bg-sand object-cover"
                  />
                ))}
              </div>
              <div className="mt-8 max-w-3xl">
                <h2 className="font-display text-[36px] leading-tight text-brand-deep">{p.name}</h2>
                <p className="mt-3 text-[16px] leading-relaxed text-muted">{p.blurb}</p>
                <a
                  href={whatsappLink(`Hello, I am interested in ${p.name}. Please share what you have.`)}
                  className="mt-4 inline-block text-[15px] font-bold text-brand hover:text-gold-ink"
                >
                  Enquire on WhatsApp →
                </a>
              </div>
            </div>
          </section>
        ))}

        {/* Strands */}
        <section className="px-4 pb-20 sm:px-6">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 rounded-lg bg-brand-deep p-8 text-on-dark sm:p-10">
            <div className="min-w-0 flex-[1_1_420px]">
              <h2 className="font-display text-[34px] leading-tight">Looking for a pearl strand or mala?</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-on-dark-muted">
                We match pearls by size, shape and lustre and can string them as a necklace, bracelet or mala.
              </p>
            </div>
            <a href={whatsappLink("Hello, I am interested in a pearl strand.")} className="btn-gold">
              <ChatIcon className="h-[18px] w-[18px]" />
              Ask about pearl strands
            </a>
          </div>
          <p className="mt-8 text-center text-[15px] text-muted">
            We don&apos;t sell online. See the pearls at the shop, or message us and we&apos;ll share photos and prices.
          </p>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
