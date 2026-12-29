import React from 'react';
import { X, PhoneCall, ShieldAlert, HeartHandshake, Baby, UserCheck } from 'lucide-react';
import { SupportedLanguage } from '../types';
import { UI_TRANSLATIONS } from '../data/languages';

interface EmergencyHelplinesModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: SupportedLanguage;
}

export const EmergencyHelplinesModal: React.FC<EmergencyHelplinesModalProps> = ({
  isOpen,
  onClose,
  language,
}) => {
  if (!isOpen) return null;

  const t = UI_TRANSLATIONS[language] || UI_TRANSLATIONS.en;

  const helplines = [
    {
      name: 'NALSA Free Legal Aid Helpline',
      desc: 'National Legal Services Authority - free legal counsel & clinic appointment under Art 39A',
      number: '15100',
      tag: 'Toll-Free 24/7',
      icon: HeartHandshake,
      color: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    },
    {
      name: 'National Cyber Crime Reporting Helpline',
      desc: 'Golden-hour reporting to freeze unauthorized UPI / banking fraud transactions',
      number: '1930',
      tag: 'Financial Cyber Fraud',
      icon: ShieldAlert,
      color: 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/30',
    },
    {
      name: 'Women in Distress Helpline',
      desc: 'Immediate emergency rescue, domestic violence reporting & counseling (NCW)',
      number: '1091',
      tag: 'Women Safety',
      icon: UserCheck,
      color: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30',
    },
    {
      name: 'National Consumer Helpline',
      desc: 'Defective products, online shopping fraud, airline/hotel refunds (Ministry of Consumer Affairs)',
      number: '1915',
      tag: 'Consumer Rights',
      icon: PhoneCall,
      color: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30',
    },
    {
      name: 'Childline India',
      desc: 'Rescue for children in need of care, child labor reporting, RTE schooling assistance',
      number: '1098',
      tag: 'Children Protection',
      icon: Baby,
      color: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
    },
    {
      name: 'Emergency Unified Police / Ambulance / Fire',
      desc: 'All-India unified emergency response support system (ERSS)',
      number: '112',
      tag: 'National Emergency',
      icon: ShieldAlert,
      color: 'bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/30',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-md bg-[#FFFDF7] dark:bg-[#19232F] rounded-3xl border border-[#C89B3C]/30 shadow-2xl p-5 overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#C89B3C]/20 dark:border-[#283648]">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-[#2F6F6B]/10 text-[#2F6F6B] dark:text-[#52B4AE]">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif-doc text-lg font-bold text-[#1D2A38] dark:text-[#E9EEF4]">
                {t.helplineTitle}
              </h3>
              <p className="text-xs text-[#1D2A38]/70 dark:text-[#9EABB8]">
                Govt. of India Official Free Citizen Assistance
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-[#1D2A38]/60 dark:text-[#9EABB8]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Helplines List */}
        <div className="py-3 space-y-2.5 overflow-y-auto pr-1">
          {helplines.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.number}
                className="p-3 rounded-2xl bg-white dark:bg-[#151D27] border border-[#C89B3C]/20 shadow-2xs flex items-center justify-between gap-3"
              >
                <div className="flex items-start space-x-3 flex-1 min-w-0">
                  <div className="p-2 rounded-xl bg-[#2F6F6B]/10 text-[#2F6F6B] dark:text-[#52B4AE] shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold text-[#1D2A38] dark:text-[#E9EEF4] truncate">
                        {item.name}
                      </span>
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-black/5 dark:bg-white/5 font-mono text-[#1D2A38]/60 dark:text-[#9EABB8]">
                        {item.tag}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#1D2A38]/70 dark:text-[#9EABB8] line-clamp-2 mt-0.5">
                      {item.desc}
                    </p>
                  </div>
                </div>

                <a
                  href={`tel:${item.number}`}
                  className="px-3 py-1.5 rounded-xl bg-[#2F6F6B] hover:bg-[#265b57] text-white font-mono font-bold text-xs flex items-center space-x-1 shrink-0 active:scale-95 transition-transform"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>{item.number}</span>
                </a>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-[#C89B3C]/20 dark:border-[#283648]">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-[#1D2A38]/10 dark:bg-white/10 text-[#1D2A38] dark:text-[#E9EEF4] font-semibold text-xs hover:bg-[#1D2A38]/15 transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
