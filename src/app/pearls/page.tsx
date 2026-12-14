import Link from "next/link";
import { PEARL_ITEMS, PEARL_TYPES, whatsappLink } from "@/lib/site";
import { SiteFooter, SiteHeader } from "@/components/site/site-chrome";
import { ChatIcon } from "@/components/site/icons";
import { Catalogue } from "@/components/site/catalogue";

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
              Pearls available now at our Warangal shop, from rare natural Basra and lustrous South Sea pearls to
              freshwater and Swarovski crystal pearls, loose, strung or set in gold. Tap any piece to ask for more
              photos and the price on WhatsApp.
            </p>
          </div>
        </section>

        {/* Collection */}
        <section className="px-4 py-10 sm:px-6 sm:py-12">
          <div className="mx-auto max-w-6xl">
            <Catalogue items={PEARL_ITEMS} types={PEARL_TYPES} noun="pearl" placeholder="pearl" />
          </div>
        </section>

        {/* Strands */}
        <section className="px-4 pt-6 pb-20 sm:px-6">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 rounded-lg bg-brand-deep p-8 text-on-dark sm:p-10">
            <div className="min-w-0 flex-[1_1_420px]">
              <h2 className="font-display text-[34px] leading-tight">Don&apos;t see what you need?</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-on-dark-muted">
                New stock arrives often. Tell us the size and shape you want, or ask us to string pearls as a
                necklace, bracelet or mala.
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
