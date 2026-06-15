import { http } from "./client";

export const systemApi = {
  reset: () => http.post<{ deleted: number }>("/system/reset"),
};