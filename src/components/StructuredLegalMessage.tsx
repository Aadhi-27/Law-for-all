import React from 'react';
import ReactMarkdown from 'react-markdown';

interface StructuredLegalMessageProps {
  text: string;
}

interface ParsedSections {
  isStructured: boolean;
  situation?: string;
  law?: string;
  punishment?: string;
  protection?: string;
  disclaimer?: string;
  rawPreamble?: string;
}

/**
 * Parses Nyaya Saathi 5-part AI response into distinct labeled sections:
 * - 🔍 The Situation
 * - 📜 The Law
 * - ⚖️ Punishment / Consequence (only show if applicable)
 * - 🛡️ How to Protect Yourself
 * - ⚠️ Disclaimer
 */
export function parseLegalResponse(text: string): ParsedSections {
  if (!text) return { isStructured: false };

  // Normalize potential heading variations
  const hasSituation = /###?\s*(?:🔍\s*)?The Situation/i.test(text);
  const hasLaw = /###?\s*(?:📜\s*)?The Law/i.test(text);
  const hasProtection = /###?\s*(?:🛡️\s*)?How to Protect Yourself/i.test(text);

  if (!hasSituation && !hasLaw && !hasProtection) {
    return { isStructured: false };
  }

  const sections: ParsedSections = { isStructured: true };

  // Regex patterns to capture content between section markers
  const situationMatch = text.match(/###?\s*(?:🔍\s*)?The Situation\s*\n([\s\S]*?)(?=###?\s*(?:📜|⚖️|🛡️|⚠️|$))/i);
  const lawMatch = text.match(/###?\s*(?:📜\s*)?The Law\s*\n([\s\S]*?)(?=###?\s*(?:⚖️|🛡️|⚠️|$))/i);
  const punishmentMatch = text.match(/###?\s*(?:⚖️\s*)?Punishment\s*(?:\/\s*Consequence)?\s*\n([\s\S]*?)(?=###?\s*(?:🛡️|⚠️|$))/i);
  const protectMatch = text.match(/###?\s*(?:🛡️\s*)?How to Protect Yourself\s*\n([\s\S]*?)(?=###?\s*(?:⚠️|$))/i);
  const disclaimerMatch = text.match(/###?\s*(?:⚠️\s*)?Disclaimer\s*\n([\s\S]*?)$/i);

  if (situationMatch && situationMatch[1]?.trim()) {
    sections.situation = situationMatch[1].trim();
  }
  if (lawMatch && lawMatch[1]?.trim()) {
    sections.law = lawMatch[1].trim();
  }
  if (punishmentMatch && punishmentMatch[1]?.trim()) {
    const rawPunishment = punishmentMatch[1].trim();
    // Only show if applicable: omit if explicitly marked not applicable
    const isNotApplicable = /^(not applicable|n\/a|none|no punishment applies)/i.test(rawPunishment) || 
      rawPunishment.toLowerCase().includes('not applicable to this civil');
    if (!isNotApplicable) {
      sections.punishment = rawPunishment;
    }
  }
  if (protectMatch && protectMatch[1]?.trim()) {
    sections.protection = protectMatch[1].trim();
  }
  if (disclaimerMatch && disclaimerMatch[1]?.trim()) {
    sections.disclaimer = disclaimerMatch[1].trim();
  }

  return sections;
}

export const StructuredLegalMessage: React.FC<StructuredLegalMessageProps> = ({ text }) => {
  const parsed = parseLegalResponse(text);

  if (!parsed.isStructured) {
    return (
      <div className="prose prose-sm dark:prose-invert max-w-none text-[#1D2A38] dark:text-[#E9EEF4] space-y-2">
        <ReactMarkdown>{text}</ReactMarkdown>
      </div>
    );
  }

  return (
    <div className="space-y-3.5 text-[#1D2A38] dark:text-[#E9EEF4]">
      {/* 1. 🔍 The Situation */}
      {parsed.situation && (
        <div className="rounded-xl p-3.5 bg-[#C89B3C]/10 dark:bg-[#C89B3C]/15 border border-[#C89B3C]/35">
          <div className="flex items-center space-x-1.5 mb-1.5">
            <span className="text-xs font-serif font-bold uppercase tracking-wider text-[#8C6415] dark:text-[#E2BC65] flex items-center gap-1">
              <span>🔍</span>
              <span>The Situation</span>
            </span>
          </div>
          <div className="prose prose-sm dark:prose-invert max-w-none text-xs sm:text-sm leading-relaxed text-[#1D2A38] dark:text-[#E9EEF4]">
            <ReactMarkdown>{parsed.situation}</ReactMarkdown>
          </div>
        </div>
      )}

      {/* 2. 📜 The Law */}
      {parsed.law && (
        <div className="rounded-xl p-3.5 bg-[#2F6F6B]/10 dark:bg-[#2F6F6B]/15 border border-[#2F6F6B]/35">
          <div className="flex items-center space-x-1.5 mb-1.5">
            <span className="text-xs font-serif font-bold uppercase tracking-wider text-[#2F6F6B] dark:text-[#52B4AE] flex items-center gap-1">
              <span>📜</span>
              <span>The Law & Constitutional Basis</span>
            </span>
          </div>
          <div className="prose prose-sm dark:prose-invert max-w-none text-xs sm:text-sm leading-relaxed text-[#1D2A38] dark:text-[#E9EEF4] space-y-1.5">
            <ReactMarkdown>{parsed.law}</ReactMarkdown>
          </div>
        </div>
      )}

      {/* 3. ⚖️ Punishment / Consequence (Only displayed if applicable) */}
      {parsed.punishment && (
        <div className="rounded-xl p-3.5 bg-[#B23A3A]/10 dark:bg-[#B23A3A]/15 border border-[#B23A3A]/30">
          <div className="flex items-center space-x-1.5 mb-1.5">
            <span className="text-xs font-serif font-bold uppercase tracking-wider text-[#B23A3A] dark:text-[#F87171] flex items-center gap-1">
              <span>⚖️</span>
              <span>Punishment / Legal Consequence</span>
            </span>
          </div>
          <div className="prose prose-sm dark:prose-invert max-w-none text-xs sm:text-sm leading-relaxed text-[#1D2A38] dark:text-[#E9EEF4]">
            <ReactMarkdown>{parsed.punishment}</ReactMarkdown>
          </div>
        </div>
      )}

      {/* 4. 🛡️ How to Protect Yourself */}
      {parsed.protection && (
        <div className="rounded-xl p-3.5 bg-[#1B4D3E]/10 dark:bg-[#1B4D3E]/20 border border-[#1B4D3E]/35">
          <div className="flex items-center space-x-1.5 mb-1.5">
            <span className="text-xs font-serif font-bold uppercase tracking-wider text-[#1B4D3E] dark:text-[#6EE7B7] flex items-center gap-1">
              <span>🛡️</span>
              <span>How to Protect Yourself & Remedies</span>
            </span>
          </div>
          <div className="prose prose-sm dark:prose-invert max-w-none text-xs sm:text-sm leading-relaxed text-[#1D2A38] dark:text-[#E9EEF4] space-y-1.5">
            <ReactMarkdown>{parsed.protection}</ReactMarkdown>
          </div>
        </div>
      )}

      {/* 5. ⚠️ Disclaimer */}
      {parsed.disclaimer && (
        <div className="rounded-lg p-2.5 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-[11px] leading-normal text-[#1D2A38]/70 dark:text-[#9EABB8] flex items-start space-x-2">
          <span className="text-sm select-none">⚠️</span>
          <div className="flex-1">
            <span className="font-semibold text-[#1D2A38]/90 dark:text-[#E9EEF4]/90 mr-1">Disclaimer:</span>
            <span>{parsed.disclaimer}</span>
          </div>
        </div>
      )}
    </div>
  );
};
