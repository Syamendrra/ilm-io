"use client";

import { useEffect, useState } from "react";
import { Loader2, LogOut, UserCircle2, X } from "lucide-react";
import { useApp } from "@/app/providers";
import { getLocalizedNeeds } from "@/lib/pipeline/recommender";
import type { AccessibilityNeed, Role } from "@/lib/store/types";

const DEMO_ACCOUNTS = [
  { email: "cikgu.farah@ilm.io", label: "Cikgu Farah", badge: "Educator" },
  { email: "aiman@ilm.io", label: "Aiman Hakimi", badge: "ADHD · ILM-01" },
  { email: "nurul@ilm.io", label: "Nurul Izzati", badge: "Dyslexia · ILM-02" },
  { email: "daniel@ilm.io", label: "Daniel Tan", badge: "Autism · ILM-03" },
  { email: "priya@ilm.io", label: "Priya Devi", badge: "ADHD+Dyscalculia" },
  { email: "hakim@ilm.io", label: "Hakim Razak", badge: "Blind/VI · ILM-05" },
  { email: "mei@ilm.io", label: "Mei Ling Chong", badge: "Deaf/BIM · ILM-06" },
  { email: "arif@ilm.io", label: "Arif Danial", badge: "Autism+AAC · ILM-07" },
];

export function AuthModal() {
  const { authModalOpen, setAuthModalOpen, user, setUser, ui, lang, themeId, acc } = useApp();
  const [tab, setTab] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<Role>("student");
  const [needs, setNeeds] = useState<AccessibilityNeed[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (user) {
      setName(user.name);
      setNeeds(user.accessibilityNeeds ?? []);
    }
  }, [user]);

  const localizedNeeds = getLocalizedNeeds(lang);
  if (!authModalOpen) return null;

  function toggleNeed(id: AccessibilityNeed) {
    setNeeds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function doLogin(loginEmail: string, loginPass: string) {
    setBusy(true);
    setError("");
    setMsg("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPass }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      setUser(data.user);
      setAuthModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setBusy(false);
    }
  }

  async function doRegister() {
    setBusy(true);
    setError("");
    setMsg("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          name,
          role,
          accessibilityNeeds: role === "student" ? needs : [],
          preferredLang: lang,
          preferredTheme: themeId,
          preferredFontPx: acc.fontSizePx,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sign up failed");
      setUser(data.user);
      setAuthModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign up failed");
    } finally {
      setBusy(false);
    }
  }

  async function saveProfile() {
    setBusy(true);
    setError("");
    setMsg("");
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          accessibilityNeeds: user?.role === "student" ? needs : [],
          preferredLang: lang,
          preferredTheme: themeId,
          preferredFontPx: acc.fontSizePx,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save profile");
      setUser(data.user);
      setMsg("Saved!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  async function doLogout() {
    setBusy(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      setEmail("");
      setPassword("");
      setAuthModalOpen(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-lg max-h-[92dvh] overflow-y-auto bg-parch border border-sand-mid rounded-t-3xl sm:rounded-2xl shadow-2xl pb-safe">
        <div className="px-5 py-4 bg-sand border-b border-sand-mid flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserCircle2 className="w-5 h-5 text-sage-hi" />
            <h2 className="font-bold text-base text-bark-deep">
              {user ? ui.auth.profileTitle : `${ui.auth.loginTab} / ${ui.auth.signupTab}`}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            className="p-1 rounded-lg hover:bg-parch text-bark-soft"
            aria-label="Close account modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-sm">
          {error && (
            <div className="rounded-xl bg-terra-lo border border-terra-mid px-3 py-2 text-xs font-bold text-terra-hi">
              {error}
            </div>
          )}
          {msg && (
            <div className="rounded-xl bg-sage-lo border border-sage-mid px-3 py-2 text-xs font-bold text-sage-hi">
              {msg}
            </div>
          )}

          {user ? (
            <div className="space-y-4">
              <div className="rounded-xl bg-sand border border-sand-mid p-3.5 flex items-center justify-between">
                <div>
                  <p className="font-bold text-bark-deep">{user.name}</p>
                  <p className="text-xs text-bark-soft">{user.email}</p>
                </div>
                <div className="text-right">
                  <span className="inline-block text-xs font-bold px-2.5 py-0.5 rounded-full bg-sage-lo text-sage-hi capitalize">
                    {user.role}
                  </span>
                  {user.studentCode && (
                    <p className="text-xs font-mono text-bark-soft mt-1">
                      {ui.auth.studentCode}: <strong>{user.studentCode}</strong>
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-bark-soft">{ui.auth.fullName}</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-cream border border-sand-mid rounded-xl px-3 py-2 text-sm text-bark-deep"
                />
              </div>

              {user.role === "student" && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-bark-soft">{ui.auth.needsLabel}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {localizedNeeds.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        title={`${n.label}: ${n.plainMeaning}`}
                        onClick={() => toggleNeed(n.id)}
                        className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                          needs.includes(n.id)
                            ? "bg-sage text-white border-sage"
                            : "bg-sand text-bark-deep border-sand-mid"
                        }`}
                      >
                        {n.shortLabel}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={doLogout}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-terra-lo text-terra-hi border border-terra-mid text-xs font-bold"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  {ui.auth.signOut}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={saveProfile}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sage-hi text-white text-xs font-bold"
                >
                  {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {ui.auth.saveProfile}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex gap-2 bg-sand p-1 rounded-xl border border-sand-mid">
                {(["login", "signup"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setTab(t);
                      setError("");
                    }}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold ${
                      tab === t ? "bg-parch text-bark-deep shadow-xs" : "text-bark-soft"
                    }`}
                  >
                    {t === "login" ? ui.auth.loginTab : ui.auth.signupTab}
                  </button>
                ))}
              </div>

              {tab === "signup" && (
                <>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-bark-soft">{ui.auth.fullName}</label>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Siti Aminah"
                      className="w-full bg-cream border border-sand-mid rounded-xl px-3 py-2 text-sm text-bark-deep"
                    />
                  </div>
                  <div className="flex gap-2">
                    {(["student", "educator"] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRole(r)}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold border ${
                          role === r
                            ? r === "educator"
                              ? "bg-terra text-white border-terra"
                              : "bg-sage text-white border-sage"
                            : "bg-sand text-bark-deep border-sand-mid"
                        }`}
                      >
                        {r === "educator" ? ui.auth.roleEducator : ui.auth.roleStudent}
                      </button>
                    ))}
                  </div>
                  {role === "student" && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-bold text-bark-soft">{ui.auth.needsLabel}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {localizedNeeds.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            title={`${n.label}: ${n.plainMeaning}`}
                            onClick={() => toggleNeed(n.id)}
                            className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                              needs.includes(n.id)
                                ? "bg-sage text-white border-sage"
                                : "bg-sand text-bark-deep border-sand-mid"
                            }`}
                          >
                            {n.shortLabel}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              <div className="space-y-1">
                <label className="text-xs font-bold text-bark-soft">{ui.auth.email}</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@ilm.io"
                  className="w-full bg-cream border border-sand-mid rounded-xl px-3 py-2 text-sm text-bark-deep"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-bark-soft">{ui.auth.password}</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-cream border border-sand-mid rounded-xl px-3 py-2 text-sm text-bark-deep"
                />
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => (tab === "login" ? doLogin(email, password) : doRegister())}
                className="w-full py-2.5 rounded-xl bg-sage-hi text-white font-bold text-xs flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50"
              >
                {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {tab === "login" ? ui.auth.loginBtn : ui.auth.signupBtn}
              </button>

              <div className="border-t border-sand-mid pt-3 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-bark-soft">
                  {ui.auth.demoHeading} (password: <code>ilmio123</code>)
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {DEMO_ACCOUNTS.map((d) => (
                    <button
                      key={d.email}
                      type="button"
                      disabled={busy}
                      onClick={() => doLogin(d.email, "ilmio123")}
                      className="text-left px-2.5 py-2 rounded-xl bg-sand border border-sand-mid hover:border-sage-hi transition-colors"
                    >
                      <p className="text-xs font-bold text-bark-deep truncate">{d.label}</p>
                      <p className="text-xs text-bark-soft truncate">{d.badge}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
