import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  CURRENCY_META_MAP,
  SUPPORTED_CURRENCIES,
  convertFromINR,
  fetchCurrencyRates,
  formatConvertedPrice,
  readCachedCurrencyRates,
} from "../api/currencyService";

const GLOBAL_CURRENCY_STORAGE_KEY = "ilumaa_global_currency";

const CurrencyContext = createContext(null);

export function CurrencyProvider({ children }) {
  const [currency, setCurrencyState] = useState(() => {
    try {
      const saved = localStorage.getItem(GLOBAL_CURRENCY_STORAGE_KEY);
      if (saved && CURRENCY_META_MAP[saved]) return saved;
    } catch {
      // Ignore storage access errors
    }
    return "INR";
  });

  const cached = readCachedCurrencyRates();
  const [rates, setRates] = useState(() => cached?.rates || { INR: 1 });
  const [rateDate, setRateDate] = useState(() => cached?.date || null);
  const [ratesLoading, setRatesLoading] = useState(!cached);
  const [ratesError, setRatesError] = useState("");

  const refreshRates = useCallback(async (forceRefresh = false) => {
    try {
      setRatesLoading(true);
      setRatesError("");
      const result = await fetchCurrencyRates({ forceRefresh });
      setRates(result.rates);
      setRateDate(result.date || null);
    } catch (err) {
      setRatesError(err?.message || "Unable to load live exchange rates.");
    } finally {
      setRatesLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshRates(false);
  }, [refreshRates]);

  const setCurrency = useCallback((nextCurrency) => {
    const normalized = String(nextCurrency || "INR").toUpperCase();
    if (!CURRENCY_META_MAP[normalized]) return;
    setCurrencyState(normalized);
    try {
      localStorage.setItem(GLOBAL_CURRENCY_STORAGE_KEY, normalized);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const convertPrice = useCallback(
    (amountInINR, overrideCurrency) => {
      const target = overrideCurrency || currency;
      return convertFromINR(amountInINR, target, rates);
    },
    [currency, rates],
  );

  const formatPrice = useCallback(
    (amountInINR, overrideCurrency) => {
      const target = overrideCurrency || currency;
      return formatConvertedPrice(amountInINR, target, rates);
    },
    [currency, rates],
  );

  const getRate = useCallback(
    (overrideCurrency) => {
      const target = String(overrideCurrency || currency || "INR").toUpperCase();
      if (target === "INR") return 1;
      return Number(rates?.[target]) || null;
    },
    [currency, rates],
  );

  const value = useMemo(
    () => ({
      currency,
      currencyMeta: CURRENCY_META_MAP[currency] || CURRENCY_META_MAP.INR,
      supportedCurrencies: SUPPORTED_CURRENCIES,
      rates,
      rateDate,
      ratesLoading,
      ratesError,
      setCurrency,
      refreshRates,
      convertPrice,
      formatPrice,
      getRate,
    }),
    [
      currency,
      rates,
      rateDate,
      ratesLoading,
      ratesError,
      setCurrency,
      refreshRates,
      convertPrice,
      formatPrice,
      getRate,
    ],
  );

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    return {
      currency: "INR",
      currencyMeta: CURRENCY_META_MAP.INR,
      supportedCurrencies: SUPPORTED_CURRENCIES,
      rates: { INR: 1 },
      rateDate: null,
      ratesLoading: false,
      ratesError: "",
      setCurrency: () => {},
      refreshRates: async () => {},
      convertPrice: (val) => Number(val) || 0,
      formatPrice: (val) => formatConvertedPrice(val, "INR", { INR: 1 }),
      getRate: () => 1,
    };
  }
  return ctx;
}
