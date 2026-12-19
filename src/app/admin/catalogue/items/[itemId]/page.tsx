import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requirePermission } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { photoUrl, readDetails } from "@/lib/catalogue/shared";
import { Alert, PageHeader, formatDate } from "@/components/ui";
import { deleteItemAction, deleteItemPhotoAction, moveItemPhotoAction } from "../../actions";
import { ConfirmButton, ItemForm, PhotoManager } from "../../forms";
import { detailHintFor, photoHintFor } from "../../hints";

export const metadata = { title: "Edit item" };

export default async function EditItemPage({
  params,
  searchParams,
}: {
  params: Promise<{ itemId: string }>;
  searchParams: Promise<{ added?: string }>;
}) {
  await requirePermission("catalogue:manage");
  const { itemId } = await params;
  const { added } = await searchParams;
  if (!z.uuid().safeParse(itemId).success) notFound();

  const item = await db.catalogueItem.findUnique({
    where: { id: itemId },
    include: {
      category: { include: { groups: { orderBy: [{ position: "asc" }, { createdAt: "asc" }], select: { id: true, name: true } } } },
      photos: { orderBy: [{ position: "asc" }, { createdAt: "asc" }] },
    },
  });
  if (!item) notFound();
  const { category } = item;

  const photoActions = Object.fromEntries(
    item.photos.map((p) => [
      p.id,
      {
        remove: deleteItemPhotoAction.bind(null, p.id),
        first: moveItemPhotoAction.bind(null, p.id, "first"),
        left: moveItemPhotoAction.bind(null, p.id, "up"),
        right: moveItemPhotoAction.bind(null, p.id, "down"),
      },
    ]),
  );

  return (
    <div className="space-y-6">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/admin/catalogue" className="text-brand hover:underline">
          Catalogue
        </Link>{" "}
        ›{" "}
        <Link href={`/admin/catalogue/${category.id}`} className="text-brand hover:underline">
          {category.name}
        </Link>{" "}
        › Edit item
      </nav>
      <PageHeader
        title={item.name}
        actions={
          <Link href={`/admin/catalogue/${category.id}`} className="btn-secondary">
            ← Back to {category.name}
          </Link>
        }
      >
        Last changed {formatDate(item.updatedAt, true)}
        {!item.visible && <span className="ml-2 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-700">Hidden</span>}
      </PageHeader>

      {added && <Alert tone="success">Item saved. Now add its photos.</Alert>}

      <div className="flex flex-wrap items-start gap-5">
        <section className="card min-w-0 flex-[1_1_380px] p-5">
          <h2 className="mb-4 font-semibold">Details</h2>
          <ItemForm
            categoryId={category.id}
            groups={category.groups}
            detailHint={detailHintFor(category.layout)}
            groupLabel={category.layout === "NAVARATNA" ? "Stone" : "Group"}
            item={{
              id: item.id,
              name: item.name,
              groupId: item.groupId,
              size: item.size,
              shape: item.shape,
              form: item.form,
              price: item.price,
              description: item.description,
              details: readDetails(item.details),
              visible: item.visible,
            }}
          />
        </section>

        <section className="card min-w-0 flex-[1_1_420px] p-5">
          <div className="mb-4">
            <h2 className="font-semibold">Photos</h2>
            <p className="text-sm text-muted">
              Photos save as soon as they upload. The first is the main photo. {photoHintFor(category.layout)}
            </p>
          </div>
          <PhotoManager
            itemId={item.id}
            photos={item.photos.map((p) => ({ id: p.id, url: photoUrl(p.objectKey) }))}
            maxBytes={env().MAX_UPLOAD_MB * 1024 * 1024}
            actions={photoActions}
          />
        </section>
      </div>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-red-200 bg-surface p-5">
        <div>
          <h2 className="font-semibold text-danger">Delete this item</h2>
          <p className="text-sm text-muted">
            Removes the item and its photos from the website for good. To take it down for now, untick &ldquo;Show on website&rdquo; instead.
          </p>
        </div>
        <ConfirmButton
          action={deleteItemAction.bind(null, item.id)}
          message={`Delete “${item.name}” and its ${item.photos.length} photos? This can't be undone.`}
          className="btn-danger"
        >
          Delete item…
        </ConfirmButton>
      </section>
    </div>
  );
}
