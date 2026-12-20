"use client";

import React from "react";
import { useApp } from "@/app/providers";

export function renderBionicInline(text: string, enabled: boolean): React.ReactNode {
  if (!enabled || !text) return text;
  const parts = text.split(/(\s+)/);
  return parts.map((part, idx) => {
    if (/^\s+$/.test(part)) return part;
    // Preserve leading punctuation (quotes, parens) before bolding letters
    const match = part.match(/^([^a-zA-Z0-9\u00C0-\u024F]*)([a-zA-Z0-9\u00C0-\u024F]+)([\s\S]*)$/);
    if (!match) return part;
    const [, lead, word, trail] = match;
    if (word.length < 2) return part;
    const split = Math.max(1, Math.ceil(word.length * 0.45));
    return (
      <React.Fragment key={idx}>
        {lead}
        <strong className="bionic-anchor">{word.slice(0, split)}</strong>
        {word.slice(split)}
        {trail}
      </React.Fragment>
    );
  });
}

export function BionicText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const { acc } = useApp();
  if (!acc.bionicReading) {
    return className ? <span className={className}>{text}</span> : <>{text}</>;
  }
  const content = renderBionicInline(text, true);
  return className ? <span className={className}>{content}</span> : <>{content}</>;
}
