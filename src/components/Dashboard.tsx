import React, { useEffect, useState } from "react";
import { Sparkles, MapPin } from "lucide-react";
import { ClothingItem, OutfitRecommendation, Preferences, Tab } from "../types";
import { getClothes, getPreferences, getOutfits } from "../lib/storage";
import { fetchLocalWeather, WeatherInfo } from "../lib/weather";
import { cn } from "../lib/utils";

export function Dashboard({ onNavigate }: { onNavigate: (t: Tab) => void }) {
  const [prefs, setPrefs] = useState<Preferences | null>(null);
  const [clothes, setClothes] = useState<ClothingItem[]>([]);
  const [outfits, setOutfits] = useState<OutfitRecommendation[]>([]);
  const [weather, setWeather] = useState<WeatherInfo | null>(null);
  const [weatherLoaded, setWeatherLoaded] = useState(false);

  useEffect(() => {
    async function load() {
      setPrefs(await getPreferences());
      setClothes(await getClothes());
      const allOutfits = await getOutfits();
      setOutfits(allOutfits.filter(o => o.isSelected).sort((a,b) => b.createdAt - a.createdAt)); 
      
      const w = await fetchLocalWeather();
      setWeather(w);
      setWeatherLoaded(true);
    }
    load();
  }, []);

  const todayOutfit = outfits.length > 0 ? outfits[0] : null;
  const recentOutfits = outfits.slice(1, 4); // Next 3 recent
  
  const now = Date.now();
  const lockedClothes = clothes.filter(c => c.lockedUntil && c.lockedUntil > now).length;

  return (
    <div className="p-6 pb-32 flex flex-col gap-6 min-h-full">
      {/* Header */}
      <header className="flex justify-between items-center mb-2 mt-4">
        <div>
          <h1 className="text-[32px] font-bold tracking-tight text-ink leading-tight m-0">
            {(() => {
              const hour = new Date().getHours();
              if (hour < 12) return "Good Morning";
              if (hour < 18) return "Good Afternoon";
              return "Good Evening";
            })()}, {prefs?.name?.split(" ")[0] || "User"}
          </h1>
          <p className="text-muted mt-1 text-sm font-medium">
            Your AI Stylist is ready.
          </p>
        </div>
        <div className="text-right">
          <div className="inline-block px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-success/10 text-success">
            Stable
          </div>
          <p className="text-xs text-muted mt-1 font-medium">
            {clothes.length} items available
          </p>
        </div>
      </header>
      
      {/* Weather Widget */}
      <div className="bg-ink text-white rounded-[24px] p-5 flex items-center justify-between shadow-[0_10px_30px_rgba(17,24,39,0.2)]">
        <div>
          <div className="text-[12px] opacity-80 uppercase tracking-widest font-semibold flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {weather ? weather.city : (prefs?.location || "Local")}
          </div>
          {weatherLoaded ? (
            weather ? (
               <div className="text-[32px] font-bold">{Math.round(weather.temperature)}°C</div>
            ) : (
               <div className="text-[16px] font-bold tracking-tight opacity-50 mt-2">Unavailable</div>
            )
          ) : (
             <div className="text-[20px] font-bold tracking-tight opacity-50 mt-1">Fetching...</div>
          )}
        </div>
        <div className="text-right">
          <div className="text-[28px]">{
            weather?.condition === 'Rainy' ? '🌧️' : 
            weather?.condition === 'Cold' ? '❄️' : 
            weather?.condition === 'Cool' ? '🌤️' : 
            weather?.condition === 'Warm' ? '☀️' : 
            weather?.condition === 'Hot' ? '🔥' : '⛅'
          }</div>
          <div className="text-[13px] font-medium opacity-90 mt-1">{weather?.condition || "Unknown"}</div>
        </div>
      </div>

      {/* Hero Card: Today's Outfit */}
      <section>
        {todayOutfit ? (
          <div className="bg-card rounded-[32px] p-6 shadow-[0_4px_24px_rgba(0,0,0,0.03)] border border-gray-200 flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div>
                <div className="inline-block px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-accent/10 text-accent mb-3">
                  Today's Choice
                </div>
                <h2 className="text-2xl font-semibold text-ink m-0 leading-tight">
                  {todayOutfit.occasion || "Outfit"}
                </h2>
                <p className="text-sm text-muted mt-2 max-w-[280px]">
                  {todayOutfit.reasoning}
                </p>
              </div>
            </div>
            
            <div className="grid grid-cols-4 gap-3 mt-6">
              {todayOutfit.itemIds.slice(0, 4).map(id => {
                  const item = clothes.find(c => c.id === id);
                  if (!item) return null;
                  return (
                    <div key={id} className="bg-gray-100 rounded-[20px] aspect-[3/4] flex flex-col items-center justify-center p-2 text-center">
                      <div className="w-full aspect-square bg-gray-200 rounded-xl mb-2 overflow-hidden flex-shrink-0">
                        <img src={item.imageBase64} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <span className="text-[10px] font-semibold text-ink uppercase tracking-wider leading-tight truncate w-full break-normal">{item.name}</span>
                    </div>
                  );
                })}
            </div>
            
            <div className="bg-gray-50 p-4 rounded-2xl mt-6 border border-gray-300 border-dashed text-[13px] text-muted flex justify-between items-center">
              <div><strong>Stylist Tip:</strong> You chose this for {todayOutfit.weather || "a nice"} day.</div>
            </div>
          </div>
        ) : (
          <div className="bg-card rounded-[32px] p-8 flex flex-col items-center justify-center text-center gap-3 border border-gray-200 shadow-[0_4px_24px_rgba(0,0,0,0.03)] border-dashed min-h-[250px]">
             <Sparkles className="w-8 h-8 text-accent opacity-50" />
            <h3 className="font-semibold text-ink text-lg">No Outfits Selected</h3>
             <p className="text-sm text-muted max-w-[200px]">Use the Planner to generate and select your first outfit.</p>
          </div>
        )}
      </section>
      
      {/* Recent Outfits Carousel */}
      {recentOutfits.length > 0 && (
         <section>
           <div className="flex justify-between items-end mb-4 px-1">
             <h3 className="text-[14px] font-bold text-ink uppercase tracking-widest">Recent Outfits</h3>
             {outfits.length > 4 && (
                <button onClick={() => onNavigate('history')} className="text-[11px] font-bold text-accent uppercase tracking-wider">View All</button>
             )}
           </div>
           <div className="flex overflow-x-auto gap-4 pb-4 no-scrollbar snap-x">
              {recentOutfits.map(outfit => (
                 <div key={outfit.id} className="snap-start shrink-0 w-[240px] bg-card border border-gray-200 rounded-[24px] p-4 flex flex-col justify-between shadow-sm">
                    <div>
                      <div className="text-[10px] font-bold text-muted uppercase tracking-wider mb-1">{new Date(outfit.createdAt).toLocaleDateString()}</div>
                      <h4 className="text-base font-bold text-ink leading-tight truncate mb-2">{outfit.occasion}</h4>
                    </div>
                    <div className="flex -space-x-2 mt-2">
                       {outfit.itemIds.slice(0,3).map(id => {
                          const item = clothes.find(c => c.id === id);
                          if (!item) return null;
                          return <div key={id} className="w-10 h-10 rounded-full border-2 border-white bg-gray-100 overflow-hidden shrink-0"><img src={item.imageBase64} className="w-full h-full object-cover"/></div>
                       })}
                       {outfit.itemIds.length > 3 && (
                          <div className="w-10 h-10 rounded-full border-2 border-white bg-gray-50 flex items-center justify-center text-[10px] font-bold text-muted shrink-0">+{outfit.itemIds.length - 3}</div>
                       )}
                    </div>
                 </div>
              ))}
           </div>
         </section>
      )}

      {/* Wardrobe Summary Mini Analytics */}
      <section className="flex flex-col gap-6">
        <div className="grid grid-cols-2 gap-3">
          <div onClick={() => onNavigate('wardrobe')} className="bg-card border border-gray-200 rounded-[20px] p-5 flex flex-col gap-2 cursor-pointer transition-all hover:border-ink hover:bg-ink hover:text-white group">
            <strong className="text-ink transition-colors group-hover:text-white">+ Add</strong>
            <span className="text-[11px] text-muted group-hover:text-gray-300 font-medium">Scan new clothing</span>
          </div>
          <div onClick={() => onNavigate('planner')} className="bg-card border border-gray-200 rounded-[20px] p-5 flex flex-col gap-2 cursor-pointer transition-all hover:border-ink hover:bg-ink hover:text-white group">
            <strong className="text-ink transition-colors group-hover:text-white">🎯 Plan</strong>
            <span className="text-[11px] text-muted group-hover:text-gray-300 font-medium">Outfit planner</span>
          </div>
        </div>

        <div className="bg-card rounded-[24px] p-5 border border-gray-200 shadow-[0_4px_24px_rgba(0,0,0,0.03)] mb-4">
          <h3 className="text-[14px] font-semibold text-ink m-0 mb-4 uppercase tracking-widest">Wardrobe Health</h3>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-[14px] bg-yellow-100 flex items-center justify-center text-[22px]">👔</div>
            <div>
              <div className="text-[14px] font-semibold text-ink leading-tight">Total Wardrobe</div>
              <div className="text-[12px] text-muted mt-0.5">{clothes.length} Pieces recorded</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-[14px] bg-red-100 flex items-center justify-center text-[22px]">🧊</div>
            <div>
              <div className="text-[14px] font-semibold text-ink leading-tight">Cooling Down</div>
              <div className="text-[12px] text-muted mt-0.5">{lockedClothes} Items locked for 48h</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
