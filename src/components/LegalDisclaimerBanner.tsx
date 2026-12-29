import React, { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, ShieldAlert, PhoneCall } from 'lucide-react';
import { SupportedLanguage } from '../types';
import { UI_TRANSLATIONS } from '../data/languages';

interface LegalDisclaimerBannerProps {
  language: SupportedLanguage;
  onOpenHelplines?: () => void;
}

export const LegalDisclaimerBanner: React.FC<LegalDisclaimerBannerProps> = ({
  language,
  onOpenHelplines,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const t = UI_TRANSLATIONS[language] || UI_TRANSLATIONS.en;

  return (
    <aside aria-label="Statutory Legal Disclaimer" className="w-full bg-[#B23A3A]/8 dark:bg-[#B23A3A]/15 border-y sm:border sm:rounded-2xl border-[#B23A3A]/30 p-3 sm:p-3.5 my-3 text-left transition-colors">
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-start gap-2.5 flex-1">
          <div className="p-1.5 rounded-lg bg-[#B23A3A]/15 text-[#B23A3A] dark:text-[#F87171] shrink-0 mt-0.5">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#B23A3A] dark:text-[#F87171]">
                Statutory Legal Disclaimer / वैधानिक सूचना
              </span>
            </div>
            <p className="text-xs text-[#1D2A38]/90 dark:text-[#E9EEF4] mt-0.5 leading-relaxed">
              {t.disclaimerText}
            </p>

            {isExpanded && (
              <div className="mt-2.5 pt-2.5 border-t border-[#B23A3A]/20 text-[11px] text-[#1D2A38]/80 dark:text-[#CBD5E1] space-y-1.5">
                <p>
                  • <strong>No Attorney-Client Relationship:</strong> Communications with Nyaya Saathi or its AI do not create an advocate-client relationship under the Advocates Act, 1961.
                </p>
                <p>
                  • <strong>Free Legal Aid Guarantee:</strong> Under Article 39A of the Constitution and Section 12 of the Legal Services Authorities Act, eligible citizens (including women, children, and low-income individuals) have the right to free state-appointed legal counsel through NALSA/SLSA.
                </p>
                {onOpenHelplines && (
                  <div className="pt-1">
                    <button
                      onClick={onOpenHelplines}
                      className="inline-flex items-center space-x-1.5 text-xs font-semibold text-[#2F6F6B] dark:text-[#52B4AE] underline hover:no-underline"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>{t.helplineTitle} (Dial 15100 / 1930)</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-[#B23A3A] dark:text-[#F87171] p-1 rounded hover:bg-[#B23A3A]/10 transition-colors shrink-0"
          title={isExpanded ? 'Collapse disclaimer' : 'Read full disclaimer'}
        >
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
};
