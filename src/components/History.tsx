import React, { useState, useEffect } from "react";
import { History as HistoryIcon, Clock, Trash2, AlertTriangle } from "lucide-react";
import { ClothingItem, OutfitRecommendation } from "../types";
import { getClothes, getOutfits, clearHistory, deleteOutfit } from "../lib/storage";
import { useToast } from "./Toast";

export function History() {
  const [clothes, setClothes] = useState<ClothingItem[]>([]);
  const [outfits, setOutfits] = useState<OutfitRecommendation[]>([]);
  const [isConfirmingClear, setIsConfirmingClear] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setClothes(await getClothes());
    const all = await getOutfits();
    setOutfits(all.filter(o => o.isSelected));
  }

  const handleClearHistory = async () => {
    await clearHistory();
    setOutfits([]);
    setIsConfirmingClear(false);
    toast("History cleared. All items unlocked.");
  };

  return (
    <div className="p-6 min-h-full flex flex-col relative pb-32">
      <header className="mb-6 pt-4 flex justify-between items-start">
        <div>
          <h1 className="text-[32px] font-bold tracking-tight text-ink leading-tight m-0">History</h1>
          <p className="text-sm text-muted mt-1 font-medium">Past outfits you've worn</p>
        </div>
        {outfits.length > 0 && (
          <button 
            onClick={() => setIsConfirmingClear(true)}
            className="w-10 h-10 bg-gray-50 border border-gray-100 rounded-[12px] flex items-center justify-center text-red-500 hover:bg-red-50 transition-colors"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        )}
      </header>
      
      {isConfirmingClear && (
        <div className="mb-6 bg-red-50 p-4 rounded-[20px] border border-red-100 animate-in fade-in zoom-in duration-200">
          <div className="flex items-center gap-3 mb-3 text-red-600">
            <AlertTriangle className="w-5 h-5" />
            <span className="font-bold">Clear all history?</span>
          </div>
          <p className="text-sm text-red-500 mb-4 font-medium">This will remove all past outfits and unlock all your clothing items immediately.</p>
          <div className="flex gap-2">
            <button onClick={() => setIsConfirmingClear(false)} className="flex-1 py-2.5 rounded-[12px] font-semibold text-gray-500 bg-white border border-gray-200">Cancel</button>
            <button onClick={handleClearHistory} className="flex-1 py-2.5 rounded-[12px] font-semibold text-white bg-red-500 hover:bg-red-600 shadow-sm">Yes, Clear</button>
          </div>
        </div>
      )}

      {outfits.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center opacity-60">
          <HistoryIcon className="w-12 h-12 mb-4 text-ink" />
          <p className="text-lg font-bold text-ink">No history yet</p>
          <p className="text-sm text-muted max-w-[200px] mt-1">Generate and select outfits to build your wardrobe history.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4 overflow-y-auto no-scrollbar">
          {outfits.map(outfit => (
            <div key={outfit.id} className="bg-card border border-gray-200 rounded-[24px] p-5 shadow-[0_4px_24px_rgba(0,0,0,0.03)]">
              <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-3">
                 <div>
                   <h3 className="font-bold text-ink">{outfit.occasion || "Custom Outfit"}</h3>
                   <div className="flex items-center gap-2 mt-1 text-[11px] text-muted font-medium uppercase tracking-widest">
                     <Clock className="w-3 h-3"/> 
                     {new Date(outfit.createdAt).toLocaleDateString()}
                   </div>
                 </div>
                 <div className="flex items-center gap-2">
                   {outfit.weather && (
                     <div className="bg-gray-100 px-3 py-1 rounded-full text-xs font-semibold text-ink">
                       {outfit.weather}
                     </div>
                   )}
                   <button 
                     onClick={async () => {
                       await deleteOutfit(outfit.id);
                       toast("Outfit deleted");
                       load();
                     }} 
                     className="text-gray-400 hover:text-red-500 transition-colors p-1"
                   >
                     <Trash2 className="w-4 h-4" />
                   </button>
                 </div>
              </div>
              
              <div className="grid grid-cols-4 gap-2">
                {outfit.itemIds.slice(0,4).map(id => {
                  const item = clothes.find(c => c.id === id);
                  if (!item) return null;
                  return (
                    <div key={id} className="bg-gray-50 rounded-[12px] p-1 h-20">
                      <img src={item.imageBase64} className="w-full h-full object-cover rounded-lg" />
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
