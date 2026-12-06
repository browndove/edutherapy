"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { logActivity } from "@/lib/audit";
import { slugify, str } from "@/lib/forms";
import { RESOURCE_CATEGORIES } from "@/lib/constants";
import { readResourceValues, validateResource, type ResourceFormState } from "@/lib/resource-form";

export async function toggleFavourite(fd: FormData) {
  const user = await requireUser();
  const resourceId = str(fd, "resourceId");
  const key = { userId_resourceId: { userId: user.id, resourceId } };
  const existing = await prisma.favourite.findUnique({ where: key });
  if (existing) {
    await prisma.favourite.delete({ where: key });
  } else {
    const resource = await prisma.resource.findUnique({ where: { id: resourceId } });
    if (!resource) return;
    await prisma.favourite.create({ data: { userId: user.id, resourceId } });
  }
  revalidatePath("/resources", "layout");
  revalidatePath("/favourites");
}

/**
 * Create or update a resource from the editor. Returns field errors (the editor keeps what was typed);
 * on success it goes back to the library with a confirmation message.
 */
export async function saveResource(_prev: ResourceFormState, fd: FormData): Promise<ResourceFormState> {
  const admin = await requireUser(["ADMIN"]);
  const id = str(fd, "id");
  const values = readResourceValues(fd);
  const errors = validateResource(values, RESOURCE_CATEGORIES);
  if (Object.keys(errors).length) return { errors };

  const data = {
    title: values.title,
    category: values.category,
    type: values.type,
    summary: values.summary,
    body: values.body,
    url: values.url || null,
    durationMinutes: Number(values.durationMinutes),
    published: values.status === "publish",
  };

  if (id) {
    const existing = await prisma.resource.findUnique({ where: { id }, select: { id: true } });
    if (!existing) return { errors: { form: "This resource was deleted by someone else, so it can't be saved." } };
    // The slug (web address) stays the same on edits, so saved links and favourites keep working.
    await prisma.resource.update({ where: { id }, data });
    await logActivity(admin.id, "Updated resource", values.title);
  } else {
    let slug = slugify(values.title) || "resource";
    if (await prisma.resource.findUnique({ where: { slug } })) slug = `${slug}-${Date.now().toString(36)}`;
    await prisma.resource.create({ data: { ...data, slug } });
    await logActivity(admin.id, data.published ? "Published resource" : "Saved resource draft", values.title);
  }

  revalidatePath("/resources", "layout");
  revalidatePath("/admin/resources", "layout");
  redirect(`/admin/resources?saved=${id ? "updated" : data.published ? "published" : "draft"}`);
}

export async function setResourcePublished(fd: FormData) {
  const admin = await requireUser(["ADMIN"]);
  const id = str(fd, "id");
  const published = str(fd, "published") === "true";
  const r = await prisma.resource.update({ where: { id }, data: { published }, select: { title: true } });
  await logActivity(admin.id, published ? "Published resource" : "Unpublished resource", r.title);
  revalidatePath("/admin/resources", "layout");
  revalidatePath("/resources", "layout");
}

/** Deletes a resource and any student bookmarks of it. The editor and library both ask for confirmation first. */
export async function deleteResource(fd: FormData) {
  const admin = await requireUser(["ADMIN"]);
  const id = str(fd, "id");
  const r = await prisma.resource.findUnique({ where: { id }, select: { title: true } });
  if (r) {
    await prisma.resource.delete({ where: { id } });
    await logActivity(admin.id, "Deleted resource", r.title);
  }
  revalidatePath("/admin/resources", "layout");
  revalidatePath("/resources", "layout");
  redirect("/admin/resources?saved=deleted");
}
