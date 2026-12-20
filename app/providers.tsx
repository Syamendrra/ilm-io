"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  ACC_STORAGE_KEY,
  DEFAULT_ACC,
  applyAccSettings,
  clampFontPx,
  getAccSettings,
  type AccSettings,
} from "@/lib/accessibility";
import { getUiStrings, type UiStrings } from "@/lib/i18n/ui";
import { isDarkTheme, isValidThemeId, type ThemeId } from "@/lib/themes";
import type { Language, PublicUserAccount } from "@/lib/store/types";

interface AppContextValue {
  lang: Language;
  primaryLang: Language;
  isTemporaryLang: boolean;
  setLang: (l: Language) => void;
  revertToPrimaryLang: () => void;
  commitPrimaryLang: (l?: Language) => void;
  ui: UiStrings;
  acc: AccSettings;
  updateAcc: (patch: Partial<AccSettings>) => void;
  resetTypography: () => void;
  dark: boolean;
  themeId: ThemeId;
  setThemeId: (id: ThemeId) => void;
  toggleDark: () => void;
  inspectorOpen: boolean;
  setInspectorOpen: (open: boolean) => void;
  controlsOpen: boolean;
  setControlsOpen: (open: boolean) => void;
  user: PublicUserAccount | null;
  setUser: (u: PublicUserAccount | null) => void;
  refreshUser: () => Promise<void>;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  tutorialOpen: boolean;
  setTutorialOpen: (open: boolean) => void;
  closeTutorial: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function Providers({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>("en");
  const [primaryLang, setPrimaryLangState] = useState<Language>("en");
  const [acc, setAcc] = useState<AccSettings>(DEFAULT_ACC);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [user, setUserState] = useState<PublicUserAccount | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);

  const applyUserPrefs = useCallback((u: PublicUserAccount | null) => {
    setUserState(u);
    if (!u) return;
    if (u.preferredLang && ["en", "ms", "zh", "ta", "rojak"].includes(u.preferredLang)) {
      setPrimaryLangState(u.preferredLang);
      setLangState(u.preferredLang);
      try {
        localStorage.setItem("ilmio_v2_lang", u.preferredLang);
      } catch {}
    }
    setAcc((prev) => {
      const next: AccSettings = {
        ...prev,
        themeId: isValidThemeId(u.preferredTheme) ? u.preferredTheme : prev.themeId,
        fontSizePx: clampFontPx(u.preferredFontPx || prev.fontSizePx),
      };
      try {
        localStorage.setItem(ACC_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      applyAccSettings(next);
      return next;
    });
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (!res.ok) return;
      const data = (await res.json()) as { user: PublicUserAccount | null };
      if (data.user) applyUserPrefs(data.user);
      else setUserState(null);
    } catch {
      // ignore network error on boot
    }
  }, [applyUserPrefs]);

  useEffect(() => {
    const savedLang = localStorage.getItem("ilmio_v2_lang") as Language | null;
    if (savedLang && ["en", "ms", "zh", "ta", "rojak"].includes(savedLang)) {
      setPrimaryLangState(savedLang);
      setLangState(savedLang);
    }
    const savedAcc = getAccSettings();
    setAcc(savedAcc);
    applyAccSettings(savedAcc);
    try {
      const seen = localStorage.getItem("ilmio_v2_tutorial_seen");
      if (seen !== "1" && typeof window !== "undefined" && window.location.pathname === "/") {
        setTutorialOpen(true);
      }
    } catch {}
    refreshUser();
  }, [refreshUser]);

  function closeTutorial() {
    setTutorialOpen(false);
    try {
      localStorage.setItem("ilmio_v2_tutorial_seen", "1");
    } catch {}
  }

  // Temporary language switch — does NOT overwrite saved primary language
  function setLang(l: Language) {
    setLangState(l);
  }

  function revertToPrimaryLang() {
    setLangState(primaryLang);
  }

  function commitPrimaryLang(next?: Language) {
    const target = next ?? lang;
    setPrimaryLangState(target);
    setLangState(target);
    try {
      localStorage.setItem("ilmio_v2_lang", target);
    } catch {}
    if (user) {
      fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferredLang: target }),
      }).catch(() => {});
    }
  }

  function updateAcc(patch: Partial<AccSettings>) {
    setAcc((prev) => {
      const next: AccSettings = { ...prev, ...patch };
      try {
        localStorage.setItem(ACC_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      applyAccSettings(next);
      return next;
    });
  }

  function setThemeId(id: ThemeId) {
    updateAcc({ themeId: id, contrast: id === "high-contrast-obsidian" ? "high" : "normal" });
    if (user) {
      fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferredTheme: id }),
      }).catch(() => {});
    }
  }

  function resetTypography() {
    updateAcc({
      font: "default",
      fontSizePx: DEFAULT_ACC.fontSizePx,
      lineHeight: DEFAULT_ACC.lineHeight,
      wideSpacing: false,
      bionicReading: false,
    });
  }

  function toggleDark() {
    const nextTheme: ThemeId = isDarkTheme(acc.themeId) ? "parchment" : "espresso";
    setThemeId(nextTheme);
  }

  const ui = getUiStrings(lang);

  return (
    <AppContext.Provider
      value={{
        lang,
        primaryLang,
        isTemporaryLang: lang !== primaryLang,
        setLang,
        revertToPrimaryLang,
        commitPrimaryLang,
        ui,
        acc,
        updateAcc,
        resetTypography,
        dark: isDarkTheme(acc.themeId),
        themeId: acc.themeId,
        setThemeId,
        toggleDark,
        inspectorOpen,
        setInspectorOpen,
        controlsOpen,
        setControlsOpen,
        user,
        setUser: applyUserPrefs,
        refreshUser,
        authModalOpen,
        setAuthModalOpen,
        tutorialOpen,
        setTutorialOpen,
        closeTutorial,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside Providers");
  return ctx;
}

export function useUi(): UiStrings {
  return useApp().ui;
}
