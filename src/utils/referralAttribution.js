import baseApi from "../api/baseApi";

const STORAGE_KEY = "ilumaa_product_referral_v1";
const TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function saveReferralAttribution(referralCode, productId = null) {
  const clean = String(referralCode || "").trim().toUpperCase();
  if (!clean) return;
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        referralCode: clean,
        productId: productId ? String(productId) : null,
        capturedAt: Date.now(),
      }),
    );
  } catch {
    // ignore storage errors
  }
}

export function getReferralAttribution() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.referralCode) return null;
    if (parsed.capturedAt && Date.now() - parsed.capturedAt > TTL_MS) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function trackProductRecommendationClick(productId, referralCode) {
  const clean = String(referralCode || "").trim().toUpperCase();
  if (!clean || !productId) return;
  const sessionKey = `ilumaa_rec_click_${productId}_${clean}`;
  try {
    if (sessionStorage.getItem(sessionKey)) return;
    sessionStorage.setItem(sessionKey, "1");
  } catch {
    // ignore sessionStorage errors
  }
  try {
    await baseApi.post("/distributors/recommendations/click", {
      productId,
      referralCode: clean,
    });
  } catch {
    // non-blocking tracking call
  }
}
