import { notFound } from "next/navigation";

/**
 * Localized Catch-All Handler
 * 
 * This route intercepts any invalid path entered within a locale
 * (e.g., /en/nonsense) and explicitly triggers the localized
 * 'app/[locale]/not-found.js' component.
 */
export default function CatchAll() {
  notFound();
}
