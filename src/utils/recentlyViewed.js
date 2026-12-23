const STORAGE_KEY = "ilumaa_recently_viewed";
const MAX_ITEMS = 18;
const EVENT_NAME = "ilumaa:recently_viewed_changed";

/**
 * Normalize and read recently viewed items (products, services, businesses) from localStorage.
 */
export function getRecentlyViewed(type = "all") {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    const valid = parsed.filter(
      (item) => item && item.id && item.type && item.title,
    );
    if (!type || type === "all") return valid;
    return valid.filter((item) => item.type === type);
  } catch {
    return [];
  }
}

/**
 * Record a newly viewed Product, Service, or Business (deduplicated, newest first).
 */
export function recordRecentlyViewed(entry) {
  if (!entry || !entry.id || !entry.type || !entry.title) return;
  try {
    const existing = getRecentlyViewed("all");
    const cleanId = String(entry.id);
    const cleanType = String(entry.type);

    const nextItem = {
      id: cleanId,
      type: cleanType, // "product" | "service" | "business"
      title: String(entry.title).trim(),
      subtitle: entry.subtitle ? String(entry.subtitle).trim() : "",
      category: entry.category ? String(entry.category).trim() : "",
      image: entry.image || "",
      price: typeof entry.price === "number" ? entry.price : Number(entry.price || 0),
      originalPrice:
        typeof entry.originalPrice === "number"
          ? entry.originalPrice
          : Number(entry.originalPrice || 0),
      rating: typeof entry.rating === "number" ? entry.rating : Number(entry.rating || 0),
      location: entry.location ? String(entry.location).trim() : "",
      url: entry.url || "/",
      viewedAt: Date.now(),
    };

    const deduped = existing.filter(
      (it) => !(String(it.id) === cleanId && String(it.type) === cleanType),
    );
    const updated = [nextItem, ...deduped].slice(0, MAX_ITEMS);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: updated }));
  } catch {
    // ignore storage quota errors
  }
}

export function removeRecentlyViewed(type, id) {
  try {
    const existing = getRecentlyViewed("all");
    const updated = existing.filter(
      (it) => !(String(it.id) === String(id) && String(it.type) === String(type)),
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: updated }));
    return updated;
  } catch {
    return [];
  }
}

export function clearRecentlyViewed() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: [] }));
  } catch {
    // ignore
  }
}

export const RECENTLY_VIEWED_EVENT = EVENT_NAME;
