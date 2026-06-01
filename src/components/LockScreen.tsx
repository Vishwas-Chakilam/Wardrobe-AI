import React, { useState } from "react";
import { Lock, ArrowRight } from "lucide-react";
import { Preferences } from "../types";

export function LockScreen({ prefs, onUnlock }: { prefs: Preferences, onUnlock: () => void }) {
  const [inputCode, setInputCode] = useState("");
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputCode === prefs.passcode) {
      onUnlock();
    } else {
      setError(true);
      setInputCode("");
    }
  };

  return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-card p-6">
      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-6">
        <Lock className="w-8 h-8 text-ink" />
      </div>
      <h1 className="text-[28px] font-bold text-ink mb-2 text-center">App Locked</h1>
      <p className="text-muted text-sm font-medium mb-8 text-center max-w-[260px]">
        Please enter your passcode to access My Wardrobe.
      </p>

      <form onSubmit={handleSubmit} className="w-full max-w-[280px] flex flex-col gap-4">
        <div>
          <input
            type="password"
            autoFocus
            maxLength={6}
            placeholder="Enter passcode"
            value={inputCode}
            onChange={(e) => {
              setInputCode(e.target.value);
              setError(false);
            }}
            className={`w-full px-5 py-4 text-center tracking-widest text-lg rounded-[16px] bg-gray-50 border ${error ? 'border-red-500' : 'border-gray-100'} focus:border-ink outline-none text-ink font-bold`}
          />
          {error && <p className="text-red-500 text-xs text-center mt-2 font-semibold animate-shake">Incorrect Passcode</p>}
        </div>
        <button
          type="submit"
          disabled={!inputCode}
          className="w-full bg-ink text-white py-4 flex items-center justify-center gap-2 hover:bg-gray-800 disabled:opacity-50 transition-all active:scale-95 rounded-[16px] font-bold shadow-sm"
        >
          Unlock <ArrowRight className="w-5 h-5"/>
        </button>
      </form>
    </div>
  );
}
