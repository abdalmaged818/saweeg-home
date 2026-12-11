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
    id: "coffee-of-the-day-bustan",
    catalogId: "coffee-of-the-day-bustan",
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
