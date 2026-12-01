import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Presentation } from 'lucide-react';
import { TopNav } from '../components/TopNav';
import { useKyron } from '../context/KyronContext';

interface DecksPageProps {
  mode: 'presentation' | 'pitchdeck';
}

export const DecksPage: React.FC<DecksPageProps> = ({ mode }) => {
  const { t } = useKyron();
  const [slide, setSlide] = useState(0);

  const slides =
    mode === 'presentation'
      ? [
          {
            titleBn: 'KYRON — বাংলাদেশি এফ-কমার্সের AI কো-পাইলট',
            titleEn: 'KYRON — AI Social Commerce Co-Pilot',
            bullets: [
              'Built for home-based Facebook, Messenger & WhatsApp sellers in Bangladesh.',
              'Bilingual by default (Bangla + English) with ৳ currency & mid-range Android usability.',
              'AI drafts repetitive operations; seller approves every decision that matters.',
            ],
          },
          {
            titleBn: 'সমস্যা: অগোছালো চ্যাট ও রাজস্ব ক্ষতি',
            titleEn: 'The Problem: Chaotic Chats & Quiet Revenue Loss',
            bullets: [
              'Missed or duplicated orders across Messenger, WhatsApp & FB Live comments.',
              'Double-selling during live sessions & manual bKash/Nagad TrxID checks.',
              'Fake COD returns costing sellers delivery fees with zero early warning.',
            ],
          },
          {
            titleBn: 'সমাধান: ১০-এজেন্ট হিউম্যান-ইন-দ্য-লুপ সিস্টেম',
            titleEn: 'Solution: 10-Agent Human-in-the-Loop Architecture',
            bullets: [
              'Order Parser turns Banglish into structured orders with confidence scores.',
              'Inventory Guard reserves stock on approval & prevents overselling.',
              '20-Message Parser Test Suite + Hash-Chained Audit Log demonstrate real reliability.',
            ],
          },
          {
            titleBn: 'স্বচ্ছতা ও দায়িত্বশীল AI',
            titleEn: 'Radical Honesty & Responsible AI',
            bullets: [
              'Every external adapter (bKash, Nagad, Pathao, Steadfast, RedX) clearly labelled SIMULATED.',
              'Explainable, suggest-only COD risk scoring (excludes protected traits).',
              'Prompt-injection defense treating customer messages strictly as untrusted data.',
            ],
          },
        ]
      : [
          {
            titleBn: 'KYRON পিচ ডেক — বাংলাদেশের সোশ্যাল কমার্স অপারেটিং সিস্টেম',
            titleEn: 'KYRON Pitch Deck — Operating System for BD Social Commerce',
            bullets: [
              'Millions of F-commerce entrepreneurs in Bangladesh run businesses from their phones.',
              'KYRON replaces notebooks & manual chat scrolling with a bilingual AI co-pilot.',
            ],
          },
          {
            titleBn: 'প্রোডাক্ট মোয়াট: বাংলিশ + হিউম্যান-ইন-দ্য-লুপ',
            titleEn: 'Product Moat: Banglish AI + Human-in-the-Loop',
            bullets: [
              'Native Banglish/Bangla order parsing with confidence-based human escalation.',
              'Unified Inbox + Live Selling + TrxID Reconciliation + Courier Risk in one 48px-touch UI.',
            ],
          },
          {
            titleBn: 'বিজনেস মডেল ও স্কেল',
            titleEn: 'Business Model & Growth Path',
            bullets: [
              'Freemium SaaS for solo home sellers; Pro tier for Live Sellers & Reseller networks.',
              'Clear integration path to real Meta Cloud API, bKash/Nagad & Pathao/Steadfast APIs.',
            ],
          },
        ];

  const current = slides[slide] || slides[0];

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <TopNav />
      <main className="mx-auto max-w-[960px] space-y-6 px-4 py-8 sm:px-6">
        <div className="flex items-center justify-between">
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#17231C]">
            <Presentation className="h-6 w-6 text-[#0E5A3B]" />
            {mode === 'presentation'
              ? t('প্রোডাক্ট প্রেজেন্টেশন', 'Product Presentation')
              : t('ইনভেস্টর পিচ ডেক', 'Investor Pitch Deck')}
          </h1>
          <span className="rounded-full bg-[#E8F3EE] px-3 py-1 text-sm font-bold text-[#0E5A3B]">
            {slide + 1} / {slides.length}
          </span>
        </div>

        <div className="min-h-[320px] rounded-3xl border border-[#E2DDD5] bg-white p-6 shadow-md sm:p-10">
          <h2 className="text-2xl font-extrabold text-[#0E5A3B] sm:text-3xl">
            {t(current.titleBn, current.titleEn)}
          </h2>
          <ul className="mt-6 list-disc space-y-3 pl-6 text-base text-[#17231C] sm:text-lg">
            {current.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>

        <div className="flex items-center justify-between">
          <button
            type="button"
            disabled={slide === 0}
            onClick={() => setSlide((s) => Math.max(0, s - 1))}
            className="touch-target inline-flex items-center gap-2 rounded-xl border border-[#E2DDD5] bg-white px-5 py-2.5 text-sm font-bold disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            {t('আগের স্লাইড', 'Previous')}
          </button>
          <button
            type="button"
            disabled={slide === slides.length - 1}
            onClick={() => setSlide((s) => Math.min(slides.length - 1, s + 1))}
            className="touch-target inline-flex items-center gap-2 rounded-xl bg-[#0E5A3B] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-40"
          >
            {t('পরবর্তী স্লাইড', 'Next')}
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </main>
    </div>
  );
};
