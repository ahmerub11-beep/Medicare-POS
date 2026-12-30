const PURCHASES_KEY = "medicare-purchases";

export function getPurchases() {
  try {
    const value = JSON.parse(localStorage.getItem(PURCHASES_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function savePurchases(purchases) {
  localStorage.setItem(PURCHASES_KEY, JSON.stringify(purchases));
}

export function createPurchase(purchase) {
  savePurchases([purchase, ...getPurchases()]);
  return purchase;
}

export function getPurchase(id) {
  return getPurchases().find((purchase) => purchase.id === id);
}

export function updatePurchase(id, updates) {
  const purchases = getPurchases();
  const existing = purchases.find((purchase) => purchase.id === id);
  if (!existing) throw new Error("Purchase not found.");

  const updated = { ...existing, ...updates };
  savePurchases(purchases.map((purchase) => purchase.id === id ? updated : purchase));
  return updated;
}

const purchaseService = {
  getPurchases,
  savePurchases,
  createPurchase,
  getPurchase,
  updatePurchase,
};

export default purchaseService;
