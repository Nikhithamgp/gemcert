/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { whatsappLink } from "@/lib/site";
import { sectionPage } from "@/lib/catalogue/queries";
import { SiteFooter, SiteHeader } from "@/components/site/site-chrome";
import { ChatIcon, GemIcon } from "@/components/site/icons";
import { Catalogue } from "@/components/site/catalogue";
import { Breadcrumb, paragraphs } from "@/components/site/category-parts";

type Props = { params: Promise<{ category: string; section: string }> };

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

async function load({ category, section }: { category: string; section: string }) {
  return SLUG.test(category) && SLUG.test(section) ? sectionPage(category, section) : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load(await params);
  if (!data) return {};
  const { category, section } = data;
  const local = section.subtitle ? ` (${section.subtitle})` : "";
  return {
    title: `${section.name}${local} · ${category.name}`,
    description: section.blurb ?? `${section.name}${local} available at our shop. Ask on WhatsApp for photos and prices.`,
    alternates: { canonical: `/${category.slug}/${section.slug}` },
  };
}

/** One Navaratna stone (a group of the category) with the pieces filed under it. */
export default async function SectionPage({ params }: Props) {
  const data = await load(await params);
  if (!data) notFound();
  const { category, section, items, sections } = data;
  const named = section.subtitle ? `${section.name} (${section.subtitle})` : section.name;
  const hero = section.cover ?? section.thumb;
  const others = sections.filter((s) => s.id !== section.id);

  return (
    <div className="flex min-h-full flex-1 flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">
        <section className="bg-sand px-4 pt-12 pb-12 sm:px-6 sm:pt-14">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-12 gap-y-8">
            <div className="min-w-0 flex-[1_1_460px]">
              <Breadcrumb trail={[{ name: category.name, href: `/${category.slug}` }, { name: section.name }]} />
              <div className="mt-6 flex flex-wrap items-baseline gap-x-5 gap-y-1">
                <h1 className="font-display text-[44px] leading-tight text-brand-deep sm:text-[56px]">{section.name}</h1>
                {section.tag && <span className="text-sm font-bold tracking-[0.14em] text-gold-ink uppercase">{section.tag}</span>}
              </div>
              {section.subtitle && <p className="mt-1 text-xl italic text-muted">{section.subtitle}</p>}
              {section.blurb &&
                paragraphs(section.blurb).map((p) => (
                  <p key={p} className="mt-4 max-w-3xl text-lg leading-relaxed text-muted">
                    {p}
                  </p>
                ))}
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <a href={whatsappLink(`Hello, I am interested in ${named}. Please share what you have.`)} className="btn-gold">
                  <ChatIcon className="h-[18px] w-[18px]" />
                  Ask about {section.name}
                </a>
                <Link href={`/${category.slug}#stones`} className="text-sm font-bold text-brand hover:text-gold-ink">
                  ← All {category.name} stones
                </Link>
              </div>
            </div>
            {hero && (
              <img
                src={hero}
                alt={`${section.name} stones and rings`}
                className="aspect-[3/2] w-full max-w-[440px] min-w-0 flex-[0_1_440px] rounded-lg object-cover shadow-[0_18px_40px_-20px_rgba(60,30,20,0.45)]"
              />
            )}
          </div>
        </section>

        <section className="px-4 py-10 sm:px-6 sm:py-12">
          <div className="mx-auto max-w-6xl">
            <Catalogue items={items} categoryName={section.name} placeholder={category.icon} />
          </div>
        </section>

        {others.length > 0 && (
          <section className="px-4 pb-6 sm:px-6">
            <div className="mx-auto max-w-6xl">
              <h2 className="font-display text-[30px] text-brand-deep">Other {category.name} stones</h2>
              <ul className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-8">
                {others.map((s) => (
                  <li key={s.id}>
                    <Link
                      href={`/${category.slug}/${s.slug}`}
                      className="flex h-full flex-col items-center gap-1.5 rounded-md border border-border bg-surface px-2 py-4 text-center hover:border-brand"
                    >
                      {s.thumb ? (
                        <img src={s.thumb} alt="" loading="lazy" className="h-14 w-14 rounded-full object-cover" />
                      ) : (
                        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-sand">
                          <GemIcon color="#D6DADD" edge="#8B9398" className="h-6 w-7" />
                        </span>
                      )}
                      <span className="mt-1 text-sm font-bold text-brand-deep">{s.name}</span>
                      {s.tag && <span className="text-xs text-muted">{s.tag}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <section className="px-4 pt-10 pb-20 sm:px-6">
          <p className="text-center text-[15px] text-muted">
            We don&apos;t sell online. See the stones at the shop, or message us and we&apos;ll share photos and prices.
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
