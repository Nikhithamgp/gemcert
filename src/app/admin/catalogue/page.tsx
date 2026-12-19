/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { requirePermission } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { photoUrl } from "@/lib/catalogue/shared";
import { Alert, PageHeader } from "@/components/ui";
import { moveCategoryAction, toggleCategoryAction } from "./actions";
import { CreateCategoryForm } from "./forms";

export const metadata = { title: "Catalogue" };

export default async function CataloguePage({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  await requirePermission("catalogue:manage");
  const { deleted } = await searchParams;
  const categories = await db.catalogueCategory.findMany({
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
    include: { _count: { select: { items: true, groups: true } }, items: { where: { visible: false }, select: { id: true } } },
  });
  const itemTotal = categories.reduce((n, c) => n + c._count.items, 0);
  const photoTotal = await db.cataloguePhoto.count();

  return (
    <div className="space-y-6">
      <PageHeader title="Catalogue">
        Everything customers see in the collection on the website. Use the arrows to change the order of the home page cards.
      </PageHeader>

      {deleted && <Alert tone="success">Category deleted.</Alert>}

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Categories", categories.length],
          ["Items", itemTotal],
          ["Hidden categories", categories.filter((c) => !c.visible).length],
          ["Photos", photoTotal],
        ].map(([label, value]) => (
          <div key={label} className="card px-4 py-3">
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="text-2xl font-bold text-brand-deep">{value}</dd>
          </div>
        ))}
      </dl>

      {categories.length === 0 ? (
        <Alert tone="info" title="No categories yet">
          The current website content is copied in automatically on the next deploy (or run <code>npm run catalogue:import</code>). You can also add
          categories below.
        </Alert>
      ) : (
        <ul className="card divide-y divide-border overflow-hidden">
          {categories.map((c, i) => {
            const hiddenItems = c.items.length;
            return (
              <li key={c.id} className={`flex flex-wrap items-center gap-4 px-4 py-3 ${c.visible ? "" : "bg-sand/50"}`}>
                <div className="flex flex-col gap-1">
                  <form action={moveCategoryAction.bind(null, c.id, "up")}>
                    <button type="submit" disabled={i === 0} aria-label={`Move ${c.name} up`} className="btn-secondary h-8 w-9 px-0 py-0">
                      ↑
                    </button>
                  </form>
                  <form action={moveCategoryAction.bind(null, c.id, "down")}>
                    <button
                      type="submit"
                      disabled={i === categories.length - 1}
                      aria-label={`Move ${c.name} down`}
                      className="btn-secondary h-8 w-9 px-0 py-0"
                    >
                      ↓
                    </button>
                  </form>
                </div>
                {c.coverObjectKey ? (
                  <img src={photoUrl(c.coverObjectKey)} alt="" className={`h-16 w-24 rounded-md object-cover ${c.visible ? "" : "opacity-60"}`} />
                ) : (
                  <div className="flex h-16 w-24 items-center justify-center rounded-md bg-sand text-xs text-muted">No photo</div>
                )}
                <div className="min-w-0 flex-[1_1_240px]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold">{c.name}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        c.visible ? "bg-emerald-50 text-emerald-800" : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {c.visible ? "Shown" : "Hidden"}
                    </span>
                  </div>
                  <p className="truncate text-sm text-muted">{c.blurb}</p>
                  <p className="text-xs text-muted">
                    /{c.slug} · {c._count.items ? `${c._count.items} items` : "No items yet"}
                    {c._count.groups ? ` · ${c._count.groups} groups` : ""}
                    {hiddenItems ? ` · ${hiddenItems} hidden` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <form action={toggleCategoryAction.bind(null, c.id)}>
                    <button type="submit" className="btn-secondary">
                      {c.visible ? "Hide" : "Show"}
                    </button>
                  </form>
                  <Link href={`/admin/catalogue/${c.id}`} className="btn-secondary border-brand font-bold text-brand">
                    Manage →
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <details className="card p-5" open={categories.length === 0}>
        <summary className="cursor-pointer font-semibold text-brand-deep">+ Add category</summary>
        <div className="mt-4">
          <CreateCategoryForm />
        </div>
      </details>
    </div>
  );
}
