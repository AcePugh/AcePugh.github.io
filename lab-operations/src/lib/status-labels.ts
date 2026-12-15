import {
  DataCollectionStatus,
  ExperimentStatus,
  FlightStatus,
} from "@prisma/client";

export function experimentStatusLabel(status: ExperimentStatus): string {
  switch (status) {
    case ExperimentStatus.PLANNED:
      return "Planned";
    case ExperimentStatus.ACTIVE:
      return "Active";
    case ExperimentStatus.COMPLETED:
      return "Completed";
    case ExperimentStatus.ARCHIVED:
      return "Archived";
  }
}

export function flightStatusLabel(status: FlightStatus): string {
  switch (status) {
    case FlightStatus.PLANNED:
      return "Planned";
    case FlightStatus.COMPLETED:
      return "Completed";
    case FlightStatus.CANCELLED:
      return "Cancelled";
  }
}

export function dataCollectionStatusLabel(status: DataCollectionStatus): string {
  switch (status) {
    case DataCollectionStatus.OPEN:
      return "Open";
    case DataCollectionStatus.IN_PROGRESS:
      return "In progress";
    case DataCollectionStatus.DONE:
      return "Done";
    case DataCollectionStatus.CANCELLED:
      return "Cancelled";
  }
}

export const EXPERIMENT_STATUSES = Object.values(ExperimentStatus);
export const FLIGHT_STATUSES = Object.values(FlightStatus);
export const DATA_COLLECTION_STATUSES = Object.values(DataCollectionStatus);
