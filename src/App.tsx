/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Layout } from "./components/Layout";
import { Onboarding } from "./components/Onboarding";
import { Dashboard } from "./components/Dashboard";
import { WardrobeManager } from "./components/WardrobeManager";
import { OutfitPlanner } from "./components/OutfitPlanner";
import { History } from "./components/History";
import { ProfileSettings } from "./components/ProfileSettings";
import { LockScreen } from "./components/LockScreen";
import { Tab, Preferences } from "./types";
import { hasOnboarded, getPreferences } from "./lib/storage";
import { Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ToastProvider } from "./components/Toast";

export default function App() {
  const [isOnboarded, setIsOnboarded] = useState<boolean | null>(null);
  const [isUnlocked, setIsUnlocked] = useState<boolean>(true);
  const [prefs, setPrefs] = useState<Preferences | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");

  useEffect(() => {
    async function load() {
      const onboarded = await hasOnboarded();
      setIsOnboarded(onboarded);
      if (onboarded) {
        const storedPrefs = await getPreferences();
        setPrefs(storedPrefs);
        if (storedPrefs?.passcode) {
          setIsUnlocked(false);
        }
      }
    }
    load();
  }, []);

  if (isOnboarded === null) {
    return (
      <div className="h-screen w-full flex bg-[var(--color-bg)] items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-ink" />
      </div>
    );
  }

  return (
    <ToastProvider>
      {!isOnboarded ? (
        <Onboarding onComplete={() => {
          setIsOnboarded(true);
          getPreferences().then(p => {
             setPrefs(p);
             if (p?.passcode) setIsUnlocked(false);
             else setIsUnlocked(true);
          });
        }} />
      ) : !isUnlocked && prefs ? (
        <LockScreen prefs={prefs} onUnlock={() => setIsUnlocked(true)} />
      ) : (
        <Layout activeTab={activeTab} onTabChange={setActiveTab}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="min-h-full"
            >
              {activeTab === "dashboard" && <Dashboard onNavigate={setActiveTab} />}
              {activeTab === "wardrobe" && <WardrobeManager />}
              {activeTab === "planner" && <OutfitPlanner />}
              {activeTab === "history" && <History />}
              {activeTab === "profile" && <ProfileSettings onReset={() => {
                setIsOnboarded(false);
                setActiveTab("dashboard");
              }} />}
            </motion.div>
          </AnimatePresence>
        </Layout>
      )}
    </ToastProvider>
  );
}
