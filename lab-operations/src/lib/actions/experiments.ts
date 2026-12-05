"use server";

import { ExperimentStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { actionError, type ActionResult } from "@/lib/action-result";
import {
  parseOptionalDate,
  parseOptionalString,
  parseRequiredString,
} from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { requireEditor } from "@/lib/roles";

function parseStatus(value: FormDataEntryValue | null): ExperimentStatus {
  if (
    value === ExperimentStatus.PLANNED ||
    value === ExperimentStatus.ACTIVE ||
    value === ExperimentStatus.COMPLETED ||
    value === ExperimentStatus.ARCHIVED
  ) {
    return value;
  }
  return ExperimentStatus.PLANNED;
}

function parseFieldIds(formData: FormData): string[] {
  return formData
    .getAll("fieldIds")
    .filter((value): value is string => typeof value === "string" && !!value);
}

export async function createExperiment(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  try {
    const session = await requireEditor();
    const title = parseRequiredString(formData.get("title"), "Title");
    const fieldIds = parseFieldIds(formData);

    const experiment = await prisma.experiment.create({
      data: {
        title,
        status: parseStatus(formData.get("status")),
        startDate: parseOptionalDate(formData.get("startDate")),
        endDate: parseOptionalDate(formData.get("endDate")),
        notes: parseOptionalString(formData.get("notes")),
        createdById: session.user.id,
        fields: {
          create: fieldIds.map((fieldId) => ({ fieldId })),
        },
      },
    });

    revalidatePath("/app/experiments");
    revalidatePath("/app");
    redirect(`/app/experiments/${experiment.id}`);
  } catch (error) {
    if (typeof error === "object" && error && "digest" in error) throw error;
    return actionError(error, "Could not create experiment");
  }
}

export async function updateExperiment(
  id: string,
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireEditor();
    const title = parseRequiredString(formData.get("title"), "Title");
    const fieldIds = parseFieldIds(formData);

    await prisma.$transaction([
      prisma.experimentField.deleteMany({ where: { experimentId: id } }),
      prisma.experiment.update({
        where: { id },
        data: {
          title,
          status: parseStatus(formData.get("status")),
          startDate: parseOptionalDate(formData.get("startDate")),
          endDate: parseOptionalDate(formData.get("endDate")),
          notes: parseOptionalString(formData.get("notes")),
          fields: {
            create: fieldIds.map((fieldId) => ({ fieldId })),
          },
        },
      }),
    ]);

    revalidatePath("/app/experiments");
    revalidatePath(`/app/experiments/${id}`);
    revalidatePath("/app");
    redirect(`/app/experiments/${id}`);
  } catch (error) {
    if (typeof error === "object" && error && "digest" in error) throw error;
    return actionError(error, "Could not update experiment");
  }
}

export async function deleteExperiment(id: string): Promise<ActionResult> {
  try {
    await requireEditor();
    await prisma.experiment.delete({ where: { id } });
    revalidatePath("/app/experiments");
    revalidatePath("/app");
    redirect("/app/experiments");
  } catch (error) {
    if (typeof error === "object" && error && "digest" in error) throw error;
    return actionError(error, "Could not delete experiment");
  }
}
