import { MOBILE_MAX_WIDTH_PX } from './constants.js';

// --- DOM ---
export const $ = (selector, root = document) => root.querySelector(selector);

// --- Telefon / komputer ---
export const mobileQuery = window.matchMedia(`(max-width: ${MOBILE_MAX_WIDTH_PX}px)`);
export const isMobile = () => mobileQuery.matches;

// --- Tekst ---
export const truncate = (text, max) =>
  text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;

export const escapeHtml = (text) =>
  text.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

// --- Daty ---
export const pad = (n) => String(n).padStart(2, '0');
export const toDateKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const toMonthKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
export const fromDateKey = (key) => new Date(`${key}T00:00:00`);

export function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

// Ten sam dzień miesiąca N miesięcy później; jeśli go nie ma (np. 31 listopada),
// bierzemy ostatni dzień tamtego miesiąca.
export function addMonths(date, months) {
  const lastDay = new Date(date.getFullYear(), date.getMonth() + months + 1, 0).getDate();
  return new Date(date.getFullYear(), date.getMonth() + months, Math.min(date.getDate(), lastDay));
}
