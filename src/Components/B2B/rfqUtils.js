/**
 * B2B Bulk Purchase & RFQ Utilities
 */

/**
 * Generate volume discount tiers based on base price and minimum order quantity.
 * Produces clean, professional brackets like 20-50, 51-100, 101-250, 251+ pcs.
 */
export const calculateVolumeTiers = (basePrice = 0, initialMoq = 20) => {
  const price = Math.max(0, Number(basePrice) || 0);
  const moq = Math.max(1, Number(initialMoq) || 20);

  // Generate clean, rounded tier brackets starting from MOQ
  let t1Min = moq;
  let t1Max, t2Min, t2Max, t3Min, t3Max, t4Min;

  if (moq <= 10) {
    t1Max = 25;
    t2Min = 26;
    t2Max = 50;
    t3Min = 51;
    t3Max = 100;
    t4Min = 101;
  } else if (moq <= 25) {
    t1Max = 50;
    t2Min = 51;
    t2Max = 100;
    t3Min = 101;
    t3Max = 250;
    t4Min = 251;
  } else if (moq <= 50) {
    t1Max = 100;
    t2Min = 101;
    t2Max = 250;
    t3Min = 251;
    t3Max = 500;
    t4Min = 501;
  } else {
    t1Max = Math.round(moq * 2);
    t2Min = t1Max + 1;
    t2Max = Math.round(moq * 4);
    t3Min = t2Max + 1;
    t3Max = Math.round(moq * 8);
    t4Min = t3Max + 1;
  }

  const rawTiers = [
    {
      id: "tier-1",
      minQty: t1Min,
      maxQty: t1Max,
      label: `${t1Min} - ${t1Max} pcs`,
      badge: "Starter Bulk",
      discountPercent: 10,
      isPopular: false,
    },
    {
      id: "tier-2",
      minQty: t2Min,
      maxQty: t2Max,
      label: `${t2Min} - ${t2Max} pcs`,
      badge: "Most Popular",
      discountPercent: 18,
      isPopular: true,
    },
    {
      id: "tier-3",
      minQty: t3Min,
      maxQty: t3Max,
      label: `${t3Min} - ${t3Max} pcs`,
      badge: "Wholesale Value",
      discountPercent: 25,
      isPopular: false,
    },
    {
      id: "tier-4",
      minQty: t4Min,
      maxQty: null,
      label: `${t4Min}+ pcs`,
      badge: "Enterprise Mega",
      discountPercent: 32,
      isPopular: false,
    },
  ];

  return rawTiers.map((tier) => {
    const discountedPrice = Math.round(price * (1 - tier.discountPercent / 100));
    const savings = Math.max(0, price - discountedPrice);
    return {
      ...tier,
      basePrice: price,
      unitPrice: discountedPrice,
      savingsPerUnit: savings,
    };
  });
};

/**
 * Real-time background calculation for any user-entered quantity
 */
export const calculatePriceForQuantity = (qtyInput, basePrice = 0, initialMoq = 20, tiers = []) => {
  const price = Math.max(0, Number(basePrice) || 0);
  const moq = Math.max(1, Number(initialMoq) || 20);
  const qty = parseInt(qtyInput, 10);

  if (isNaN(qty) || qty <= 0) {
    const tier1 = tiers[0] || null;
    const defaultUnitPrice = tier1 ? tier1.unitPrice : price;
    return {
      quantity: 0,
      isValidQty: false,
      isBelowMoq: true,
      unitPrice: defaultUnitPrice,
      basePrice: price,
      totalPrice: 0,
      totalSavings: 0,
      discountPercent: tier1 ? tier1.discountPercent : 0,
      matchingTier: tier1,
      missingForMoq: moq,
    };
  }

  const isBelowMoq = qty < moq;

  // Find matching tier based on brackets
  let matchingTier = null;
  if (Array.isArray(tiers) && tiers.length > 0) {
    for (let i = tiers.length - 1; i >= 0; i--) {
      const t = tiers[i];
      if (t.maxQty === null && qty >= t.minQty) {
        matchingTier = t;
        break;
      }
      if (qty >= t.minQty && (t.maxQty === null || qty <= t.maxQty)) {
        matchingTier = t;
        break;
      }
    }
    if (!matchingTier) {
      matchingTier = tiers[0];
    }
  }

  // If below MOQ, user doesn't get volume discount unless they reach MOQ
  const discountPercent = isBelowMoq ? 0 : (matchingTier?.discountPercent || 0);
  const unitPrice = isBelowMoq
    ? price
    : (matchingTier ? matchingTier.unitPrice : Math.round(price * (1 - discountPercent / 100)));

  const totalPrice = unitPrice * qty;
  const totalSavings = Math.max(0, (price - unitPrice) * qty);

  return {
    quantity: qty,
    isValidQty: true,
    isBelowMoq,
    unitPrice,
    basePrice: price,
    totalPrice,
    totalSavings,
    discountPercent,
    matchingTier,
    missingForMoq: Math.max(0, moq - qty),
  };
};

export const getMatchingTier = (quantity, tiers) => {
  const qty = Number(quantity) || 0;
  if (!Array.isArray(tiers) || tiers.length === 0) return null;

  for (let i = tiers.length - 1; i >= 0; i--) {
    const t = tiers[i];
    if (t.maxQty === null && qty >= t.minQty) {
      return t;
    }
    if (qty >= t.minQty && qty <= t.maxQty) {
      return t;
    }
  }

  return tiers[0];
};

export const generateRfqId = () => {
  const year = new Date().getFullYear();
  const randomNum = Math.floor(10000 + Math.random() * 90000);
  return `RFQ-${year}-ILU-${randomNum}`;
};

export const saveRfqToHistory = (rfqData) => {
  try {
    const existingRaw = localStorage.getItem("ilumaa_rfq_history");
    const list = existingRaw ? JSON.parse(existingRaw) : [];
    const updated = [rfqData, ...list];
    localStorage.setItem("ilumaa_rfq_history", JSON.stringify(updated.slice(0, 30)));
    return true;
  } catch (err) {
    console.error("Failed to save RFQ to local history:", err);
    return false;
  }
};

export const getRfqHistory = () => {
  try {
    const existingRaw = localStorage.getItem("ilumaa_rfq_history");
    return existingRaw ? JSON.parse(existingRaw) : [];
  } catch (_) {
    return [];
  }
};
