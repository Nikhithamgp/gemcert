import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requirePermission } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/ui";
import { ItemForm } from "../../forms";
import { detailHintFor } from "../../hints";

export const metadata = { title: "Add item" };

export default async function NewItemPage({
  params,
  searchParams,
}: {
  params: Promise<{ categoryId: string }>;
  searchParams: Promise<{ group?: string }>;
}) {
  await requirePermission("catalogue:manage");
  const { categoryId } = await params;
  const { group } = await searchParams;
  if (!z.uuid().safeParse(categoryId).success) notFound();
  const category = await db.catalogueCategory.findUnique({
    where: { id: categoryId },
    include: { groups: { orderBy: [{ position: "asc" }, { createdAt: "asc" }], select: { id: true, name: true } } },
  });
  if (!category) notFound();
  // "+ Add item" from a filtered list (e.g. Ruby) preselects that group.
  const groupId = category.groups.find((g) => g.id === group)?.id ?? null;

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
        › Add item
      </nav>
      <PageHeader title={`Add item to ${category.name}`}>Fill in the details, then add photos on the next screen.</PageHeader>
      <div className="card max-w-3xl p-5">
        <ItemForm
          categoryId={category.id}
          groups={category.groups}
          detailHint={detailHintFor(category.layout)}
          groupLabel={category.layout === "NAVARATNA" ? "Stone" : "Group"}
          item={
            groupId
              ? { name: "", groupId, size: null, shape: null, form: null, price: null, description: null, details: [], visible: true }
              : undefined
          }
        />
      </div>
    </div>
  );
}
