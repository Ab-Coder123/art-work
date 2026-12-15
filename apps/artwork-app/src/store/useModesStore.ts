import { create } from "zustand";
import { DEFAULT_SITE_MODES, type SiteModesContent } from "@art-work/types";

interface ModesStoreState {
  modes: SiteModesContent;
  hasHydrated: boolean;
  isGreetingDismissed: boolean;
  hydrateModes: (incoming: SiteModesContent) => void;
  dismissGreeting: () => void;
}

export const useModesStore = create<ModesStoreState>((set) => ({
  modes: DEFAULT_SITE_MODES,
  hasHydrated: false,
  isGreetingDismissed: false,

  hydrateModes: (incoming) =>
    set({
      modes: incoming,
      hasHydrated: true,
    }),

  dismissGreeting: () => {
    try {
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem("artwork_christmas_greeting_dismissed", "true");
      }
    } catch {
      // Ignore storage errors
    }
    set({ isGreetingDismissed: true });
  },
}));
