import { sharedItemFields } from "../i18n/catalog.ts";
import type { Extra } from "../types/menu";

const sharedBranches = ["maqsed", "bustan"] as const;

const records: Omit<Extra, "nameAr" | "nameEn" | "quantityAr" | "quantityEn" | "noteAr" | "noteEn">[] = [
  {
    id: "saudi-coffee-cup",
    catalogId: "saudi-coffee-cup",
    price: 6,
    branches: [...sharedBranches]
  },
  {
    id: "saudi-coffee-dallah",
    catalogId: "saudi-coffee-dallah",
    price: 21,
    branches: ["bustan"]
  },
  {
    id: "saudi-coffee-dallah-with-sweets",
    catalogId: "saudi-coffee-dallah-with-sweets",
    price: 39,
    branches: ["maqsed", "bustan"]
  },
  {
    id: "water",
    catalogId: "water",
    price: 1,
    branches: [...sharedBranches]
  },
  {
    id: "maamoul",
    catalogId: "maamoul",
    price: 21,
    branches: [...sharedBranches]
  },
  {
    id: "tart",
    catalogId: "tart",
    price: 11,
    branches: [...sharedBranches]
  },
  {
    id: "basbousa",
    catalogId: "basbousa",
    price: 11,
    branches: [...sharedBranches]
  },
  {
    id: "coffee-of-the-day-maqsed",
    catalogId: "coffee-of-the-day-maqsed",
    price: 6,
    branches: []
  },
  {
    // Retired 2026-12: replaced at Al-Bustan by the hot and cold entries below (owner decision).
    // Kept inactive so the id and its localization stay resolvable for any legacy reference.
    id: "coffee-of-the-day-bustan",
    catalogId: "coffee-of-the-day-bustan",
    price: 10,
    branches: []
  },
  {
    // Same variant keys as the Al-Haram hot/cold coffee of the day (photo and description), confirmed
    // by the owner; Al-Bustan keeps its own price record.
    id: "coffee-of-the-day-hot",
    catalogId: "coffee-of-the-day-hot",
    price: 10,
    branches: ["bustan"]
  },
  {
    id: "coffee-of-the-day-cold",
    catalogId: "coffee-of-the-day-cold",
    price: 10,
    branches: ["bustan"]
  },
  {
    id: "tea",
    catalogId: "tea-extra",
    price: 5,
    branches: ["bustan"]
  },
  {
    id: "tea-flask",
    catalogId: "tea-flask",
    price: 25,
    branches: ["bustan"]
  }
];

export const extras: Extra[] = records.map(record => ({ ...record, ...sharedItemFields(record.id) }));
