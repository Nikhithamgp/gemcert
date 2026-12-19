/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { whatsappLink } from "@/lib/site";
import { categoryPage } from "@/lib/catalogue/queries";
import { SiteFooter, SiteHeader } from "@/components/site/site-chrome";
import { ChatIcon, GemIcon } from "@/components/site/icons";
import { Catalogue } from "@/components/site/catalogue";
import { Breadcrumb, paragraphs } from "@/components/site/category-parts";

type Props = { params: Promise<{ category: string }> };

/** Slugs are lower-case letters, digits and hyphens; anything else can't be a category. */
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

async function load(slug: string) {
  return SLUG.test(slug) ? categoryPage(slug) : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load((await params).category);
  if (!data) return {};
  const { category } = data;
  return {
    title: category.name,
    description: category.blurb,
    alternates: { canonical: `/${category.slug}` },
  };
}

export default async function CategoryPage({ params }: Props) {
  const data = await load((await params).category);
  if (!data) notFound();

  return (
    <div className="flex min-h-full flex-1 flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">{data.category.layout === "NAVARATNA" ? <NavaratnaLayout {...data} /> : <GridLayout {...data} />}</main>
      <SiteFooter />
    </div>
  );
}

type Data = NonNullable<Awaited<ReturnType<typeof categoryPage>>>;

function GridLayout({ category, groups, items }: Data) {
  const hero = category.pagePhoto ?? category.cover;
  const intro = paragraphs(category.intro || category.blurb);
  return (
    <>
      <section className="bg-sand px-4 pt-12 pb-12 sm:px-6 sm:pt-14">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-12 gap-y-8">
          <div className="min-w-0 flex-[1_1_460px]">
            <Breadcrumb trail={[{ name: category.name }]} />
            <h1 className="font-display mt-6 text-[44px] leading-tight text-brand-deep sm:text-[56px]">{category.name}</h1>
            {intro.map((p) => (
              <p key={p} className="mt-4 max-w-3xl text-lg leading-relaxed text-muted">
                {p}
              </p>
            ))}
          </div>
          {hero && (
            <img
              src={hero}
              alt={category.name}
              className="aspect-[3/2] w-full max-w-[400px] min-w-0 flex-[0_1_400px] rounded-lg object-cover shadow-[0_18px_40px_-20px_rgba(60,30,20,0.45)]"
            />
          )}
        </div>
      </section>

      <section className="px-4 py-10 sm:px-6 sm:py-12">
        <div className="mx-auto max-w-6xl">
          <Catalogue items={items} types={groups} categoryName={category.name} placeholder={category.icon} />
        </div>
      </section>

      <section className="px-4 pt-6 pb-20 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 rounded-lg bg-brand-deep p-8 text-on-dark sm:p-10">
          <div className="min-w-0 flex-[1_1_420px]">
            <h2 className="font-display text-[34px] leading-tight">Don&apos;t see what you need?</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-on-dark-muted">
              New stock arrives often. Tell us what you&apos;re looking for and we&apos;ll share photos and prices of what we have.
            </p>
          </div>
          <a href={whatsappLink(`Hello, I am interested in ${category.name}.`)} className="btn-gold">
            <ChatIcon className="h-[18px] w-[18px]" />
            Ask about {category.name}
          </a>
        </div>
        <p className="mt-8 text-center text-[15px] text-muted">
          We don&apos;t sell online. See the pieces at the shop, or message us and we&apos;ll share photos and prices.
        </p>
      </section>
    </>
  );
}

function NavaratnaLayout({ category, sections }: Data) {
  const hero = category.pagePhoto ?? category.cover;
  const intro = paragraphs(category.intro || category.blurb);
  return (
    <>
      <section className="bg-sand px-4 pt-12 pb-16 sm:px-6 sm:pt-14">
        <div className="mx-auto max-w-6xl">
          <Breadcrumb trail={[{ name: category.name }]} />
          <div className="mt-8 grid items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
            <div className="min-w-0">
              <p className="eyebrow">{category.name}</p>
              <h1 className="font-display mt-3 text-[44px] leading-tight text-brand-deep sm:text-[56px]">The nine sacred stones</h1>
              {intro.map((p, i) => (
                <p key={p} className={`${i === 0 ? "mt-4" : "mt-3"} text-lg leading-relaxed text-muted`}>
                  {p}
                </p>
              ))}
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
                <a href={whatsappLink(`Hello, I am interested in ${category.name} stones.`)} className="btn-gold">
                  <ChatIcon className="h-[18px] w-[18px]" />
                  Ask on WhatsApp
                </a>
                <a href="#stones" className="text-sm font-bold text-brand hover:text-gold-ink">
                  See all the stones ↓
                </a>
              </div>
            </div>
            <figure className="min-w-0">
              {hero && (
                <img src={hero} alt={category.name} className="w-full rounded-lg object-cover shadow-[0_18px_40px_-20px_rgba(60,30,20,0.45)]" />
              )}
              <ul className="mt-4 flex flex-wrap justify-center gap-2 lg:justify-start" aria-label="The stones">
                {sections.map((s) => (
                  <li key={s.id}>
                    <Link href={`/${category.slug}/${s.slug}`} title={s.tag ? `${s.name} · ${s.tag}` : s.name} className="block rounded-full">
                      {s.thumb ? (
                        <img src={s.thumb} alt={s.name} className="h-11 w-11 rounded-full object-cover ring-2 ring-white" />
                      ) : (
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/70">
                          <GemIcon color="#D6DADD" edge="#8B9398" className="h-5 w-6" />
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </figure>
          </div>
        </div>
      </section>

      <section id="stones" className="scroll-mt-6 px-4 py-16 sm:px-6">
        {sections.length === 0 ? (
          <p className="mx-auto max-w-6xl text-center text-muted">Photos coming soon.</p>
        ) : (
          <ul className="mx-auto grid max-w-6xl grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-6">
            {sections.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/${category.slug}/${s.slug}`}
                  className="group flex h-full flex-col gap-2.5 rounded-lg border border-border bg-surface p-6 transition-shadow hover:shadow-md"
                >
                  <span className="flex aspect-[3/2] items-center justify-center overflow-hidden rounded bg-sand">
                    {s.cover ?? s.thumb ? (
                      <img
                        src={(s.cover ?? s.thumb)!}
                        alt={`${s.name} stones and rings`}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <GemIcon color="#D6DADD" edge="#8B9398" className="h-15 w-18" />
                    )}
                  </span>
                  <div className="mt-2.5 flex items-baseline justify-between gap-3">
                    <h2 className="font-display text-[28px] text-brand-deep">{s.name}</h2>
                    {s.tag && <span className="text-xs font-bold tracking-[0.14em] whitespace-nowrap text-gold-ink uppercase">{s.tag}</span>}
                  </div>
                  {s.subtitle && <p className="-mt-1.5 text-[15px] italic text-muted">{s.subtitle}</p>}
                  {s.blurb && <p className="text-[15px] leading-relaxed text-muted">{s.blurb}</p>}
                  <span className="mt-auto flex items-center justify-between gap-3 pt-2 text-sm font-bold text-brand group-hover:text-gold-ink">
                    <span>View {s.name} →</span>
                    <span className="font-semibold text-muted">
                      {s.count ? `${s.count} ${s.count === 1 ? "piece" : "pieces"}` : "Photos soon"}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="px-4 pb-20 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 rounded-lg bg-brand-deep p-8 text-on-dark sm:p-10">
          <div className="min-w-0 flex-[1_1_420px]">
            <h2 className="font-display text-[34px] leading-tight">Looking for a complete {category.name} set?</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-on-dark-muted">
              We match all nine stones by size and colour and can set them in gold as a ring or pendant.
            </p>
          </div>
          <a href={whatsappLink(`Hello, I am interested in a ${category.name} set.`)} className="btn-gold">
            <ChatIcon className="h-[18px] w-[18px]" />
            Ask about {category.name} sets
          </a>
        </div>
        <p className="mt-8 text-center text-[15px] text-muted">
          We don&apos;t sell online. See the stones at the shop, or message us and we&apos;ll share photos and prices.
        </p>
      </section>
    </>
  );
}
