/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requirePermission } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { photoUrl, slugify } from "@/lib/catalogue/shared";
import { Alert, PageHeader } from "@/components/ui";
import {
  deleteGroupAction,
  moveGroupAction,
  moveItemAction,
  removeCategoryPhotoAction,
  removeGroupPhotoAction,
  setCategoryPhotoAction,
  setGroupPhotoAction,
  toggleItemAction,
} from "../actions";
import { AddFromPhotos, CategoryDetailsForm, ConfirmButton, DeleteCategoryForm, GroupForm, PhotoField } from "../forms";

export const metadata = { title: "Catalogue category" };

export default async function CategoryAdminPage({
  params,
  searchParams,
}: {
  params: Promise<{ categoryId: string }>;
  searchParams: Promise<{ group?: string; created?: string; itemDeleted?: string }>;
}) {
  await requirePermission("catalogue:manage");
  const { categoryId } = await params;
  const sp = await searchParams;
  if (!z.uuid().safeParse(categoryId).success) notFound();

  const category = await db.catalogueCategory.findUnique({
    where: { id: categoryId },
    include: {
      groups: { orderBy: [{ position: "asc" }, { createdAt: "asc" }], include: { _count: { select: { items: true } } } },
      items: {
        orderBy: [{ position: "asc" }, { createdAt: "asc" }],
        include: { group: true, photos: { orderBy: [{ position: "asc" }, { createdAt: "asc" }], take: 1 }, _count: { select: { photos: true } } },
      },
    },
  });
  if (!category) notFound();

  const filter = sp.group ?? "all";
  const items = category.items.filter((i) => filter === "all" || (filter === "none" ? !i.groupId : i.groupId === filter));
  const ungrouped = category.items.filter((i) => !i.groupId).length;
  const maxBytes = env().MAX_UPLOAD_MB * 1024 * 1024;
  const hidden = category.items.filter((i) => !i.visible).length;
  const stones = category.layout === "NAVARATNA";
  const groupWord = stones ? "stone" : "group";
  const activeGroup = category.groups.find((g) => g.id === filter);
  const newItemHref = `/admin/catalogue/${category.id}/new${activeGroup ? `?group=${activeGroup.id}` : ""}`;

  const chips = [
    { key: "all", label: "All", n: category.items.length },
    ...category.groups.map((g) => ({ key: g.id, label: g.name, n: g._count.items })),
    ...(category.groups.length && ungrouped ? [{ key: "none", label: stones ? "No stone" : "No group", n: ungrouped }] : []),
  ];

  return (
    <div className="space-y-6">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/admin/catalogue" className="text-brand hover:underline">
          Catalogue
        </Link>{" "}
        › {category.name}
      </nav>
      <PageHeader
        title={category.name}
        actions={
          <>
            <a href={`/${category.slug}`} target="_blank" rel="noreferrer" className="btn-secondary">
              View page ↗
            </a>
            <AddFromPhotos categoryId={category.id} groupId={activeGroup?.id ?? null} maxBytes={maxBytes} />
            <Link href={newItemHref} className="btn-primary">
              + Add item{activeGroup ? ` to ${activeGroup.name}` : ""}
            </Link>
          </>
        }
      >
        {category.items.length} items{hidden ? `, ${hidden} hidden` : ""} · /{category.slug}
        {!category.visible && <span className="ml-2 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-700">Hidden category</span>}
      </PageHeader>

      {sp.created && <Alert tone="success">Category added. Add a cover photo and items below.
          {!category.visible && <> It stays hidden until you tick &ldquo;Show on website&rdquo; in Category details.</>}</Alert>}
      {sp.itemDeleted && <Alert tone="success">Item deleted.</Alert>}

      {/* Items */}
      <section className="space-y-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label={`Filter items by ${groupWord}`}>
          {chips.map((c) => {
            const on = c.key === filter;
            return (
              <Link
                key={c.key}
                href={c.key === "all" ? `/admin/catalogue/${category.id}` : `/admin/catalogue/${category.id}?group=${c.key}`}
                aria-current={on ? "true" : undefined}
                className={`rounded-full border px-4 py-2 text-sm font-semibold ${
                  on ? "border-brand-deep bg-brand-deep text-on-dark" : "border-border bg-surface text-brand-deep hover:border-brand"
                }`}
              >
                {c.label} · {c.n}
              </Link>
            );
          })}
        </div>

        {items.length === 0 ? (
          <div className="card px-6 py-10 text-center text-sm text-muted">
            No items here yet.{" "}
            <Link href={newItemHref} className="font-bold text-brand underline">
              Add the first one
            </Link>
            .
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {items.map((item) => {
              const index = category.items.indexOf(item);
              const meta = [item.size, item.shape, item.form].filter(Boolean).join(" · ");
              return (
                <li key={item.id} className={`card flex flex-col overflow-hidden ${item.visible ? "" : "opacity-60"}`}>
                  <div className="relative">
                    {item.photos[0] ? (
                      <img src={photoUrl(item.photos[0].objectKey)} alt="" loading="lazy" className="aspect-[3/4] w-full bg-sand object-cover" />
                    ) : (
                      <div className="flex aspect-[3/4] w-full items-center justify-center bg-sand text-sm text-muted">No photo</div>
                    )}
                    <span className="absolute top-2 left-2 rounded-full bg-black/75 px-2 py-0.5 text-xs font-bold text-white">
                      {item._count.photos} {item._count.photos === 1 ? "photo" : "photos"}
                    </span>
                    <span
                      className={`absolute top-2 right-2 rounded-full px-2 py-0.5 text-xs font-bold ${
                        item.visible ? "bg-emerald-50 text-emerald-800" : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {item.visible ? "Shown" : "Hidden"}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col gap-1 p-3">
                    {item.group && <p className="text-xs font-bold tracking-wider text-brand uppercase">{item.group.name}</p>}
                    <p className="font-bold">{item.name}</p>
                    {meta && <p className="text-sm text-muted">{meta}</p>}
                  </div>
                  <div className="flex border-t border-border">
                    <Link href={`/admin/catalogue/items/${item.id}`} className="flex-1 border-r border-border py-3 text-center text-sm font-bold text-brand">
                      Edit
                    </Link>
                    <form action={toggleItemAction.bind(null, item.id)} className="flex-1">
                      <button type="submit" className="w-full cursor-pointer py-3 text-sm font-semibold text-brand-deep">
                        {item.visible ? "Hide" : "Show"}
                      </button>
                    </form>
                  </div>
                  <div className="flex border-t border-border text-xs">
                    <form action={moveItemAction.bind(null, item.id, "up")} className="flex-1 border-r border-border">
                      <button type="submit" disabled={index === 0} className="w-full cursor-pointer py-2 text-muted disabled:opacity-40" aria-label={`Move ${item.name} earlier`}>
                        ← Earlier
                      </button>
                    </form>
                    <form action={moveItemAction.bind(null, item.id, "down")} className="flex-1">
                      <button
                        type="submit"
                        disabled={index === category.items.length - 1}
                        className="w-full cursor-pointer py-2 text-muted disabled:opacity-40"
                        aria-label={`Move ${item.name} later`}
                      >
                        Later →
                      </button>
                    </form>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Groups */}
      <section className="card space-y-4 p-5">
        <div>
          <h2 className="font-semibold">{stones ? "Stones" : "Groups"}</h2>
          <p className="text-sm text-muted">
            {stones ? (
              <>
                Each stone is a card on the {category.name} page and opens its own page listing the items you file under it. Deleting a stone keeps
                its items.
              </>
            ) : (
              <>The filter buttons customers see on this page. A filter only appears once a group has a visible item. Deleting a group keeps its items.</>
            )}
          </p>
        </div>
        {category.groups.length > 0 && (
          <ul className="divide-y divide-border rounded-md border border-border">
            {category.groups.map((g, i) => (
              <li key={g.id} className="flex flex-wrap items-start gap-3 p-3">
                <div className="flex gap-1 pt-6">
                  <form action={moveGroupAction.bind(null, g.id, "up")}>
                    <button type="submit" disabled={i === 0} aria-label={`Move ${g.name} up`} className="btn-secondary h-9 w-9 px-0 py-0">
                      ↑
                    </button>
                  </form>
                  <form action={moveGroupAction.bind(null, g.id, "down")}>
                    <button
                      type="submit"
                      disabled={i === category.groups.length - 1}
                      aria-label={`Move ${g.name} down`}
                      className="btn-secondary h-9 w-9 px-0 py-0"
                    >
                      ↓
                    </button>
                  </form>
                </div>
                {stones && (
                  <div className="w-full max-w-[200px] flex-none">
                    <PhotoField
                      compact
                      url={g.coverObjectKey ? photoUrl(g.coverObjectKey) : null}
                      maxBytes={maxBytes}
                      uploadAction={setGroupPhotoAction.bind(null, g.id)}
                      removeAction={removeGroupPhotoAction.bind(null, g.id)}
                    />
                  </div>
                )}
                <div className="min-w-0 flex-[1_1_420px]">
                  <GroupForm categoryId={category.id} group={g} stone={stones} />
                  <p className="mt-2 text-sm">
                    <Link href={`/admin/catalogue/${category.id}?group=${g.id}`} className="font-semibold text-brand hover:underline">
                      {g._count.items} {g._count.items === 1 ? "item" : "items"}
                    </Link>
                    {stones && <span className="text-muted"> · page /{category.slug}/{slugify(g.name)}</span>}
                  </p>
                </div>
                <div className="pt-6">
                  <ConfirmButton
                    action={deleteGroupAction.bind(null, g.id)}
                    message={`Delete the ${groupWord} “${g.name}”? Its ${g._count.items} items stay, without a ${groupWord}.`}
                    className="btn-secondary text-danger"
                  >
                    Delete
                  </ConfirmButton>
                </div>
              </li>
            ))}
          </ul>
        )}
        <div className="rounded-md border border-dashed border-border p-3">
          <GroupForm categoryId={category.id} stone={stones} />
        </div>
      </section>

      {/* Details & photos */}
      <section id="details" className="card flex scroll-mt-6 flex-wrap gap-8 p-5">
        <div className="min-w-0 flex-[1_1_360px]">
          <h2 className="mb-4 font-semibold">Category details</h2>
          <CategoryDetailsForm category={category} />
        </div>
        <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-6">
          <div>
            <h2 className="font-semibold">Cover photo</h2>
            <p className="mb-2 text-sm text-muted">Home page card. Cropped to 3:2.</p>
            <PhotoField
              uploadAction={setCategoryPhotoAction.bind(null, category.id, "cover")}
              url={category.coverObjectKey ? photoUrl(category.coverObjectKey) : null}
              maxBytes={maxBytes}
              removeAction={removeCategoryPhotoAction.bind(null, category.id, "cover")}
            />
          </div>
          <div>
            <h2 className="font-semibold">Page photo</h2>
            <p className="mb-2 text-sm text-muted">Top of the category page. Optional; the cover photo is used when empty.</p>
            <PhotoField
              uploadAction={setCategoryPhotoAction.bind(null, category.id, "page")}
              url={category.pageObjectKey ? photoUrl(category.pageObjectKey) : null}
              maxBytes={maxBytes}
              removeAction={removeCategoryPhotoAction.bind(null, category.id, "page")}
            />
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-red-200 bg-surface p-5">
        <h2 className="mb-2 font-semibold text-danger">Delete this category</h2>
        <DeleteCategoryForm id={category.id} name={category.name} itemCount={category.items.length} />
      </section>
    </div>
  );
}
