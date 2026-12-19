"use client";

/* eslint-disable @next/next/no-img-element */
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { FieldError } from "@/components/ui";
import { slugify, type ItemDetail } from "@/lib/catalogue/shared";
import { PhotoCropper } from "../certificates/photo-cropper";
import {
  addItemFromPhotoAction,
  addItemPhotoAction,
  createCategoryAction,
  createGroupAction,
  createItemAction,
  deleteCategoryAction,
  replaceItemPhotoAction,
  updateCategoryAction,
  updateGroupAction,
  updateItemAction,
  type FormState,
} from "./actions";

function Messages({ state }: { state: FormState }) {
  return (
    <>
      {state.error && (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p role="status" className="text-sm text-emerald-700">
          {state.ok}
        </p>
      )}
    </>
  );
}

/** A submit button that asks before running a destructive server action. */
export function ConfirmButton({
  action,
  message,
  children,
  className = "btn-secondary",
}: {
  action: () => Promise<void>;
  message: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      <button type="submit" className={className}>
        {children}
      </button>
    </form>
  );
}

// ── categories ──────────────────────────────────────────────────────────────

export function CreateCategoryForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(createCategoryAction, {});
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const e = state.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="new-name" className="label">Name</label>
          <input
            id="new-name"
            name="name"
            required
            className="input"
            value={name}
            onChange={(ev) => {
              setName(ev.target.value);
              if (!slugTouched) setSlug(slugify(ev.target.value));
            }}
            aria-invalid={e.name ? true : undefined}
          />
          <FieldError id="new-name-error" errors={e.name} />
        </div>
        <div>
          <label htmlFor="new-slug" className="label">Web address</label>
          <div className="flex items-center gap-1 text-sm text-muted">
            <span>/</span>
            <input
              id="new-slug"
              name="slug"
              className="input"
              value={slug}
              onChange={(ev) => {
                setSlugTouched(true);
                setSlug(ev.target.value.toLowerCase());
              }}
              aria-invalid={e.slug ? true : undefined}
              aria-describedby="new-slug-hint"
            />
          </div>
          <p id="new-slug-hint" className="mt-1 text-xs text-muted">Can&apos;t be changed later, so links keep working.</p>
          <FieldError id="new-slug-error" errors={e.slug} />
        </div>
      </div>
      <div>
        <label htmlFor="new-blurb" className="label">Short description (home page card)</label>
        <textarea id="new-blurb" name="blurb" rows={2} required className="input" aria-invalid={e.blurb ? true : undefined} />
        <FieldError id="new-blurb-error" errors={e.blurb} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="visible" className="h-4 w-4" /> Show on website straight away
      </label>
      <Messages state={state} />
      <button type="submit" className="btn-primary" disabled={pending}>
        {pending ? "Adding…" : "Add category"}
      </button>
    </form>
  );
}

export function CategoryDetailsForm({
  category,
}: {
  category: { id: string; name: string; blurb: string; intro: string | null; visible: boolean };
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateCategoryAction.bind(null, category.id), {});
  const e = state.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="cat-name" className="label">Name</label>
        <input id="cat-name" name="name" required defaultValue={category.name} className="input" aria-invalid={e.name ? true : undefined} />
        <FieldError id="cat-name-error" errors={e.name} />
      </div>
      <div>
        <label htmlFor="cat-blurb" className="label">Short description (home page card)</label>
        <textarea id="cat-blurb" name="blurb" rows={2} required defaultValue={category.blurb} className="input" aria-invalid={e.blurb ? true : undefined} />
        <FieldError id="cat-blurb-error" errors={e.blurb} />
      </div>
      <div>
        <label htmlFor="cat-intro" className="label">
          Page introduction <span className="font-normal text-muted">(top of the category page; leave empty to reuse the short description)</span>
        </label>
        <textarea id="cat-intro" name="intro" rows={3} defaultValue={category.intro ?? ""} className="input" aria-invalid={e.intro ? true : undefined} />
        <FieldError id="cat-intro-error" errors={e.intro} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="visible" defaultChecked={category.visible} className="h-4 w-4" /> Show on website
      </label>
      <Messages state={state} />
      <button type="submit" className="btn-primary" disabled={pending}>
        {pending ? "Saving…" : "Save details"}
      </button>
    </form>
  );
}

/** Picks one file, lets the admin crop it, and hands back the file to upload. */
function useCroppedPick(maxBytes: number) {
  const [pick, setPick] = useState<{ file: File; url: string } | null>(null);
  const resolver = useRef<((f: File | null) => void) | null>(null);

  useEffect(() => () => {
    if (pick) URL.revokeObjectURL(pick.url);
  }, [pick]);

  function crop(file: File): Promise<File | null> {
    return new Promise((resolve) => {
      resolver.current = resolve;
      setPick({ file, url: URL.createObjectURL(file) });
    });
  }
  function finish(result: File | null) {
    resolver.current?.(result);
    resolver.current = null;
    setPick(null);
  }
  function cropper(aspect: number, hint: string) {
    if (!pick) return null;
    return (
      <PhotoCropper
        src={pick.url}
        fileName={pick.file.name}
        allowFull={pick.file.size <= maxBytes}
        aspect={aspect}
        hint={hint}
        onCrop={(f) => finish(f)}
        onUseFull={() => finish(pick.file)}
        onCancel={() => finish(null)}
      />
    );
  }
  return { crop, cropper };
}

/** A single 3:2 photo (category cover or page photo, Navaratna stone card) with crop, replace and remove. */
export function PhotoField({
  url,
  maxBytes,
  uploadAction,
  removeAction,
  compact = false,
}: {
  url: string | null;
  maxBytes: number;
  uploadAction: (prev: FormState, form: FormData) => Promise<FormState>;
  removeAction: () => Promise<void>;
  compact?: boolean;
}) {
  const [state, setState] = useState<FormState>({});
  const [pending, start] = useTransition();
  const input = useRef<HTMLInputElement>(null);
  const { crop, cropper } = useCroppedPick(maxBytes);
  const aspect = 3 / 2;

  async function onFile(file: File | undefined) {
    if (!file) return;
    const cropped = await crop(file);
    if (input.current) input.current.value = "";
    if (!cropped) return;
    const fd = new FormData();
    fd.set("photo", cropped);
    start(async () => setState(await uploadAction({}, fd)));
  }

  return (
    <div className="space-y-2">
      {url ? (
        <img src={url} alt="" className="aspect-[3/2] w-full rounded-md bg-sand object-cover" />
      ) : (
        <div className="flex aspect-[3/2] w-full items-center justify-center rounded-md border-2 border-dashed border-border bg-sand text-sm text-muted">
          No photo
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <label className={`btn-secondary ${compact ? "px-3 py-1.5 text-xs" : ""} ${pending ? "pointer-events-none opacity-60" : ""}`}>
          {pending ? "Uploading…" : url ? "Replace photo" : "Add photo"}
          <input ref={input} type="file" accept="image/*" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
        </label>
        {url && (
          <ConfirmButton action={removeAction} message="Remove this photo?" className={`btn-secondary text-danger ${compact ? "px-3 py-1.5 text-xs" : ""}`}>
            Remove
          </ConfirmButton>
        )}
      </div>
      <Messages state={state} />
      {cropper(aspect, "Drag to move and zoom so the photo fills the 3:2 frame.")}
    </div>
  );
}

export function DeleteCategoryForm({ id, name, itemCount }: { id: string; name: string; itemCount: number }) {
  const [state, action, pending] = useActionState<FormState, FormData>(deleteCategoryAction.bind(null, id), {});
  return (
    <form action={action} className="space-y-3">
      <p className="text-sm text-muted">
        Removes <strong>{name}</strong>, its {itemCount} {itemCount === 1 ? "item" : "items"} and all their photos from the website for good. To
        take it down for now, untick &ldquo;Show on website&rdquo; instead.
      </p>
      <div>
        <label htmlFor="confirm-delete" className="label">Type the category name to confirm</label>
        <input id="confirm-delete" name="confirm" autoComplete="off" className="input max-w-sm" aria-invalid={state.fieldErrors?.confirm ? true : undefined} />
      </div>
      <Messages state={state} />
      <button type="submit" className="btn-danger" disabled={pending}>
        {pending ? "Deleting…" : "Delete category"}
      </button>
    </form>
  );
}

// ── groups ──────────────────────────────────────────────────────────────────

type GroupValues = { id: string; name: string; blurb: string | null; subtitle: string | null; tag: string | null };

/** `stone`: the category uses the Navaratna layout, where each group is a stone with its own page. */
export function GroupForm({ categoryId, group, stone = false }: { categoryId: string; group?: GroupValues; stone?: boolean }) {
  const bound = group ? updateGroupAction.bind(null, group.id) : createGroupAction.bind(null, categoryId);
  const [state, action, pending] = useActionState<FormState, FormData>(bound, {});
  const formRef = useRef<HTMLFormElement>(null);
  const prefix = group ? `g-${group.id}` : "g-new";
  const e = state.fieldErrors ?? {};

  useEffect(() => {
    if (!group && state.ok) formRef.current?.reset();
  }, [state, group]);

  return (
    <form ref={formRef} action={action} className="space-y-3">
      <div className={`grid gap-3 ${stone ? "sm:grid-cols-3" : "sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]"}`}>
        <div>
          <label htmlFor={`${prefix}-name`} className="label">{stone ? "Stone name" : "Group name"}</label>
          <input
            id={`${prefix}-name`}
            name="name"
            required
            defaultValue={group?.name}
            placeholder={stone ? "e.g. Ruby" : undefined}
            className="input"
            aria-invalid={e.name ? true : undefined}
          />
          <FieldError id={`${prefix}-name-error`} errors={e.name} />
        </div>
        {stone ? (
          <>
            <div>
              <label htmlFor={`${prefix}-subtitle`} className="label">Local name</label>
              <input id={`${prefix}-subtitle`} name="subtitle" defaultValue={group?.subtitle ?? ""} placeholder="e.g. Manikya" className="input" />
              <FieldError id={`${prefix}-subtitle-error`} errors={e.subtitle} />
            </div>
            <div>
              <label htmlFor={`${prefix}-tag`} className="label">Planet</label>
              <input id={`${prefix}-tag`} name="tag" defaultValue={group?.tag ?? ""} placeholder="e.g. Sun" className="input" />
              <FieldError id={`${prefix}-tag-error`} errors={e.tag} />
            </div>
          </>
        ) : (
          <div>
            <label htmlFor={`${prefix}-blurb`} className="label">
              Description <span className="font-normal text-muted">(shown when customers pick this filter)</span>
            </label>
            <textarea id={`${prefix}-blurb`} name="blurb" rows={2} defaultValue={group?.blurb ?? ""} className="input" />
          </div>
        )}
      </div>
      {stone && (
        <div>
          <label htmlFor={`${prefix}-blurb`} className="label">
            Description <span className="font-normal text-muted">(on the stone&apos;s card and at the top of its page)</span>
          </label>
          <textarea id={`${prefix}-blurb`} name="blurb" rows={2} defaultValue={group?.blurb ?? ""} className="input" />
          <FieldError id={`${prefix}-blurb-error`} errors={e.blurb} />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className={group ? "btn-secondary" : "btn-primary"} disabled={pending}>
          {pending ? "Saving…" : group ? "Save" : stone ? "Add stone" : "Add group"}
        </button>
        <Messages state={state} />
      </div>
    </form>
  );
}

// ── items ───────────────────────────────────────────────────────────────────

type ItemValues = {
  id?: string;
  name: string;
  groupId: string | null;
  size: string | null;
  shape: string | null;
  form: string | null;
  price: string | null;
  description: string | null;
  details: ItemDetail[];
  visible: boolean;
};

export function ItemForm({
  categoryId,
  groups,
  item,
  detailHint,
  groupLabel = "Group",
}: {
  categoryId: string;
  groups: { id: string; name: string }[];
  item?: ItemValues;
  detailHint?: string;
  /** Label for the group picker, e.g. "Stone" on Navaratna. */
  groupLabel?: string;
}) {
  const bound = item?.id ? updateItemAction.bind(null, item.id) : createItemAction.bind(null, categoryId);
  const [state, action, pending] = useActionState<FormState, FormData>(bound, {});
  const [details, setDetails] = useState<(ItemDetail & { key: number })[]>(() =>
    (item?.details ?? []).map((d, key) => ({ ...d, key })),
  );
  const nextKey = useRef(details.length);
  const e = state.fieldErrors ?? {};

  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="item-name" className="label">Name</label>
          <input id="item-name" name="name" required defaultValue={item?.name} className="input" aria-invalid={e.name ? true : undefined} />
          <FieldError id="item-name-error" errors={e.name} />
        </div>
        <div>
          <label htmlFor="item-group" className="label">{groupLabel}</label>
          <select id="item-group" name="groupId" defaultValue={item?.groupId ?? ""} className="input">
            <option value="">No {groupLabel.toLowerCase()}</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="item-price" className="label">
            Price <span className="font-normal text-muted">(empty = &ldquo;Price on request&rdquo;)</span>
          </label>
          <input id="item-price" name="price" defaultValue={item?.price ?? ""} placeholder="Price on request" className="input" />
          <FieldError id="item-price-error" errors={e.price} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {(["size", "shape", "form"] as const).map((f) => (
          <div key={f}>
            <label htmlFor={`item-${f}`} className="label capitalize">{f}</label>
            <input
              id={`item-${f}`}
              name={f}
              defaultValue={item?.[f] ?? ""}
              placeholder={{ size: "e.g. 4.5 mm", shape: "e.g. Round", form: "e.g. Strand" }[f]}
              className="input"
            />
            <FieldError id={`item-${f}-error`} errors={e[f]} />
          </div>
        ))}
      </div>
      <div>
        <label htmlFor="item-description" className="label">
          Description <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea id="item-description" name="description" rows={2} defaultValue={item?.description ?? ""} className="input" />
        <FieldError id="item-description-error" errors={e.description} />
      </div>

      <fieldset className="space-y-2">
        <legend className="label">
          Extra details <span className="font-normal text-muted">{detailHint ?? "(any label and value, e.g. Origin, Mukhi, Purity)"}</span>
        </legend>
        {details.map((d, i) => (
          <div key={d.key} className="flex gap-2">
            <input
              name="detailLabel"
              aria-label={`Detail ${i + 1} label`}
              placeholder="Label"
              defaultValue={d.label}
              className="input w-36 flex-none sm:w-44"
            />
            <input name="detailValue" aria-label={`Detail ${i + 1} value`} placeholder="Value" defaultValue={d.value} className="input min-w-0 flex-1" />
            <button
              type="button"
              aria-label={`Remove detail ${i + 1}`}
              className="btn-secondary h-11 w-11 flex-none px-0 text-lg text-danger"
              onClick={() => setDetails((all) => all.filter((x) => x.key !== d.key))}
            >
              ×
            </button>
          </div>
        ))}
        <button
          type="button"
          className="btn-secondary border-dashed"
          onClick={() => setDetails((all) => [...all, { label: "", value: "", key: nextKey.current++ }])}
        >
          + Add detail
        </button>
        <FieldError id="item-details-error" errors={e.details} />
      </fieldset>

      <label className="flex items-center gap-2 border-t border-border pt-4 text-sm">
        <input type="checkbox" name="visible" defaultChecked={item?.visible ?? true} className="h-4 w-4" />
        Show on website <span className="text-muted">(untick to hide it, e.g. when out of stock)</span>
      </label>
      <Messages state={state} />
      <button type="submit" className="btn-primary" disabled={pending}>
        {pending ? "Saving…" : item?.id ? "Save changes" : "Save and add photos"}
      </button>
    </form>
  );
}

// ── quick add from photos ───────────────────────────────────────────────────

/** Turns each chosen photo into its own item ("Beads design 1", "Beads design 2", …). */
export function AddFromPhotos({ categoryId, groupId, maxBytes }: { categoryId: string; groupId: string | null; maxBytes: number }) {
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const { crop, cropper } = useCroppedPick(maxBytes);

  async function upload(files: File[]) {
    setError(null);
    setBusy(true);
    const added: string[] = [];
    try {
      for (const [n, file] of files.entries()) {
        setStatus(`Photo ${n + 1} of ${files.length}: crop it`);
        const cropped = await crop(file);
        if (!cropped) continue;
        setStatus(`Uploading photo ${n + 1} of ${files.length}…`);
        const fd = new FormData();
        fd.set("photo", cropped);
        const res = await addItemFromPhotoAction(categoryId, groupId, fd);
        if (res.error) {
          setError(`${file.name}: ${res.error}`);
          break;
        }
        if (res.ok) added.push(res.ok);
      }
      setStatus(added.length ? `Added ${added.length} item${added.length === 1 ? "" : "s"}: ${added.join(", ")}.` : null);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <>
      <label className={`btn-secondary cursor-pointer ${busy ? "pointer-events-none opacity-60" : ""}`}>
        {busy ? "Working…" : "+ Add from photos"}
        <input
          ref={input}
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            if (files.length) upload(files);
          }}
        />
      </label>
      {(status || error) && (
        <p role={error ? "alert" : "status"} className={`basis-full text-sm ${error ? "text-danger" : "text-emerald-700"}`}>
          {error ?? status}
        </p>
      )}
      {cropper(3 / 4, "Drag to move and zoom so the piece fills the 3:4 frame. Each photo becomes its own item.")}
    </>
  );
}

// ── item photos ─────────────────────────────────────────────────────────────

type PhotoView = { id: string; url: string };

export function PhotoManager({
  itemId,
  photos,
  maxBytes,
  actions,
  aspectLabel = "3:4",
}: {
  itemId: string;
  photos: PhotoView[];
  maxBytes: number;
  actions: Record<string, { remove: () => Promise<void>; first: () => Promise<void>; left: () => Promise<void>; right: () => Promise<void> }>;
  aspectLabel?: string;
}) {
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const addInput = useRef<HTMLInputElement>(null);
  const { crop, cropper } = useCroppedPick(maxBytes);

  async function upload(files: File[], replaceId?: string) {
    setError(null);
    setBusy(true);
    let done = 0;
    try {
      for (const [n, file] of files.entries()) {
        setStatus(files.length > 1 ? `Photo ${n + 1} of ${files.length}: crop it` : "Crop the photo");
        const cropped = await crop(file);
        if (!cropped) continue;
        setStatus(files.length > 1 ? `Uploading photo ${n + 1} of ${files.length}…` : "Uploading…");
        const fd = new FormData();
        fd.set("photo", cropped);
        const res = replaceId ? await replaceItemPhotoAction(replaceId, fd) : await addItemPhotoAction(itemId, fd);
        if (res.error) {
          setError(`${file.name}: ${res.error}`);
          break;
        }
        done++;
      }
      setStatus(done ? (replaceId ? "Photo replaced." : `${done} photo${done === 1 ? "" : "s"} added.`) : null);
    } finally {
      setBusy(false);
      if (addInput.current) addInput.current.value = "";
    }
  }

  return (
    <div className="space-y-4">
      {photos.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {photos.map((p, i) => {
            const a = actions[p.id]!;
            return (
              <li key={p.id} className="flex flex-col gap-1.5">
                <div className="relative">
                  <img
                    src={p.url}
                    alt={`Photo ${i + 1}`}
                    className={`aspect-[3/4] w-full rounded-md bg-sand object-cover ${i === 0 ? "ring-3 ring-brand" : ""}`}
                  />
                  {i === 0 && <span className="absolute top-1.5 left-1.5 rounded-full bg-brand px-2 py-0.5 text-[11px] font-bold text-white">Main</span>}
                </div>
                <div className="flex gap-1">
                  <form action={a.left} className="flex-1">
                    <button type="submit" disabled={i === 0 || busy} aria-label={`Move photo ${i + 1} earlier`} className="btn-secondary w-full px-0 py-1.5">
                      ←
                    </button>
                  </form>
                  <form action={a.right} className="flex-1">
                    <button
                      type="submit"
                      disabled={i === photos.length - 1 || busy}
                      aria-label={`Move photo ${i + 1} later`}
                      className="btn-secondary w-full px-0 py-1.5"
                    >
                      →
                    </button>
                  </form>
                </div>
                <div className="flex gap-1">
                  <label className={`btn-secondary flex-1 px-0 py-1.5 text-xs ${busy ? "pointer-events-none opacity-60" : ""}`}>
                    Replace
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.target.value = "";
                        if (f) upload([f], p.id);
                      }}
                    />
                  </label>
                  <div className="flex-1">
                    <ConfirmButton action={a.remove} message="Delete this photo?" className="btn-secondary w-full px-0 py-1.5 text-xs text-danger">
                      Delete
                    </ConfirmButton>
                  </div>
                </div>
                {i > 0 && (
                  <form action={a.first}>
                    <button type="submit" disabled={busy} className="w-full cursor-pointer py-1 text-xs font-semibold text-brand underline">
                      Make main photo
                    </button>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-muted">No photos yet. The website shows a placeholder until you add one.</p>
      )}

      <label
        className={`relative flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border-2 border-dashed border-[#c9adb2] bg-background px-4 py-6 text-center ${
          busy ? "pointer-events-none opacity-60" : ""
        }`}
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-brand">
          <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
          <circle cx="12" cy="13" r="3.5" />
        </svg>
        <span className="font-bold text-brand-deep">{busy ? "Working…" : "Add photos"}</span>
        <span className="text-sm text-muted">
          Take a photo on your phone or choose several at once. Each one is cropped to {aspectLabel} before upload.
        </span>
        <input
          ref={addInput}
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            if (files.length) upload(files);
          }}
        />
      </label>

      {status && (
        <p role="status" className="text-sm text-emerald-700">
          {status}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      {cropper(3 / 4, "Drag to move and zoom so the piece fills the 3:4 frame. This is how it sits on the website card.")}
    </div>
  );
}
