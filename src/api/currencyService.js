const DEFAULT_CURRENCY_API_URL =
  "https://api.frankfurter.dev/v1/latest?base=INR&symbols=USD,EUR,GBP,AED,AUD,CAD,JPY,SGD,CNY";

const RATES_CACHE_KEY = "ilumaa_currency_rates_cache_v1";
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

export const SUPPORTED_CURRENCIES = [
  { code: "INR", symbol: "₹", name: "Indian Rupee", locale: "en-IN", decimals: 2 },
  { code: "USD", symbol: "$", name: "US Dollar", locale: "en-US", decimals: 2 },
  { code: "EUR", symbol: "€", name: "Euro", locale: "de-DE", decimals: 2 },
  { code: "GBP", symbol: "£", name: "British Pound", locale: "en-GB", decimals: 2 },
  { code: "AED", symbol: "د.إ", name: "UAE Dirham", locale: "en-AE", decimals: 2 },
  { code: "JPY", symbol: "¥", name: "Japanese Yen", locale: "ja-JP", decimals: 0 },
  { code: "CNY", symbol: "¥", name: "Chinese Yuan", locale: "zh-CN", decimals: 2 },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar", locale: "en-CA", decimals: 2 },
  { code: "AUD", symbol: "A$", name: "Australian Dollar", locale: "en-AU", decimals: 2 },
  { code: "SGD", symbol: "S$", name: "Singapore Dollar", locale: "en-SG", decimals: 2 },
];

export const CURRENCY_META_MAP = SUPPORTED_CURRENCIES.reduce((acc, item) => {
  acc[item.code] = item;
  return acc;
}, {});

const getCurrencyApiUrl = () => {
  const envUrl = import.meta.env.VITE_CURRENCY_API_URL;
  return typeof envUrl === "string" && envUrl.trim().length > 0
    ? envUrl.trim()
    : DEFAULT_CURRENCY_API_URL;
};

/**
 * Normalizes API rates from VITE_CURRENCY_API_URL (base INR).
 * Frankfurter ECB feeds omit AED because AED is pegged to USD at 3.6725;
 * when USD is present from the live API and AED is omitted, derive AED from live USD.
 */
const normalizeRatesPayload = (payload) => {
  const rawRates = payload?.rates && typeof payload.rates === "object" ? payload.rates : {};
  const normalized = {
    INR: 1,
    ...rawRates,
  };

  if (normalized.AED === undefined && typeof normalized.USD === "number" && normalized.USD > 0) {
    normalized.AED = Number((normalized.USD * 3.6725).toFixed(6));
  }

  return {
    base: payload?.base || "INR",
    date: payload?.date || new Date().toISOString().slice(0, 10),
    rates: normalized,
    fetchedAt: Date.now(),
  };
};

export const readCachedCurrencyRates = () => {
  try {
    const raw = localStorage.getItem(RATES_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.rates?.INR) return null;
    return parsed;
  } catch {
    return null;
  }
};

export const fetchCurrencyRates = async ({ forceRefresh = false } = {}) => {
  if (!forceRefresh) {
    const cached = readCachedCurrencyRates();
    if (cached && Date.now() - (cached.fetchedAt || 0) < CACHE_TTL_MS) {
      return cached;
    }
  }

  const url = getCurrencyApiUrl();
  const response = await fetch(url, {
    method: "GET",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Currency API request failed with status ${response.status}`);
  }

  const payload = await response.json();
  const normalized = normalizeRatesPayload(payload);

  try {
    localStorage.setItem(RATES_CACHE_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage quota errors
  }

  return normalized;
};

/**
 * Converts an INR base price to the target currency using live API rates.
 */
export const convertFromINR = (amountInINR, targetCurrency = "INR", rates = { INR: 1 }) => {
  const numeric = Number(amountInINR);
  if (!Number.isFinite(numeric)) return 0;
  const code = String(targetCurrency || "INR").toUpperCase();
  if (code === "INR") return numeric;

  const rate = Number(rates?.[code]);
  if (!Number.isFinite(rate) || rate <= 0) {
    return numeric;
  }
  return numeric * rate;
};

/**
 * Formats an already-converted numeric amount in the target currency.
 */
export const formatCurrencyAmount = (amount, currencyCode = "INR") => {
  const code = String(currencyCode || "INR").toUpperCase();
  const meta = CURRENCY_META_MAP[code] || CURRENCY_META_MAP.INR;
  const numeric = Number(amount) || 0;
  const maxDigits = meta.decimals ?? 2;

  try {
    const hasFraction = Math.abs(numeric - Math.round(numeric)) > 0.001;
    return new Intl.NumberFormat(meta.locale, {
      style: "currency",
      currency: code,
      minimumFractionDigits: code === "INR" && !hasFraction ? 0 : maxDigits === 0 ? 0 : 2,
      maximumFractionDigits: maxDigits,
    }).format(numeric);
  } catch {
    return `${meta.symbol}${numeric.toFixed(maxDigits)}`;
  }
};

/**
 * Converts a base INR amount and formats it in the target currency.
 */
export const formatConvertedPrice = (
  amountInINR,
  targetCurrency = "INR",
  rates = { INR: 1 },
) => {
  const code = String(targetCurrency || "INR").toUpperCase();
  const hasValidRate = code === "INR" || (Number(rates?.[code]) > 0);
  const effectiveCode = hasValidRate ? code : "INR";
  const converted = convertFromINR(amountInINR, effectiveCode, rates);
  return formatCurrencyAmount(converted, effectiveCode);
};
