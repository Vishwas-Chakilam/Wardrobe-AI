import { get, set } from 'idb-keyval';
import { ClothingItem, Preferences, OutfitRecommendation } from '../types';

const STORE_KEYS = {
  CLOTHES: 'mw_clothes',
  PREFS: 'mw_prefs',
  OUTFITS: 'mw_outfits',
  ONBOARDED: 'mw_onboarded'
};

export async function getClothes(): Promise<ClothingItem[]> {
  const data = await get(STORE_KEYS.CLOTHES);
  return data || [];
}

export async function saveClothes(clothes: ClothingItem[]): Promise<void> {
  await set(STORE_KEYS.CLOTHES, clothes);
}

export async function addClothingItem(item: ClothingItem): Promise<void> {
  const current = await getClothes();
  await saveClothes([item, ...current]);
}

export async function updateClothingItem(updatedItem: ClothingItem): Promise<void> {
  const current = await getClothes();
  const index = current.findIndex(c => c.id === updatedItem.id);
  if (index !== -1) {
    current[index] = updatedItem;
    await saveClothes(current);
  }
}

export async function getPreferences(): Promise<Preferences | null> {
  return await get(STORE_KEYS.PREFS) || null;
}

export async function savePreferences(prefs: Preferences): Promise<void> {
  await set(STORE_KEYS.PREFS, prefs);
  await set(STORE_KEYS.ONBOARDED, true);
}

export async function getOutfits(): Promise<OutfitRecommendation[]> {
  const data = await get(STORE_KEYS.OUTFITS);
  return data || [];
}

export async function saveOutfits(outfits: OutfitRecommendation[]): Promise<void> {
  await set(STORE_KEYS.OUTFITS, outfits);
}

export async function addOutfit(outfit: OutfitRecommendation): Promise<void> {
  const current = await getOutfits();
  await saveOutfits([outfit, ...current]); // prepend
}

export async function updateOutfit(updatedOutfit: OutfitRecommendation): Promise<void> {
  const current = await getOutfits();
  const index = current.findIndex(o => o.id === updatedOutfit.id);
  if (index !== -1) {
    current[index] = updatedOutfit;
    await saveOutfits(current);
  }
}

export async function hasOnboarded(): Promise<boolean> {
  const data = await get(STORE_KEYS.ONBOARDED);
  return !!data;
}

export async function deleteClothingItem(id: string): Promise<void> {
  const current = await getClothes();
  await saveClothes(current.filter(c => c.id !== id));
}

export async function deleteOutfit(id: string): Promise<void> {
  const current = await getOutfits();
  const outfitToDel = current.find(o => o.id === id);
  await saveOutfits(current.filter(o => o.id !== id));
  
  // If we delete an outfit, try to unlock its clothes if no other recent outfit uses them?
  // For simplicity, we just unlock its items right now if they are locked
  if (outfitToDel) {
    const clothes = await getClothes();
    let changed = false;
    const updated = clothes.map(c => {
      if (outfitToDel.itemIds.includes(c.id)) {
        changed = true;
        return { ...c, lockedUntil: undefined };
      }
      return c;
    });
    if (changed) await saveClothes(updated);
  }
}

export async function clearHistory(): Promise<void> {
  await set(STORE_KEYS.OUTFITS, []);
  
  // Unlock all clothes
  const clothes = await getClothes();
  const unlocked = clothes.map(c => ({...c, lockedUntil: undefined}));
  await saveClothes(unlocked);
}

export async function exportData(): Promise<string> {
  const clothes = await getClothes();
  const prefs = await getPreferences();
  const outfits = await getOutfits();
  const onboarded = await hasOnboarded();
  return JSON.stringify({ clothes, prefs, outfits, onboarded });
}

export async function importData(jsonString: string): Promise<void> {
  try {
    const data = JSON.parse(jsonString);
    if (data.clothes) await set(STORE_KEYS.CLOTHES, data.clothes);
    if (data.prefs) await set(STORE_KEYS.PREFS, data.prefs);
    if (data.outfits) await set(STORE_KEYS.OUTFITS, data.outfits);
    if (data.onboarded) await set(STORE_KEYS.ONBOARDED, data.onboarded);
  } catch (e) {
    console.error("Import failed", e);
    throw e;
  }
}
