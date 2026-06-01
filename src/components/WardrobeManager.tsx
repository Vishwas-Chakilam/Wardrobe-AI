import React, { useState, useRef, useEffect } from "react";
import { Plus, Loader2, Image as ImageIcon, Camera, Type, X, Trash2, Edit2, Check } from "lucide-react";
import { ClothingItem, Preferences } from "../types";
import { getClothes, addClothingItem, getPreferences, updateClothingItem, deleteClothingItem } from "../lib/storage";
import { useToast } from "./Toast";
import { cn } from "../lib/utils";

const TABS = ["All", "Clothing", "Shoes", "Jewelry", "Watches", "Accessories"];

const MAIN_CATEGORIES = ["Clothing", "Shoes", "Jewelry", "Watches", "Accessories"];

export function WardrobeManager() {
  const [clothes, setClothes] = useState<ClothingItem[]>([]);
  const [prefs, setPrefs] = useState<Preferences | null>(null);
  const [activeTab, setActiveTab] = useState("All");
  
  const [isUploading, setIsUploading] = useState(false);
  const [editingItem, setEditingItem] = useState<{ item: ClothingItem, isNew: boolean } | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setClothes(await getClothes());
    setPrefs(await getPreferences());
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);

    try {
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve) => {
        reader.onloadend = () => resolve(reader.result as string);
      });
      reader.readAsDataURL(file);
      const base64 = await base64Promise;

      const res = await fetch("/api/wardrobe/analyze-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: base64 }),
      });

      const analysis = await res.json();
      if (!res.ok) throw new Error(analysis.error || "Analysis failed");

      const newItem: ClothingItem = {
        id: crypto.randomUUID(),
        name: analysis.name || "Item",
        imageBase64: base64,
        mainCategory: analysis.mainCategory || "Clothing",
        subCategory: analysis.subCategory || "Unknown",
        primaryColor: analysis.primaryColor || "Unknown",
        pattern: analysis.pattern || "Solid",
        createdAt: Date.now()
      };

      setEditingItem({ item: newItem, isNew: true });
    } catch (err) {
      console.error(err);
      const message = err instanceof Error ? err.message : "Failed to analyze item.";
      toast(message, "info");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSaveItem = async () => {
    if (!editingItem) return;
    if (editingItem.isNew) {
      await addClothingItem(editingItem.item);
      toast("Wardrobe Item Added!");
    } else {
      await updateClothingItem(editingItem.item);
      toast("Item Updated!");
    }
    setEditingItem(null);
    await load();
  };

  const handleDeleteItem = async () => {
    if (!editingItem || editingItem.isNew) return;
    await deleteClothingItem(editingItem.item.id);
    setEditingItem(null);
    toast("Item Deleted");
    await load();
  };

  const filteredClothes = activeTab === "All" 
    ? clothes 
    : clothes.filter(c => c.mainCategory === activeTab);

  const now = Date.now();

  return (
    <div className="p-6 min-h-full flex flex-col relative pb-32">
      <header className="mb-4 pt-4">
        <h1 className="text-[32px] font-bold tracking-tight text-ink leading-tight m-0">Wardrobe</h1>
        <p className="text-sm text-muted mt-1 font-medium">Manage your digital closet</p>
      </header>

      {/* Tabs */}
      <div className="flex overflow-x-auto no-scrollbar gap-2 mb-6 pb-2 -mx-6 px-6">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "px-4 py-2 rounded-[16px] text-[13px] font-bold whitespace-nowrap transition-all",
              activeTab === tab ? "bg-ink text-white" : "bg-gray-100 text-muted hover:bg-gray-200"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filteredClothes.length === 0 ? (
        <div className="flex-1 flex items-center justify-center flex-col text-center opacity-60">
          <ImageIcon className="w-12 h-12 mb-4 text-ink" />
          <p className="font-semibold text-lg text-ink">Empty</p>
          <p className="text-sm text-muted mt-1 max-w-[200px]">No items in this category yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 pb-12 overflow-y-auto no-scrollbar">
          {filteredClothes.map((item) => {
            const isLocked = item.lockedUntil && item.lockedUntil > now;
            return (
              <div 
                key={item.id} 
                onClick={() => setEditingItem({ item, isNew: false })}
                className="relative rounded-[24px] bg-card shadow-[0_4px_24px_rgba(0,0,0,0.03)] overflow-hidden border border-gray-100 flex flex-col cursor-pointer hover:border-ink transition-colors"
              >
                <div className="aspect-square bg-gray-50 overflow-hidden relative p-2">
                  <img src={item.imageBase64} className="w-full h-full object-cover rounded-2xl" alt={item.name} />
                  {isLocked && (
                    <div className="absolute inset-2 bg-black/60 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                      <span className="text-[10px] text-white font-bold uppercase tracking-widest px-2 py-1 bg-black/40 rounded-full border border-white/20">Locked 48h</span>
                    </div>
                  )}
                </div>
                <div className="p-4 pt-1">
                  <p className="font-bold text-[13px] text-ink leading-tight truncate">{item.name}</p>
                  <p className="text-[11px] text-muted capitalize mt-1 font-medium">{item.primaryColor} • {item.subCategory}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Loading Overlay */}
      {isUploading && (
        <div className="absolute inset-0 bg-white/80 backdrop-blur-md z-10 flex flex-col items-center justify-center text-center px-6 rounded-t-[32px]">
          <Loader2 className="w-10 h-10 text-ink animate-spin mb-4" />
          <h3 className="text-lg font-bold text-ink">Scanning Item...</h3>
          <p className="text-sm text-muted mt-2 font-medium">AI is analyzing color, category, and style.</p>
        </div>
      )}

      {/* Item Setup Sheet */}
      {editingItem && (
        <div className="fixed inset-0 z-[60] flex flex-col justify-end">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setEditingItem(null)} />
          <div className="bg-white w-full max-w-md mx-auto rounded-t-[32px] overflow-hidden flex flex-col relative animate-in slide-in-from-bottom duration-300 max-h-[90vh]">
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
               <h3 className="text-lg font-bold px-2">{editingItem.isNew ? "New Item" : "Item Details"}</h3>
               <button onClick={() => setEditingItem(null)} className="p-2 bg-gray-50 rounded-full text-muted"><X className="w-5 h-5"/></button>
            </div>
            
            <div className="overflow-y-auto p-6 pb-24 flex flex-col gap-5 no-scrollbar">
               <div className="aspect-square bg-gray-100 rounded-[24px] overflow-hidden">
                 <img src={editingItem.item.imageBase64} className="w-full h-full object-cover" />
               </div>
               
               <div>
                 <label className="text-[11px] font-bold text-muted uppercase tracking-widest mb-2 block">Name</label>
                 <input 
                   type="text" 
                   value={editingItem.item.name || ""}
                   onChange={e => setEditingItem({ ...editingItem, item: { ...editingItem.item, name: e.target.value }})}
                   className="w-full px-4 py-3 rounded-[16px] bg-gray-50 border border-gray-100 text-sm font-medium focus:border-ink outline-none"
                 />
               </div>

               <div className="grid grid-cols-2 gap-4">
                 <div>
                   <label className="text-[11px] font-bold text-muted uppercase tracking-widest mb-2 block">Main Category</label>
                   <select 
                     value={editingItem.item.mainCategory}
                     onChange={e => setEditingItem({ ...editingItem, item: { ...editingItem.item, mainCategory: e.target.value }})}
                     className="w-full px-4 py-3 rounded-[16px] bg-gray-50 border border-gray-100 text-sm font-medium focus:border-ink outline-none appearance-none"
                   >
                     {MAIN_CATEGORIES.map(cat => <option key={cat}>{cat}</option>)}
                   </select>
                 </div>
                 <div>
                   <label className="text-[11px] font-bold text-muted uppercase tracking-widest mb-2 block">Sub Category</label>
                   <input 
                     type="text" 
                     value={editingItem.item.subCategory || ""}
                     onChange={e => setEditingItem({ ...editingItem, item: { ...editingItem.item, subCategory: e.target.value }})}
                     className="w-full px-4 py-3 rounded-[16px] bg-gray-50 border border-gray-100 text-sm font-medium focus:border-ink outline-none"
                   />
                 </div>
               </div>

               <div className="grid grid-cols-2 gap-4">
                 <div>
                   <label className="text-[11px] font-bold text-muted uppercase tracking-widest mb-2 block">Color</label>
                   <input 
                     type="text" 
                     value={editingItem.item.primaryColor || ""}
                     onChange={e => setEditingItem({ ...editingItem, item: { ...editingItem.item, primaryColor: e.target.value }})}
                     className="w-full px-4 py-3 rounded-[16px] bg-gray-50 border border-gray-100 text-sm font-medium focus:border-ink outline-none"
                   />
                 </div>
                 <div>
                   <label className="text-[11px] font-bold text-muted uppercase tracking-widest mb-2 block">Pattern</label>
                   <input 
                     type="text" 
                     value={editingItem.item.pattern || ""}
                     onChange={e => setEditingItem({ ...editingItem, item: { ...editingItem.item, pattern: e.target.value }})}
                     className="w-full px-4 py-3 rounded-[16px] bg-gray-50 border border-gray-100 text-sm font-medium focus:border-ink outline-none"
                   />
                 </div>
               </div>
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-4 bg-white/90 backdrop-blur-md border-t border-gray-100 flex gap-3">
              {!editingItem.isNew && (
                 <button 
                  onClick={handleDeleteItem}
                  className="w-14 h-14 shrink-0 flex items-center justify-center bg-red-50 text-red-500 rounded-[20px] font-bold shadow-sm"
                 >
                   <Trash2 className="w-6 h-6"/>
                 </button>
              )}
              <button 
                onClick={handleSaveItem}
                className="flex-1 h-14 bg-ink text-white rounded-[20px] font-bold text-sm shadow-[0_10px_25px_rgba(0,0,0,0.15)] active:scale-[0.98] transition-transform flex items-center justify-center gap-2"
              >
                <Check className="w-5 h-5"/>
                {editingItem.isNew ? "Save to Wardrobe" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* File Input */}
      <input 
        type="file" 
        accept="image/*" 
        capture="environment" 
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden" 
      />
      
      {/* Floating Action Button */}
      <button 
        onClick={() => fileInputRef.current?.click()}
        disabled={isUploading || !!editingItem}
        className="absolute bottom-32 right-6 w-14 h-14 bg-ink text-white rounded-[20px] shadow-[0_10px_25px_rgba(0,0,0,0.15)] flex items-center justify-center hover:bg-gray-800 transition-all active:scale-95 z-20 focus:outline-none"
      >
        <Camera className="w-6 h-6" />
      </button>
    </div>
  );
}
