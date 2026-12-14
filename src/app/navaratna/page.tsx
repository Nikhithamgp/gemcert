import Link from "next/link";
import { NAVARATNA, whatsappLink } from "@/lib/site";
import { SiteFooter, SiteHeader } from "@/components/site/site-chrome";
import { ChatIcon, GemIcon } from "@/components/site/icons";

export const metadata = {
  title: "Navaratna",
  description: "The nine sacred Navaratna stones: ruby, pearl, red coral, emerald, yellow sapphire, diamond, blue sapphire, hessonite and cat's eye.",
  alternates: { canonical: "/navaratna" },
};

export default function NavaratnaPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background">
      <SiteHeader />

      <main className="flex-1">
        {/* Intro */}
        <section className="bg-sand px-4 pt-12 pb-16 sm:px-6 sm:pt-14">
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
              <span className="text-brand-deep">Navaratna</span>
            </nav>
            <div className="mt-8 grid items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
              <div className="min-w-0">
                <p className="eyebrow">Navaratna</p>
                <h1 className="font-display mt-3 text-[44px] leading-tight text-brand-deep sm:text-[56px]">
                  The nine sacred stones
                </h1>
                <p className="mt-4 text-lg leading-relaxed text-muted">
                  Navaratna means &ldquo;nine gems&rdquo;. Each stone is traditionally linked to one of the nine grahas,
                  from Ruby for the Sun to Cat&apos;s Eye for Ketu, and worn to strengthen that planet&apos;s influence.
                </p>
                <p className="mt-3 text-lg leading-relaxed text-muted">
                  Buy any stone on its own, or choose a matched set of all nine for a ring or pendant. Bring the stone and
                  weight your astrologer has suggested, and we&apos;ll show you options at the shop or send photos and
                  prices on WhatsApp.
                </p>
                <ul className="mt-6 grid gap-2.5 text-[15px] text-brand-deep sm:grid-cols-2">
                  {[
                    "Natural or treated, always stated",
                    "Carat weight written on your bill",
                    "Matched sets of all nine stones",
                    "Set in gold as a ring or pendant",
                  ].map((t) => (
                    <li key={t} className="flex items-start gap-2.5">
                      <span aria-hidden="true" className="mt-[7px] h-2 w-2 shrink-0 rotate-45 bg-gold" />
                      {t}
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a href={whatsappLink("Hello, I am interested in Navaratna stones.")} className="btn-gold">
                    <ChatIcon className="h-[18px] w-[18px]" />
                    Ask on WhatsApp
                  </a>
                  <a href="#stones" className="text-sm font-bold text-brand hover:text-gold-ink">
                    See all nine stones ↓
                  </a>
                </div>
              </div>
              <figure className="min-w-0">
                <img
                  src="/navaratna/hero.jpg"
                  alt="The nine Navaratna stones with a Navaratna ring and pendant in gold"
                  className="w-full rounded-lg object-cover shadow-[0_18px_40px_-20px_rgba(60,30,20,0.45)]"
                />
                <ul className="mt-4 flex flex-wrap justify-center gap-2 lg:justify-start" aria-label="The nine stones">
                  {NAVARATNA.map((s) => (
                    <li key={s.name} title={`${s.name} · ${s.graha}`}>
                      {s.image ? (
                        <img
                          src={s.image}
                          alt={s.name}
                          className="h-11 w-11 rounded-full object-cover ring-2 ring-white"
                        />
                      ) : (
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/70">
                          <GemIcon color={s.color} edge={s.edge} className="h-5 w-6" />
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </figure>
            </div>
          </div>
        </section>

        {/* Stones */}
        <section id="stones" className="scroll-mt-6 px-4 py-16 sm:px-6">
          <ul className="mx-auto grid max-w-6xl grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-6">
            {NAVARATNA.map((s) => (
              <li key={s.name}>
                <a
                  href={whatsappLink(`Hello, I am interested in ${s.name} (${s.local}). Please share what you have.`)}
                  className="group flex h-full flex-col gap-2.5 rounded-lg border border-border bg-surface p-6 transition-shadow hover:shadow-md"
                >
                  <span className="flex h-[150px] items-center justify-center overflow-hidden rounded bg-sand">
                    {s.cover ? (
                      <img
                        src={s.cover}
                        alt={`${s.name} stones and rings`}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <GemIcon color={s.color} edge={s.edge} className="h-15 w-18" />
                    )}
                  </span>
                  <div className="mt-2.5 flex items-baseline justify-between gap-3">
                    <h2 className="font-display text-[28px] text-brand-deep">{s.name}</h2>
                    <span className="text-xs font-bold tracking-[0.14em] whitespace-nowrap text-gold-ink uppercase">{s.graha}</span>
                  </div>
                  <p className="-mt-1.5 text-[15px] italic text-muted">{s.local}</p>
                  <p className="text-[15px] leading-relaxed text-muted">{s.blurb}</p>
                  <span className="mt-auto pt-2 text-sm font-bold text-brand group-hover:text-gold-ink">Enquire on WhatsApp →</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* Full set */}
        <section className="px-4 pb-20 sm:px-6">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 rounded-lg bg-brand-deep p-8 text-on-dark sm:p-10">
            <div className="min-w-0 flex-[1_1_420px]">
              <h2 className="font-display text-[34px] leading-tight">Looking for a complete Navaratna set?</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-on-dark-muted">
                We match all nine stones by size and colour and can set them in gold as a ring or pendant.
              </p>
            </div>
            <a href={whatsappLink("Hello, I am interested in a Navaratna set.")} className="btn-gold">
              <ChatIcon className="h-[18px] w-[18px]" />
              Ask about Navaratna sets
            </a>
          </div>
          <p className="mt-8 text-center text-[15px] text-muted">
            We don&apos;t sell online. See the stones at the shop, or message us and we&apos;ll share photos and prices.
          </p>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
