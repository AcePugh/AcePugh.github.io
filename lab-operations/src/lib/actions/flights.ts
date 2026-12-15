"use server";

import { FlightStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { actionError, type ActionResult } from "@/lib/action-result";
import {
  parseOptionalDate,
  parseOptionalId,
  parseOptionalString,
} from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { requireEditor } from "@/lib/roles";

function parseStatus(value: FormDataEntryValue | null): FlightStatus {
  if (
    value === FlightStatus.PLANNED ||
    value === FlightStatus.COMPLETED ||
    value === FlightStatus.CANCELLED
  ) {
    return value;
  }
  return FlightStatus.PLANNED;
}

export async function createFlight(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireEditor();
    const flight = await prisma.flight.create({
      data: {
        purpose: parseOptionalString(formData.get("purpose")),
        status: parseStatus(formData.get("status")),
        date: parseOptionalDate(formData.get("date")),
        notes: parseOptionalString(formData.get("notes")),
        experimentId: parseOptionalId(formData.get("experimentId")),
        fieldId: parseOptionalId(formData.get("fieldId")),
      },
    });
    revalidatePath("/app/flights");
    revalidatePath("/app");
    redirect(`/app/flights/${flight.id}`);
  } catch (error) {
    if (typeof error === "object" && error && "digest" in error) throw error;
    return actionError(error, "Could not create flight");
  }
}

export async function updateFlight(
  id: string,
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireEditor();
    await prisma.flight.update({
      where: { id },
      data: {
        purpose: parseOptionalString(formData.get("purpose")),
        status: parseStatus(formData.get("status")),
        date: parseOptionalDate(formData.get("date")),
        notes: parseOptionalString(formData.get("notes")),
        experimentId: parseOptionalId(formData.get("experimentId")),
        fieldId: parseOptionalId(formData.get("fieldId")),
      },
    });
    revalidatePath("/app/flights");
    revalidatePath(`/app/flights/${id}`);
    revalidatePath("/app");
    redirect(`/app/flights/${id}`);
  } catch (error) {
    if (typeof error === "object" && error && "digest" in error) throw error;
    return actionError(error, "Could not update flight");
  }
}

export async function deleteFlight(id: string): Promise<ActionResult> {
  try {
    await requireEditor();
    await prisma.flight.delete({ where: { id } });
    revalidatePath("/app/flights");
    revalidatePath("/app");
    redirect("/app/flights");
  } catch (error) {
    if (typeof error === "object" && error && "digest" in error) throw error;
    return actionError(error, "Could not delete flight");
  }
}
