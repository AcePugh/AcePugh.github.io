"use server";

import { DataCollectionStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { actionError, type ActionResult } from "@/lib/action-result";
import {
  parseOptionalDate,
  parseOptionalId,
  parseOptionalString,
  parseRequiredString,
} from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { requireEditor } from "@/lib/roles";

function parseStatus(value: FormDataEntryValue | null): DataCollectionStatus {
  if (
    value === DataCollectionStatus.OPEN ||
    value === DataCollectionStatus.IN_PROGRESS ||
    value === DataCollectionStatus.DONE ||
    value === DataCollectionStatus.CANCELLED
  ) {
    return value;
  }
  return DataCollectionStatus.OPEN;
}

export async function createDataCollection(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireEditor();
    const title = parseRequiredString(formData.get("title"), "Title");
    const item = await prisma.dataCollection.create({
      data: {
        title,
        method: parseOptionalString(formData.get("method")),
        status: parseStatus(formData.get("status")),
        dueDate: parseOptionalDate(formData.get("dueDate")),
        notes: parseOptionalString(formData.get("notes")),
        experimentId: parseOptionalId(formData.get("experimentId")),
        fieldId: parseOptionalId(formData.get("fieldId")),
      },
    });
    revalidatePath("/app/data-collection");
    revalidatePath("/app");
    redirect(`/app/data-collection/${item.id}`);
  } catch (error) {
    if (typeof error === "object" && error && "digest" in error) throw error;
    return actionError(error, "Could not create data collection");
  }
}

export async function updateDataCollection(
  id: string,
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireEditor();
    const title = parseRequiredString(formData.get("title"), "Title");
    await prisma.dataCollection.update({
      where: { id },
      data: {
        title,
        method: parseOptionalString(formData.get("method")),
        status: parseStatus(formData.get("status")),
        dueDate: parseOptionalDate(formData.get("dueDate")),
        notes: parseOptionalString(formData.get("notes")),
        experimentId: parseOptionalId(formData.get("experimentId")),
        fieldId: parseOptionalId(formData.get("fieldId")),
      },
    });
    revalidatePath("/app/data-collection");
    revalidatePath(`/app/data-collection/${id}`);
    revalidatePath("/app");
    redirect(`/app/data-collection/${id}`);
  } catch (error) {
    if (typeof error === "object" && error && "digest" in error) throw error;
    return actionError(error, "Could not update data collection");
  }
}

export async function deleteDataCollection(id: string): Promise<ActionResult> {
  try {
    await requireEditor();
    await prisma.dataCollection.delete({ where: { id } });
    revalidatePath("/app/data-collection");
    revalidatePath("/app");
    redirect("/app/data-collection");
  } catch (error) {
    if (typeof error === "object" && error && "digest" in error) throw error;
    return actionError(error, "Could not delete data collection");
  }
}
