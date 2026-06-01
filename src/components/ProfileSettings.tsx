import React, { useEffect, useState } from "react";
import { User, Bell, Download, Upload, LogOut, Code, AlertTriangle, Key, Star } from "lucide-react";
import { Preferences } from "../types";
import { getPreferences, savePreferences, exportData, importData } from "../lib/storage";
import { clear } from "idb-keyval";
import { useToast } from "./Toast";

export function ProfileSettings({ onReset }: { onReset?: () => void }) {
  const [prefs, setPrefs] = useState<Preferences | null>(null);
  const { toast } = useToast();

  const [isConfirmingReset, setIsConfirmingReset] = useState(false);
  const [isChangingPasscode, setIsChangingPasscode] = useState(false);
  const [oldPasscode, setOldPasscode] = useState("");
  const [newPasscode, setNewPasscode] = useState("");

  useEffect(() => {
    getPreferences().then(setPrefs);
  }, []);

  const handleResetConfirm = async () => {
    await clear();
    if (onReset) onReset();
  };

  const handleExport = async () => {
    const data = await exportData();
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "my_wardrobe_backup.json";
    a.click();
    toast("Data exported successfully!");
  };

  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = async (e: any) => {
      const file = e.target.files[0];
      if (file) {
        const text = await file.text();
        try {
          await importData(text);
          toast("Data imported successfully!");
          setTimeout(() => window.location.reload(), 1000);
        } catch {
          toast("Invalid backup file.", "info");
        }
      }
    };
    input.click();
  };

  const setBio = async (bio: string) => {
    if(!prefs) return;
    const n = {...prefs, bio};
    setPrefs(n);
    await savePreferences(n);
  };
  
  const toggleNotifications = async () => {
    if(!prefs) return;
    const n = {...prefs, notificationsEnabled: !prefs.notificationsEnabled};
    setPrefs(n);
    await savePreferences(n);
    toast(n.notificationsEnabled ? "Notifications enabled" : "Notifications disabled", "info");
  };

  const handleChangePasscode = async () => {
    if(!prefs) return;
    if (prefs.passcode && oldPasscode !== prefs.passcode) {
      toast("Incorrect old passcode", "info");
      return;
    }
    if (newPasscode.length < 4) {
      toast("Passcode too short", "info");
      return;
    }
    const n = {...prefs, passcode: newPasscode};
    setPrefs(n);
    await savePreferences(n);
    toast("Passcode updated!");
    setIsChangingPasscode(false);
    setOldPasscode("");
    setNewPasscode("");
  };

  if (!prefs) return null;

  return (
    <div className="p-6 min-h-full flex flex-col relative pb-32">
      <header className="mb-8 pt-4">
        <h1 className="text-[32px] font-bold tracking-tight text-ink leading-tight m-0">Profile</h1>
      </header>

      {isConfirmingReset && (
        <div className="mb-8 bg-red-50 p-5 rounded-[24px] border border-red-100 animate-in fade-in zoom-in duration-200 shadow-sm">
          <div className="flex items-center gap-3 mb-3 text-red-600">
            <AlertTriangle className="w-6 h-6" />
            <h3 className="font-bold text-[16px]">Reset Account?</h3>
          </div>
          <p className="text-sm text-red-500 mb-5 font-medium leading-relaxed">This destructive action will delete all your clothes, outfits, and preferences permanently.</p>
          <div className="flex gap-3">
            <button onClick={() => setIsConfirmingReset(false)} className="flex-1 py-3 rounded-[16px] font-bold text-gray-500 bg-white border border-gray-200">Cancel</button>
            <button onClick={handleResetConfirm} className="flex-1 py-3 rounded-[16px] font-bold text-white bg-red-500 hover:bg-red-600 shadow-[0_4px_12px_rgba(239,68,68,0.3)]">Yes, Delete All</button>
          </div>
        </div>
      )}

      {isChangingPasscode && (
        <div className="mb-8 bg-white p-5 rounded-[24px] border border-gray-200 animate-in fade-in zoom-in duration-200 shadow-sm">
          <h3 className="font-bold text-[16px] mb-3 text-ink">Change Passcode</h3>
          <div className="flex flex-col gap-3 mb-4">
            {prefs.passcode && (
              <input
                type="password"
                placeholder="Current Passcode"
                maxLength={6}
                value={oldPasscode}
                onChange={(e) => setOldPasscode(e.target.value)}
                className="w-full bg-gray-50 border border-gray-100 p-3 rounded-[12px] text-sm font-medium outline-none text-ink focus:border-ink"
              />
            )}
            <input
              type="password"
              placeholder="New Passcode"
              maxLength={6}
              value={newPasscode}
              onChange={(e) => setNewPasscode(e.target.value)}
              className="w-full bg-gray-50 border border-gray-100 p-3 rounded-[12px] text-sm font-medium outline-none text-ink focus:border-ink"
            />
          </div>
          <div className="flex gap-3">
            <button onClick={() => { setIsChangingPasscode(false); setOldPasscode(""); setNewPasscode(""); }} className="flex-1 py-3 rounded-[16px] font-bold text-gray-500 bg-gray-50 border border-gray-200">Cancel</button>
            <button onClick={handleChangePasscode} className="flex-1 py-3 rounded-[16px] font-bold text-white bg-ink shadow-sm">Save</button>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-6">
        <div className="bg-card p-6 rounded-[32px] shadow-[0_4px_24px_rgba(0,0,0,0.03)] border border-gray-200 flex flex-col gap-4">
          <div className="flex gap-4 items-center">
            <div className="w-16 h-16 bg-gray-100 rounded-[20px] flex items-center justify-center text-ink flex-shrink-0">
              <User className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-[22px] font-bold text-ink m-0 leading-tight">{prefs.name}</h2>
              <p className="text-[13px] text-muted font-medium mt-1 uppercase tracking-widest">{prefs.location}</p>
            </div>
          </div>
          <div className="mt-2">
            <label className="text-[11px] font-bold text-muted uppercase tracking-widest block mb-2">Bio</label>
            <input 
              type="text" 
              value={prefs.bio || ""}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Add a bio..."
              className="w-full bg-gray-50 border border-gray-100 p-3 rounded-[12px] text-sm font-medium outline-none text-ink focus:border-ink"
            />
          </div>
        </div>

        {/* Pricing Notice */}
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-[32px] border border-indigo-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col items-start">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-500 mb-1">
              <Star className="w-4 h-4 fill-indigo-500 text-indigo-500" />
            </div>
            <h3 className="font-bold text-ink text-[16px]">Future Updates</h3>
          </div>
          <p className="text-sm font-medium text-muted leading-relaxed">
            You're currently using the beta version. In the future, this app may be converted into a SaaS based subscription model with premium features like endless wardrobe capacity and advanced stylist tools.
          </p>
        </div>

        <div>
           <h3 className="text-[11px] font-bold text-muted uppercase tracking-widest mb-3 ml-1">Settings</h3>
           <div className="bg-card rounded-[24px] shadow-[0_4px_24px_rgba(0,0,0,0.03)] border border-gray-200 overflow-hidden">
              <button width="100%" onClick={toggleNotifications} className="w-full flex items-center justify-between p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors">
                 <div className="flex items-center gap-3"><Bell className="w-5 h-5 text-muted"/> <span className="font-semibold text-[14px]">Notifications</span></div>
                 <div className={`w-10 h-6 rounded-full flex items-center p-1 transition-colors ${prefs.notificationsEnabled ? 'bg-ink' : 'bg-gray-200'}`}>
                   <div className={`w-4 h-4 bg-white rounded-full transition-transform ${prefs.notificationsEnabled ? 'translate-x-4' : 'translate-x-0'}`} />
                 </div>
              </button>
              <button disabled={isChangingPasscode} onClick={() => setIsChangingPasscode(true)} className="w-full flex items-center justify-between p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors">
                 <div className="flex items-center gap-3"><Key className="w-5 h-5 text-muted"/> <span className="font-semibold text-[14px]">Change Passcode</span></div>
              </button>
              <button onClick={handleExport} className="w-full flex items-center justify-between p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors">
                 <div className="flex items-center gap-3"><Download className="w-5 h-5 text-muted"/> <span className="font-semibold text-[14px]">Export Backup</span></div>
              </button>
              <button onClick={handleImport} className="w-full flex items-center justify-between p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors">
                 <div className="flex items-center gap-3"><Upload className="w-5 h-5 text-muted"/> <span className="font-semibold text-[14px]">Import Backup</span></div>
              </button>
              <button disabled={isConfirmingReset} onClick={() => setIsConfirmingReset(true)} className="w-full flex items-center justify-between p-4 hover:bg-red-50 transition-colors text-red-500">
                 <div className="flex items-center gap-3"><LogOut className="w-5 h-5"/> <span className="font-semibold text-[14px]">Reset Account Data</span></div>
              </button>
           </div>
        </div>

        <div className="bg-ink text-white p-6 rounded-[24px] shadow-[0_10px_25px_rgba(0,0,0,0.15)] flex flex-col gap-2">
          <div className="flex items-center gap-2 mb-2">
            <Code className="w-5 h-5 opacity-80"/>
            <h3 className="font-bold text-[15px]">Developer</h3>
          </div>
          <div className="text-[13px] opacity-90 leading-tight">Vishwas Chakilam</div>
          <div className="flex gap-4 mt-2">
            <a href="https://github.com/vishwas-chakilam" target="_blank" className="text-[12px] opacity-80 hover:opacity-100 underline decoration-white/30 underline-offset-2">GitHub</a>
            <a href="https://linkedin.com/in/vishwas-chakilam" target="_blank" className="text-[12px] opacity-80 hover:opacity-100 underline decoration-white/30 underline-offset-2">LinkedIn</a>
          </div>
        </div>

        <div className="bg-gray-50 p-5 rounded-[24px] border border-gray-200 border-dashed flex items-start gap-4">
          <AlertTriangle className="w-6 h-6 text-muted flex-shrink-0 mt-1" />
          <div>
            <h3 className="font-bold text-ink text-[14px]">Beta Version</h3>
            <p className="text-[12px] text-muted mt-1 leading-relaxed">
              This application is currently under active development. Some features may change. Thank you for testing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
