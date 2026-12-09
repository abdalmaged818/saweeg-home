import { getIceCreamNutsAddition } from "../i18n/ice-cream-additions.ts";

/**
 * One rendering of the nuts addition for every menu (public, Haram, iPad).
 * Label and price are separate elements with a real space between them; the price is an
 * isolated run in the page direction and the signed amount is an inner left-to-right run,
 * so "+2" never flips to "2+" and amount and currency never wrap apart.
 */
export const createAdditionLine = (
  productId: string,
  locale: string,
  direction: "rtl" | "ltr",
  priceLabel?: (price: number) => string
): HTMLElement | undefined => {
  const addition = getIceCreamNutsAddition(productId, locale, priceLabel);
  if (!addition) return undefined;
  const line = document.createElement("p");
  line.className = "menu-addition";
  const label = document.createElement("span");
  label.className = "menu-addition__label";
  label.textContent = addition.label;
  const price = document.createElement("bdi");
  price.className = "menu-addition__price";
  price.dir = direction;
  const amount = document.createElement("bdi");
  amount.className = "menu-addition__amount";
  amount.dir = "ltr";
  amount.textContent = addition.amount;
  price.append(addition.before, amount, addition.after);
  line.append(label, " ", price);
  return line;
};
