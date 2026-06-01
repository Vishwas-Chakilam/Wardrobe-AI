import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, ImagePlus, User as UserIcon, Sparkles } from "lucide-react";
import { Preferences, Gender } from "../types";
import { savePreferences } from "../lib/storage";

export function Onboarding({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<Partial<Preferences>>({
    gender: "Male" as Gender,
    name: "",
    location: "",
    bio: "",
    passcode: "",
    notificationsEnabled: true
  });

  const handleComplete = async () => {
    const finalPrefs: Preferences = {
      gender: formData.gender as Gender,
      name: formData.name || "User",
      location: formData.location || "Earth",
      bio: formData.bio || "",
      passcode: formData.passcode || "",
      notificationsEnabled: true,
    };
    await savePreferences(finalPrefs);
    onComplete();
  };

  const nextStep = () => {
    if (step < 3) setStep(step + 1);
    else handleComplete();
  };

  return (
    <div className="h-screen w-full max-w-md mx-auto bg-card flex flex-col pt-12 pb-6 px-6">
      <div className="flex justify-between items-center mb-8">
        <div className="flex gap-2">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i <= step ? "w-8 bg-ink" : "w-4 bg-gray-200"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar relative">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col gap-6"
            >
              <div>
                <h1 className="text-[32px] font-bold tracking-tight text-ink leading-tight">
                  Welcome to My Wardrobe
                </h1>
                <p className="text-muted mt-2 text-sm font-medium">
                  Let's personalize your AI Stylist. Choose your preference.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-4">
                {(["Male", "Female"] as Gender[]).map((g) => (
                  <button
                    key={g}
                    onClick={() => setFormData({ ...formData, gender: g })}
                    className={`p-6 rounded-[24px] border-2 transition-all flex flex-col items-center gap-3 ${
                      formData.gender === g
                        ? "border-ink bg-ink text-white"
                        : "border-gray-100 bg-gray-50 text-muted"
                    }`}
                  >
                    <UserIcon className="w-8 h-8" />
                    <span className="font-semibold">{g}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col gap-6"
            >
              <div>
                <h1 className="text-[32px] font-bold tracking-tight text-ink leading-tight">
                  About You
                </h1>
                <p className="text-muted mt-2 text-sm font-medium">
                  We use this to build your profile card.
                </p>
              </div>

              <div className="flex flex-col gap-4">
                <input
                  type="text"
                  placeholder="Your Name (Mandatory)"
                  className="w-full px-5 py-4 rounded-[16px] bg-gray-50 border border-gray-100 focus:border-ink outline-none text-ink font-medium"
                  value={formData.name || ""}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
                <input
                  type="text"
                  placeholder="Location (e.g. New York)"
                  className="w-full px-5 py-4 rounded-[16px] bg-gray-50 border border-gray-100 focus:border-ink outline-none text-ink font-medium"
                  value={formData.location || ""}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
                <input
                  type="password"
                  placeholder="Set Passcode (Mandatory)"
                  maxLength={6}
                  className="w-full px-5 py-4 rounded-[16px] bg-gray-50 border border-gray-100 focus:border-ink outline-none text-ink font-medium"
                  value={formData.passcode || ""}
                  onChange={(e) => setFormData({ ...formData, passcode: e.target.value })}
                />
                <textarea
                  placeholder="Short Bio (Optional)"
                  rows={3}
                  className="w-full px-5 py-4 rounded-[16px] bg-gray-50 border border-gray-100 focus:border-ink outline-none text-ink font-medium resize-none"
                  value={formData.bio || ""}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                />
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col gap-6"
            >
              <div>
                <h1 className="text-[32px] font-bold tracking-tight text-ink leading-tight">
                  How it works
                </h1>
                <p className="text-muted mt-2 text-sm font-medium">
                  A premium wardrobe assistant powered by AI.
                </p>
              </div>

              <div className="flex flex-col gap-4 mt-2">
                {[
                  { icon: <ImagePlus/>, title: "Add Wardrobe", desc: "Scan clothes with your camera." },
                  { icon: <Sparkles/>, title: "Generate Outfits", desc: "AI creates outfits based on weather and occasion." },
                  { icon: <UserIcon/>, title: "Smart Cooldown", desc: "Used items are locked for 48 hours to ensure rotation." },
                ].map((ft, i) => (
                  <div key={i} className="flex items-center gap-4 bg-gray-50 p-4 rounded-[20px] border border-gray-100">
                     <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-ink flex-shrink-0">
                       {ft.icon}
                     </div>
                     <div>
                       <div className="font-semibold text-ink text-[15px]">{ft.title}</div>
                       <div className="text-muted text-[13px] leading-snug mt-0.5">{ft.desc}</div>
                     </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="pt-4">
        <button
          onClick={nextStep}
          disabled={step === 2 && (!formData.name || !formData.passcode)}
          className="w-full bg-ink text-white py-4 flex items-center justify-center gap-2 hover:bg-gray-800 disabled:opacity-50 transition-all active:scale-95 rounded-full font-semibold shadow-[0_4px_20px_rgba(0,0,0,0.15)]"
        >
          {step === 3 ? "Start Exploring" : "Continue"}
          {step !== 3 && <ArrowRight className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
}
