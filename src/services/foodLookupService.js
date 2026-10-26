import { cleanText, isValidBarcode } from '../utils/validators';

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 && n <= 2000 ? Math.round(n * 10) / 10 : 0;
};

// Datos externos = no confiables: se validan, se limpian y se acotan.
export async function fetchProductByBarcode(code) {
  if (!isValidBarcode(code)) return null;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,nutriments`;
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) return null;
    const json = await res.json();
    if (json?.status !== 1 || !json.product) return null;
    const n = json.product.nutriments || {};
    return {
      id: `off-${code}`,
      name: cleanText(json.product.product_name, 80) || `Producto ${code}`,
      kcal: num(n['energy-kcal_100g']),
      protein: num(n.proteins_100g),
      carbs: num(n.carbohydrates_100g),
      fat: num(n.fat_100g),
    };
  } catch (e) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
