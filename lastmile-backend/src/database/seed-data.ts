export interface SeedEntry {
  driver: string;
  cluster: string;
  postcodePrefix: string;
}

export const SEED_DATA: SeedEntry[] = [
  { driver: "Moe", cluster: "A", postcodePrefix: "10" },
  { driver: "Larry", cluster: "B", postcodePrefix: "11" },
  { driver: "Curly", cluster: "C", postcodePrefix: "16" },
];