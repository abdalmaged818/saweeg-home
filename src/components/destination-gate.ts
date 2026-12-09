import { renderIcon } from "./icons.ts";
import type { IconName, Locale } from "../types/site.ts";

/**
 * One destination card (".destination-gate"), shared by the homepage destinations, the homepage
 * social/contact cards and the public menu branch selector, so all of them keep the same
 * radius, border, shadow, icon tile, typography, action and responsive behaviour.
 * The whole card is a single link: no nested links or buttons.
 */
export interface DestinationGate {
  /** Stable identifier, rendered as data-destination; never derived from position. */
  id: string;
  href: string;
  icon: IconName;
  title: string;
  text: string;
  cta: string;
  external?: boolean;
  analyticsEvent?: string;
}

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[char] ?? char);

export const renderDestinationGate = (gate: DestinationGate, locale: Locale): string => {
  const external = gate.external === true;
  const newTab = locale === "ar" ? "يفتح في علامة تبويب جديدة" : "opens in a new tab";
  return `<li><a class="destination-gate" data-destination="${escapeHtml(gate.id)}" href="${escapeHtml(gate.href)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}${gate.analyticsEvent ? ` data-analytics-event="${escapeHtml(gate.analyticsEvent)}"` : ""}>
          <span class="icon-chip">${renderIcon(gate.icon)}</span><span class="destination-gate__copy"><strong>${escapeHtml(gate.title)}</strong><span>${escapeHtml(gate.text)}</span></span>
          <span class="destination-gate__cta">${escapeHtml(gate.cta)}${external ? '<span aria-hidden="true">↗</span>' : ""}</span>
          <span class="destination-gate__arrow" aria-hidden="true">${external ? "↗" : locale === "ar" ? "←" : "→"}</span>${external ? `<span class="visually-hidden">${newTab}</span>` : ""}
        </a></li>`;
};

export const renderDestinationGates = (gates: DestinationGate[], locale: Locale, modifier = ""): string =>
  `<ul class="destination-gates${modifier ? ` destination-gates--${modifier}` : ""}">${gates.map((gate) => renderDestinationGate(gate, locale)).join("")}</ul>`;
