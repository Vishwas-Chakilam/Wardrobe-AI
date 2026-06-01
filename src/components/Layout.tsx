import React from "react";
import { Home, Grid, Sparkles, User, History } from "lucide-react";
import { Tab } from "../types";
import { cn } from "../lib/utils";

interface LayoutProps {
  children: React.ReactNode;
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

export function Layout({ children, activeTab, onTabChange }: LayoutProps) {
  const tabs: { id: Tab; icon: React.ReactNode; label: string }[] = [
    { id: "dashboard", icon: <Home className="w-5 h-5" />, label: "Home" },
    { id: "wardrobe", icon: <Grid className="w-5 h-5" />, label: "Wardrobe" },
    { id: "planner", icon: <Sparkles className="w-5 h-5" />, label: "Plan" },
    { id: "history", icon: <History className="w-5 h-5" />, label: "History" },
    { id: "profile", icon: <User className="w-5 h-5" />, label: "Profile" },
  ];

  return (
    <div className="flex flex-col h-screen w-full max-w-md mx-auto bg-background-light shadow-2xl overflow-hidden relative">
      {/* Content Area */}
      <main className="flex-1 overflow-y-auto no-scrollbar relative">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="absolute mb-4 bottom-4 left-4 right-4 bg-white/90 backdrop-blur-xl px-2 py-2 rounded-[24px] border border-black/5 shadow-[0_10px_25px_rgba(0,0,0,0.05)] z-50">
        <ul className="flex items-center justify-between">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <li key={tab.id} className="flex-1 flex justify-center">
                <button
                  onClick={() => onTabChange(tab.id)}
                  className={cn(
                    "flex flex-col items-center justify-center p-2 rounded-[16px] transition-all duration-300 w-full tap-highlight-transparent",
                    isActive ? "bg-ink text-white" : "text-muted hover:bg-black/5"
                  )}
                  style={{ WebkitTapHighlightColor: 'transparent' }}
                >
                  <div className="flex items-center justify-center">
                    {tab.icon}
                  </div>
                  {isActive && (
                    <span className="text-[10px] font-medium mt-1 transition-opacity">
                      {tab.label}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
