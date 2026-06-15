export type DispatchEventType =
  | "package.scanned"
  | "package.created"
  | "system.reset";

export interface DispatchEvent {
  type: DispatchEventType;
  payload: {
    voucherId?: string;
    driverId?: number | null;
  };
}