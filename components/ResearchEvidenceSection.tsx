"use client";

import { useEffect, useState } from "react";
import { BookMarked, ExternalLink, Layers, Loader2, Quote, Users } from "lucide-react";
import { BionicText } from "@/components/BionicText";
import { useApp } from "@/app/providers";
import { getLocalizedMethods, getLocalizedNeeds } from "@/lib/pipeline/recommender";
import { translateBatch } from "@/lib/i18n/translate-client";
import { FORMAT_RESEARCH, TRAIT_RESEARCH } from "@/lib/research/sources";
import type { Language } from "@/lib/store/types";

interface Labels {
  eyebrow: string;
  title: string;
  subtitle: string;
  tabTraits: string;
  tabFormats: string;
  tierAll: string;
  tier1: string;
  tier2: string;
  tier3: string;
  researchQuote: string;
  howApplied: string;
  matchedFormats: string;
  sourcesLabel: string;
  translating: string;
}

const LABELS: Record<Language, Labels> = {
  en: {
    eyebrow: "Evidence & Citations · Open Research",
    title: "Research Sources Behind Every Trait & Format",
    subtitle:
      "Every design rule in ilm.io is anchored in established accessibility standards and learning-science literature. Explore summaries and click any link to read the original source.",
    tabTraits: "By Learner Trait (9)",
    tabFormats: "By Learning Format (13)",
    tierAll: "All (13)",
    tier1: "Tier 1 · Core (6)",
    tier2: "Tier 2 · Sensory & AAC (3)",
    tier3: "Tier 3 · Specialized (4)",
    researchQuote: "Key Research Takeaway",
    howApplied: "How ilm.io applies it:",
    matchedFormats: "Matched Formats:",
    sourcesLabel: "Sources & Links",
    translating: "Translating summaries…",
  },
  ms: {
    eyebrow: "Bukti & Petikan · Kajian Terbuka",
    title: "Sumber Kajian Di Sebalik Setiap Ciri & Format",
    subtitle:
      "Setiap peraturan reka bentuk dalam ilm.io berpandukan piawaian kebolehcapaian dan kajian sains pembelajaran yang diiktiraf. Klik mana-mana pautan untuk membaca sumber asal.",
    tabTraits: "Mengikut Ciri Pelajar (9)",
    tabFormats: "Mengikut Format Belajar (13)",
    tierAll: "Semua (13)",
    tier1: "Tahap 1 · Teras (6)",
    tier2: "Tahap 2 · Deria & AAC (3)",
    tier3: "Tahap 3 · Khusus (4)",
    researchQuote: "Ringkasan Dapatan Kajian",
    howApplied: "Cara ilm.io menggunakannya:",
    matchedFormats: "Format Sepadan:",
    sourcesLabel: "Sumber & Pautan",
    translating: "Menterjemah ringkasan…",
  },
  zh: {
    eyebrow: "研究依据与引用 · 开放文献",
    title: "每种学习特征与格式背后的研究来源",
    subtitle:
      "ilm.io 的每一项设计规则都基于权威无障碍标准与学习科学文献。点击任意链接即可查阅原始来源。",
    tabTraits: "按学习特征查看 (9)",
    tabFormats: "按学习格式查看 (13)",
    tierAll: "全部 (13)",
    tier1: "第 1 层 · 核心 (6)",
    tier2: "第 2 层 · 感官与 AAC (3)",
    tier3: "第 3 层 · 专项 (4)",
    researchQuote: "核心研究结论",
    howApplied: "ilm.io 的应用方式：",
    matchedFormats: "匹配格式：",
    sourcesLabel: "来源与链接",
    translating: "正在翻译摘要…",
  },
  ta: {
    eyebrow: "ஆதாரம் & மேற்கோள்கள் · திறந்த ஆராய்ச்சி",
    title: "ஒவ்வொரு தேவை மற்றும் வடிவத்திற்கான ஆராய்ச்சி ஆதாரங்கள்",
    subtitle:
      "ilm.io இன் ஒவ்வொரு வடிவமைப்பு விதியும் அங்கீகரிக்கப்பட்ட அணுகல் தரநிலைகள் மற்றும் கல்வி ஆராய்ச்சியின் அடிப்படையில் உருவாக்கப்பட்டுள்ளது.",
    tabTraits: "கற்றல் தேவை வாரியாக (9)",
    tabFormats: "கற்றல் வடிவம் வாரியாக (13)",
    tierAll: "அனைத்தும் (13)",
    tier1: "நிலை 1 · மையம் (6)",
    tier2: "நிலை 2 · புலன் & AAC (3)",
    tier3: "நிலை 3 · சிறப்பு (4)",
    researchQuote: "முக்கிய ஆராய்ச்சி சுருக்கம்",
    howApplied: "ilm.io பயன்பாடு:",
    matchedFormats: "பொருத்தமான வடிவங்கள்:",
    sourcesLabel: "ஆதார இணைப்புகள்",
    translating: "சுருக்கங்கள் மொழிபெயர்க்கப்படுகின்றன…",
  },
  rojak: {
    eyebrow: "Kajian & Sumber · Bukan Main-Main Lah",
    title: "Mana Datang Semua Idea Ni? Tengok Sini",
    subtitle:
      "Semua cara belajar dalam ilm.io ni ikut kajian betul — tekan je mana-mana link kat bawah kalau nak baca sendiri.",
    tabTraits: "Ikut Jenis Pelajar (9)",
    tabFormats: "Ikut Format Belajar (13)",
    tierAll: "Semua (13)",
    tier1: "Tier 1 · Asas (6)",
    tier2: "Tier 2 · Deria & AAC (3)",
    tier3: "Tier 3 · Khas (4)",
    researchQuote: "Apa Kajian Cakap",
    howApplied: "Macam mana ilm.io guna:",
    matchedFormats: "Format Sesuai:",
    sourcesLabel: "Link & Sumber",
    translating: "Tukar bahasa jap…",
  },
};

export function ResearchEvidenceSection() {
  const { lang } = useApp();
  const [tab, setTab] = useState<"traits" | "formats">("traits");
  const [tierFilter, setTierFilter] = useState<0 | 1 | 2 | 3>(0);
  const [translated, setTranslated] = useState<Record<string, string>>({});
  const [translating, setTranslating] = useState(false);

  const l = LABELS[lang] ?? LABELS.en;
  const needs = getLocalizedNeeds(lang);
  const methods = getLocalizedMethods(lang);

  useEffect(() => {
    if (lang === "en") {
      setTranslating(false);
      return;
    }

    const items: { key: string; text: string }[] = [];
    if (tab === "traits") {
      for (const entry of TRAIT_RESEARCH) {
        const sKey = `${lang}::t.${entry.needId}.s`;
        const aKey = `${lang}::t.${entry.needId}.a`;
        if (!translated[sKey]) items.push({ key: sKey, text: entry.researchSummary });
        if (!translated[aKey]) items.push({ key: aKey, text: entry.designApplication });
      }
    } else {
      for (const entry of FORMAT_RESEARCH) {
        const sKey = `${lang}::f.${entry.methodId}.s`;
        const pKey = `${lang}::f.${entry.methodId}.p`;
        if (!translated[sKey]) items.push({ key: sKey, text: entry.researchSummary });
        if (!translated[pKey]) items.push({ key: pKey, text: entry.evidencePrinciple });
      }
    }

    if (items.length === 0) {
      setTranslating(false);
      return;
    }

    let cancelled = false;
    setTranslating(true);
    translateBatch(items, lang)
      .then((map) => {
        if (!cancelled) {
          setTranslated((prev) => ({ ...prev, ...map }));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setTranslating(false);
      });

    return () => {
      cancelled = true;
    };
  }, [lang, tab, translated]);

  const filteredFormats = FORMAT_RESEARCH.filter((entry) => {
    if (tierFilter === 0) return true;
    const def = methods.find((m) => m.id === entry.methodId);
    return def?.tier === tierFilter;
  });

  return (
    <section id="research-sources" className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-dust-hi inline-flex items-center gap-1.5">
            <BookMarked className="w-3.5 h-3.5 shrink-0" />
            {l.eyebrow}
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-bark-deep">
            {l.title}
          </h2>
          <p className="text-sm sm:text-base text-bark-soft leading-relaxed">
            <BionicText text={l.subtitle} />
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {translating && (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-bark-soft px-2.5 py-1 rounded-full bg-honey-lo border border-honey/60">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              {l.translating}
            </span>
          )}
          <div className="inline-flex bg-sand border border-sand-mid p-1 rounded-2xl gap-1">
            <button
              type="button"
              onClick={() => setTab("traits")}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors min-h-[40px] ${
                tab === "traits"
                  ? "bg-sage text-white shadow-sm"
                  : "text-bark-soft hover:text-bark-deep"
              }`}
            >
              <Users className="w-4 h-4 shrink-0" />
              {l.tabTraits}
            </button>
            <button
              type="button"
              onClick={() => setTab("formats")}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors min-h-[40px] ${
                tab === "formats"
                  ? "bg-terra text-white shadow-sm"
                  : "text-bark-soft hover:text-bark-deep"
              }`}
            >
              <Layers className="w-4 h-4 shrink-0" />
              {l.tabFormats}
            </button>
          </div>
        </div>
      </div>

      {tab === "traits" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-5">
          {TRAIT_RESEARCH.map((entry) => {
            const meta = needs.find((n) => n.id === entry.needId);
            const summary =
              lang === "en"
                ? entry.researchSummary
                : (translated[`${lang}::t.${entry.needId}.s`] ?? entry.researchSummary);
            const application =
              lang === "en"
                ? entry.designApplication
                : (translated[`${lang}::t.${entry.needId}.a`] ?? entry.designApplication);

            return (
              <article
                key={entry.needId}
                className="rounded-2xl bg-parch border border-sand-mid p-5 flex flex-col gap-3 hover:border-sage transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-base sm:text-lg text-bark-deep leading-snug">
                      {meta?.label ?? entry.needId}
                    </h3>
                    {meta?.plainMeaning && (
                      <p className="text-xs text-bark-soft mt-1 leading-relaxed">
                        <BionicText text={meta.plainMeaning} />
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 text-xs font-bold px-2 py-0.5 rounded-md bg-dust-lo text-dust-hi">
                    {entry.kbAnchor}
                  </span>
                </div>

                <blockquote className="rounded-xl bg-cream border-l-4 border-sage p-3 space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-sage-hi inline-flex items-center gap-1">
                    <Quote className="w-3.5 h-3.5 shrink-0" />
                    {l.researchQuote}
                  </p>
                  <p className="text-sm italic text-bark-deep leading-relaxed">
                    “<BionicText text={summary} />”
                  </p>
                </blockquote>

                <p className="text-xs text-bark-deep leading-relaxed">
                  <strong className="text-terra-hi">{l.howApplied}</strong>{" "}
                  <BionicText text={application} />
                </p>

                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-bark-soft">{l.matchedFormats}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {entry.formatIds.map((fid) => {
                      const fMeta = methods.find((m) => m.id === fid);
                      return (
                        <span
                          key={fid}
                          className="text-xs font-semibold px-2 py-0.5 rounded-full bg-sage-lo text-sage-hi border border-sage-mid"
                        >
                          {fMeta?.title ?? fid}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-auto pt-3 border-t border-sand-mid space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-bark-soft">
                    {l.sourcesLabel}
                  </p>
                  <ul className="space-y-1.5">
                    {entry.sources.map((src) => (
                      <li key={src.url}>
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-start gap-1.5 text-xs font-semibold text-dust-hi hover:text-terra-hi hover:underline leading-snug"
                        >
                          <ExternalLink className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>
                            <strong>{src.organization}</strong> — {src.label}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 0, label: l.tierAll },
                { id: 1, label: l.tier1 },
                { id: 2, label: l.tier2 },
                { id: 3, label: l.tier3 },
              ] as const
            ).map((tf) => (
              <button
                key={tf.id}
                type="button"
                onClick={() => setTierFilter(tf.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                  tierFilter === tf.id
                    ? "bg-terra text-white border-terra"
                    : "bg-sand text-bark-deep border-sand-mid hover:border-terra"
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-5">
            {filteredFormats.map((entry) => {
              const def = methods.find((m) => m.id === entry.methodId);
              const principle =
                lang === "en"
                  ? entry.evidencePrinciple
                  : (translated[`${lang}::f.${entry.methodId}.p`] ?? entry.evidencePrinciple);
              const summary =
                lang === "en"
                  ? entry.researchSummary
                  : (translated[`${lang}::f.${entry.methodId}.s`] ?? entry.researchSummary);

              return (
                <article
                  key={entry.methodId}
                  className="rounded-2xl bg-parch border border-sand-mid p-5 flex flex-col gap-3 hover:border-terra transition-colors"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-sand text-bark-soft">
                        Tier {def?.tier ?? 1} · {def?.outputFormat ?? ""}
                      </span>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-dust-lo text-dust-hi">
                        {entry.kbAnchor}
                      </span>
                    </div>
                    <h3 className="font-bold text-base sm:text-lg text-bark-deep leading-snug">
                      {def?.title ?? entry.methodId}
                    </h3>
                    <p className="text-xs font-bold text-terra-hi">{principle}</p>
                    {def?.context && (
                      <p className="text-xs text-bark-soft leading-relaxed">
                        <BionicText text={def.context} />
                      </p>
                    )}
                  </div>

                  <blockquote className="rounded-xl bg-cream border-l-4 border-terra p-3 space-y-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-terra-hi inline-flex items-center gap-1">
                      <Quote className="w-3.5 h-3.5 shrink-0" />
                      {l.researchQuote}
                    </p>
                    <p className="text-sm italic text-bark-deep leading-relaxed">
                      “<BionicText text={summary} />”
                    </p>
                  </blockquote>

                  <div className="mt-auto pt-3 border-t border-sand-mid space-y-1.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-bark-soft">
                      {l.sourcesLabel}
                    </p>
                    <ul className="space-y-1.5">
                      {entry.sources.map((src) => (
                        <li key={src.url}>
                          <a
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-start gap-1.5 text-xs font-semibold text-dust-hi hover:text-terra-hi hover:underline leading-snug"
                          >
                            <ExternalLink className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <span>
                              <strong>{src.organization}</strong> — {src.label}
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
