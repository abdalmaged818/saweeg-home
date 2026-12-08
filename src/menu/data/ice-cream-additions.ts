export const iceCreamNutsAddition = {
  id: "ice-cream-nuts",
  price: 2,
  productIds: [
    "talbinah-ice-cream",
    "talbinah-ice-cream-cup",
    "talbinah-ice-cream-biscuit",
    "chocolate-ice-cream-cup",
    "chocolate-ice-cream-biscuit",
    "mixed-ice-cream-cup",
    "mixed-ice-cream-biscuit",
    "mango-ice-cream-cup",
    "mango-ice-cream-biscuit",
    "mixed-mango-ice-cream-cup",
    "mixed-mango-ice-cream-biscuit"
  ] as const
};

export const hasIceCreamNutsAddition = (productId: string): boolean =>
  (iceCreamNutsAddition.productIds as readonly string[]).includes(productId);
