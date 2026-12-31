import { sharedItemFields } from "../i18n/catalog.ts";
import type { Product } from "../types/menu";

const sharedBranches = ["maqsed", "bustan"] as const;

const records: Omit<Product, "nameAr" | "nameEn" | "quantityAr" | "quantityEn" | "noteAr" | "noteEn">[] = [
  {
    // Winter product (owner brief, 2026-12-26). Its SAR 25 before price is owner-approved (ownerApprovedBeforePrices).
    id: "talbinah-hot-chocolate",
    catalogId: "talbinah-hot-chocolate",
    price: 19,
    category: "winter",
    branches: [...sharedBranches]
  },
  {
    // Winter product (owner brief, 2026-12-31): single selling price SAR 27, no before price, no nuts addition.
    id: "umm-ali-talbinah",
    catalogId: "umm-ali-talbinah",
    price: 27,
    category: "winter",
    branches: [...sharedBranches]
  },
  {
    id: "talbinah-ice-cream",
    catalogId: "talbinah-ice-cream-cup",
    price: 14,
    category: "talbinah",
    branches: [...sharedBranches]
  },
  {
    id: "chocolate-ice-cream-cup",
    catalogId: "chocolate-ice-cream-cup",
    price: 14,
    category: "talbinah",
    // Hidden at Al-Bustan 2026-12-13 (replaced there by the mango cups); restore by adding "bustan" back.
    branches: []
  },
  {
    id: "chocolate-ice-cream-biscuit",
    catalogId: "chocolate-ice-cream-biscuit",
    price: 10,
    category: "talbinah",
    branches: []
  },
  {
    id: "mixed-ice-cream-cup",
    catalogId: "mixed-ice-cream-cup",
    price: 14,
    category: "talbinah",
    // Hidden at Al-Bustan 2026-12-13 (replaced there by the mango cups); restore by adding "bustan" back.
    branches: []
  },
  {
    id: "mixed-ice-cream-biscuit",
    catalogId: "mixed-ice-cream-biscuit",
    price: 10,
    category: "talbinah",
    branches: []
  },
  {
    id: "mango-ice-cream-cup",
    catalogId: "mango-ice-cream-cup",
    price: 14,
    category: "talbinah",
    // Offered at Al-Bustan too since 2026-12-13 (cup only; the biscuit variants stay Al-Maqsad only).
    branches: ["maqsed", "bustan"]
  },
  {
    id: "mango-ice-cream-biscuit",
    catalogId: "mango-ice-cream-biscuit",
    price: 10,
    category: "talbinah",
    branches: ["maqsed"]
  },
  {
    id: "mixed-mango-ice-cream-cup",
    catalogId: "mixed-mango-ice-cream-cup",
    price: 14,
    category: "talbinah",
    // Offered at Al-Bustan too since 2026-12-13 (cup only; the biscuit variants stay Al-Maqsad only).
    branches: ["maqsed", "bustan"]
  },
  {
    id: "mixed-mango-ice-cream-biscuit",
    catalogId: "mixed-mango-ice-cream-biscuit",
    price: 10,
    category: "talbinah",
    branches: ["maqsed"]
  },
  {
    id: "cold-talbinah",
    catalogId: "cold-talbinah",
    price: 15,
    category: "talbinah",
    branches: [...sharedBranches]
  },
  {
    id: "hot-talbinah",
    catalogId: "hot-talbinah",
    price: 15,
    category: "talbinah",
    branches: [...sharedBranches]
  },
  {
    id: "talbinah-matcha",
    catalogId: "talbinah-matcha",
    price: 22,
    category: "talbinah",
    branches: [...sharedBranches]
  },
  {
    id: "hot-talbinah-one-liter",
    catalogId: "hot-talbinah-one-liter",
    price: 49,
    category: "talbinah",
    branches: ["maqsed"]
  },
  {
    id: "talbinah-lotus-cheesecake",
    catalogId: "lotus-cheesecake",
    price: 19,
    category: "sweets",
    branches: [...sharedBranches]
  },
  {
    id: "dates-with-saweeg",
    catalogId: "dates-with-saweeg",
    price: 19,
    category: "sweets",
    branches: [...sharedBranches]
  },
  {
    id: "damkah",
    catalogId: "damkah",
    price: 19,
    category: "sweets",
    branches: [...sharedBranches]
  },
  {
    id: "madini-crepe-cheese",
    catalogId: "madini-crepe-cheese",
    price: 9,
    category: "sweets",
    branches: ["bustan"]
  },
  {
    id: "madini-crepe-signature",
    catalogId: "madini-crepe-signature",
    price: 9,
    category: "sweets",
    branches: ["bustan"]
  },
  {
    id: "maamoul-box",
    catalogId: "saweeg-maamoul-box",
    price: 78,
    category: "boxes",
    branches: [...sharedBranches]
  },
  {
    id: "safawi-dates-gift-box",
    catalogId: "safawi-dates-nuts-box",
    price: 78,
    category: "boxes",
    branches: [...sharedBranches]
  },
  {
    id: "date-pecan-tart-box",
    catalogId: "date-pecan-tart-box",
    price: 51,
    category: "boxes",
    branches: [...sharedBranches]
  },
  {
    id: "pecan-basbousa-box",
    catalogId: "pecan-basbousa-box",
    price: 51,
    category: "boxes",
    branches: ["maqsed"]
  },
  {
    id: "talbinah-sachet-box",
    catalogId: "sachet-box",
    price: 68,
    category: "boxes",
    branches: [...sharedBranches]
  },
  {
    id: "al-jabirah-box",
    catalogId: "al-jabirah-box",
    price: 68,
    category: "boxes",
    branches: [...sharedBranches]
  },
  {
    id: "gift-box",
    catalogId: "gift-box",
    price: 42,
    category: "boxes",
    branches: [...sharedBranches]
  },
  {
    id: "talbinah-powder",
    catalogId: "talbinah-powder-sachet",
    price: 25,
    category: "ready",
    branches: [...sharedBranches]
  },
  {
    id: "saweeg-powder",
    catalogId: "saweeg-powder-sachet",
    price: 25,
    category: "ready",
    branches: [...sharedBranches]
  },
  {
    id: "talbinah-sachets",
    catalogId: "talbinah-sachets",
    price: 6,
    category: "ready",
    branches: [...sharedBranches]
  },
  {
    id: "mixed-caramelized-nuts-sachet",
    catalogId: "mixed-nuts-sachet",
    price: 12,
    category: "ready",
    branches: [...sharedBranches]
  }
];

export const products: Product[] = records.map(record => ({ ...record, ...sharedItemFields(record.id) }));
