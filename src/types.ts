export type Gender = "Male" | "Female";

export interface Preferences {
  gender: Gender;
  name: string;
  location: string;
  bio: string;
  passcode?: string;
  notificationsEnabled: boolean;
}

export interface ClothingItem {
  id: string;
  name: string;
  imageBase64: string;
  mainCategory: string; // Clothing, Shoes, Jewelry, Watches, Accessories
  subCategory: string; // Shirts, Jeans, Sarees, etc.
  primaryColor: string;
  pattern: string;
  lastWornAt?: number; // timestamp
  lockedUntil?: number; // timestamp for 48h lock
  createdAt: number;
}

export interface OutfitRecommendation {
  id: string;
  createdAt: number; 
  itemIds: string[]; // array of ClothingItem ids
  reasoning: string;
  occasion?: string;
  weather?: string;
  time?: string;
  skinTone?: string;
  isSelected?: boolean; // if the user chose to wear it
}

export type Tab = "dashboard" | "wardrobe" | "planner" | "history" | "profile";

