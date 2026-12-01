import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Truck,
  CreditCard,
  Inbox,
} from 'lucide-react';
import { TopNav } from '../components/TopNav';
import { useKyron } from '../context/KyronContext';

export const LandingPage: React.FC = () => {
  const { t } = useKyron();
  const [tourStep, setTourStep] = useState(0);

  const tourSteps = [
    {
      titleBn: '১. চ্যাট থেকে স্ট্রাকচার্ড অর্ডার',
      titleEn: '1. Chaotic Chat → Structured Order',
      descBn: 'WhatsApp, Messenger বা Live কমেন্টের বাংলিশ মেসেজ ("Apu 2ta jamdani lagbe Mirpur 10") পড়ে AI অর্ডার ড্রাফট ও কনফিডেন্স স্কোর তৈরি করে।',
      descEn: 'AI parses Banglish chats ("Apu 2ta jamdani lagbe Mirpur 10") into structured order drafts with confidence scores.',
      icon: Inbox,
    },
    {
      titleBn: '২. এক ট্যাপে অনুমোদন ও স্টক রিজার্ভ',
      titleEn: '2. 1-Tap Approval & Stock Reserve',
      descBn: 'সেলার Approve চাপলেই স্টক রিজার্ভ হয় — ওভারসেলিং বন্ধ হয়।',
      descEn: 'Seller taps Approve → Inventory Guard reserves stock immediately to prevent overselling.',
      icon: CheckCircle2,
    },
    {
      titleBn: '৩. বিকাশ/নগদ TrxID রিকনসিলিয়েশন',
      titleEn: '3. bKash/Nagad TrxID Matching',
      descBn: 'পেমেন্ট এজেন্ট পেস্ট করা TrxID অর্ডারের সাথে মেলায় ও ডুপ্লিকেট শনাক্ত করে (SIMULATED)।',
      descEn: 'Payment Agent matches pasted TrxIDs and flags duplicates or mismatches (SIMULATED).',
      icon: CreditCard,
    },
    {
      titleBn: '৪. কুরিয়ার ও ঝুঁকি-সচেতন ডেলিভারি',
      titleEn: '4. Courier & Explainable Risk Score',
      descBn: 'Pathao/Steadfast/RedX (SIMULATED) নির্বাচন ও সহজ ভাষায় ফেক-অর্ডার ঝুঁকি পরামর্শ — কখনো অটো-ব্লক নয়।',
      descEn: 'Simulated courier dispatch plus plain-language fake-COD risk guidance — suggest-only, never auto-blocking.',
      icon: Truck,
    },
  ];

  const currentTour = tourSteps[tourStep];
  const TourIcon = currentTour.icon;

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <TopNav />

      <main className="mx-auto max-w-[1280px] space-y-12 px-4 py-8 sm:px-6 sm:py-12">
        {/* Hero */}
        <section className="rounded-3xl bg-[#0E5A3B] p-6 text-white shadow-md sm:p-10">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-100">
              <Sparkles className="h-3.5 w-3.5" />
              {t('বাংলাদেশি এফ-কমার্স সেলারদের AI কো-পাইলট', 'AI Co-Pilot for Bangladeshi Social Sellers')}
            </span>
            <h1 className="text-3xl font-extrabold leading-tight sm:text-5xl">
              {t(
                'এলোমেলো ইনবক্স ও লাইভ কমেন্ট থেকে এক ট্যাপে ডেলিভারি ও পেমেন্ট!',
                'Turn Chaotic Chats & Live Comments into Tracked, Paid Orders.'
              )}
            </h1>
            <p className="text-base text-emerald-100 sm:text-lg">
              {t(
                'KYRON বাংলা ও ইংরেজিতে অর্ডার পার্সিং, স্টক রিজার্ভ, TrxID ম্যাচিং এবং কুরিয়ার সমন্বয় করে — প্রতিটি গুরুত্বপূর্ণ সিদ্ধান্ত থাকে আপনার হাতে।',
                'KYRON drafts the repetitive work in Bangla and English — parsing orders, reserving stock, matching payments, and explaining COD risk — while you approve every decision that matters.'
              )}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/app"
                className="touch-target inline-flex items-center gap-2 rounded-2xl bg-[#D96B27] px-6 py-3 text-base font-bold text-white hover:bg-[#B95417]"
              >
                {t('সেলার ওয়ার্কস্পেস খুলুন', 'Open Seller Workspace')}
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                to="/demo-user"
                className="touch-target inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-base font-bold text-[#0E5A3B] hover:bg-emerald-50"
              >
                {t('গাইডেড সেলার ডেমো', 'Guided Seller Demo')}
              </Link>
              <Link
                to="/demo-admin"
                className="touch-target inline-flex items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-5 py-3 text-base font-bold text-white hover:bg-white/20"
              >
                {t('অ্যাডমিন ডেমো', 'Admin Demo')}
              </Link>
            </div>
          </div>
        </section>

        {/* Radical Honesty Banner */}
        <section className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-800" />
            <div>
              <p className="font-bold">
                {t('স্বচ্ছতা ও সিমুলেশন ঘোষণা (Radical Honesty)', 'Radical Honesty: Simulated Adapters & Seeded Data')}
              </p>
              <p className="mt-1">
                {t(
                  'কোনো লগইন দেয়াল নেই। WhatsApp, Messenger, bKash, Nagad, Pathao, Steadfast এবং RedX প্রতিটি ইন্টিগ্রেশন এখানে স্পষ্টভাবে SIMULATED অ্যাডাপ্টার হিসেবে চালিত — কোনো আসল টাকা বা মেসেজ পাঠানো হয় না।',
                  'No login wall. Every external integration (WhatsApp, Messenger, bKash, Nagad, Pathao, Steadfast, RedX) is a clearly labelled SIMULATED adapter. Seeded with 25 products, 30 customers, 60 orders, 8 resellers, 3 live sessions, and 40 Banglish conversations.'
                )}
              </p>
            </div>
          </div>
        </section>

        {/* Interactive Guided Tour */}
        <section className="rounded-3xl border border-[#E2DDD5] bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-2xl font-extrabold text-[#17231C]">
              {t('১-মিনিটের গাইডেড ট্যুর', '1-Minute Interactive Guided Tour')}
            </h2>
            <div className="flex gap-2">
              {tourSteps.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setTourStep(idx)}
                  className={`h-10 w-10 rounded-xl text-sm font-bold ${
                    tourStep === idx
                      ? 'bg-[#0E5A3B] text-white'
                      : 'border border-[#E2DDD5] bg-[#FAF8F5] text-[#17231C]'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 flex flex-col items-start gap-4 rounded-2xl bg-[#FAF8F5] p-5 sm:flex-row sm:items-center">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#E8F3EE] text-[#0E5A3B]">
              <TourIcon className="h-7 w-7" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-extrabold text-[#0E5A3B]">
                {t(currentTour.titleBn, currentTour.titleEn)}
              </h3>
              <p className="mt-1 text-sm text-[#17231C]">
                {t(currentTour.descBn, currentTour.descEn)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setTourStep((prev) => (prev + 1) % tourSteps.length)}
              className="rounded-xl bg-[#D96B27] px-4 py-2 text-sm font-bold text-white"
            >
              {t('পরবর্তী ধাপ →', 'Next Step →')}
            </button>
          </div>
        </section>

        {/* Quick Links to All Public Routes */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['/presentation', 'প্রেজেন্টেশন ডেক', 'Product Presentation', 'Interactive slide deck'],
            ['/pitchdeck', 'ইনভেস্টর পিচ ডেক', 'Investor Pitch Deck', 'Market, moat & traction'],
            ['/architecture', 'সিস্টেম আর্কিটেকচার', 'System Architecture', 'Multi-agent & sequence diagrams'],
            ['/prompt', 'PRD ও বিল্ড প্রম্পট', 'PRD / Build Prompt', 'Copyable product specification'],
          ].map(([to, bn, en, sub]) => (
            <Link
              key={to}
              to={to}
              className="rounded-2xl border border-[#E2DDD5] bg-white p-4 shadow-sm transition hover:border-[#0E5A3B]"
            >
              <Bot className="h-5 w-5 text-[#0E5A3B]" />
              <h3 className="mt-2 font-bold text-[#17231C]">{t(bn, en)}</h3>
              <p className="text-xs text-[#52635A]">{sub}</p>
            </Link>
          ))}
        </section>
      </main>
    </div>
  );
};
