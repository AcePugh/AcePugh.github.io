"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { actionError, type ActionResult } from "@/lib/action-result";
import {
  parseOptionalString,
  parseRequiredString,
  parseTags,
} from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { requireEditor, requireSession } from "@/lib/roles";

export async function createField(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireEditor();
    const name = parseRequiredString(formData.get("name"), "Name");
    const field = await prisma.field.create({
      data: {
        name,
        locationNotes: parseOptionalString(formData.get("locationNotes")),
        tags: parseTags(formData.get("tags")),
        notes: parseOptionalString(formData.get("notes")),
      },
    });
    revalidatePath("/app/fields");
    revalidatePath("/app");
    redirect(`/app/fields/${field.id}`);
  } catch (error) {
    if (typeof error === "object" && error && "digest" in error) throw error;
    return actionError(error, "Could not create field");
  }
}

export async function updateField(
  id: string,
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireEditor();
    const name = parseRequiredString(formData.get("name"), "Name");
    await prisma.field.update({
      where: { id },
      data: {
        name,
        locationNotes: parseOptionalString(formData.get("locationNotes")),
        tags: parseTags(formData.get("tags")),
        notes: parseOptionalString(formData.get("notes")),
      },
    });
    revalidatePath("/app/fields");
    revalidatePath(`/app/fields/${id}`);
    revalidatePath("/app");
    redirect(`/app/fields/${id}`);
  } catch (error) {
    if (typeof error === "object" && error && "digest" in error) throw error;
    return actionError(error, "Could not update field");
  }
}

export async function deleteField(id: string): Promise<ActionResult> {
  try {
    await requireEditor();
    await requireSession();
    await prisma.field.delete({ where: { id } });
    revalidatePath("/app/fields");
    revalidatePath("/app");
    redirect("/app/fields");
  } catch (error) {
    if (typeof error === "object" && error && "digest" in error) throw error;
    return actionError(error, "Could not delete field");
  }
}
