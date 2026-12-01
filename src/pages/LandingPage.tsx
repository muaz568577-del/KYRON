import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  CreditCard,
  Globe,
  Layers,
  Lock,
  MessageSquare,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { TopNavBar } from '../components/layout/TopNavBar';
import { SimulatedBadge } from '../components/ui/Badges';
import { useKyron } from '../context/KyronContext';
import { bi } from '../i18n/translations';

const TOUR_STEPS = [
  {
    step: 1,
    tab: 'inbox',
    titleBn: '১. চ্যাট বা লাইভ কমেন্ট আসে (বাংলা/বাংলিশ)',
    titleEn: '1. Chaotic Banglish Chat Arrives',
    descBn: '"Vai 1ta Jamdani saree maroon pathan Mirpur 10 Dhaka bkash TrxID BK9X4M2P8Q" — WhatsApp, Messenger বা FB Comment থেকে।',
    descEn: '"Vai 1ta Jamdani saree maroon pathan Mirpur 10 Dhaka bkash TrxID BK9X4M2P8Q" arrives from WhatsApp, Messenger, or FB Comment.',
  },
  {
    step: 2,
    tab: 'inbox',
    titleBn: '২. এআই অর্ডার পার্স ও কনফিডেন্স যাচাই',
    titleEn: '2. AI Parses Order + Confidence & Safety Check',
    descBn: 'অর্ডার পার্সার পণ্য, ভ্যারিয়েন্ট, জেলা ও TrxID বের করে; অস্পষ্ট বা প্রম্পট-ইনজেকশন হলে মানব রিভিউতে পাঠায়।',
    descEn: 'Order Parser extracts items, variants, district & TrxID; routes low-confidence or prompt-injection attempts to human review.',
  },
  {
    step: 3,
    tab: 'approvals',
    titleBn: '৩. সেলারের ১-ট্যাপ অনুমোদন ও স্টক রিজার্ভ',
    titleEn: '3. Seller 1-Tap Approval & Atomic Stock Reserve',
    descBn: 'অ্যাপ্রুভ করলে স্টক রিজার্ভ হয়, ডাবল-সেলিং বন্ধ থাকে এবং পেমেন্ট-শিপিং ধাপে এগোয়।',
    descEn: 'Approving locks stock atomically to prevent overselling and generates payment & shipping records.',
  },
  {
    step: 4,
    tab: 'payments',
    titleBn: '৪. বিকাশ/নগদ TrxID রিকনসিলিয়েশন ও কুরিয়ার বুকিং',
    titleEn: '4. TrxID Match, Suggest-Only Risk & Courier Dispatch',
    descBn: 'ডুপ্লিকেট বা গরমিল ধরে দেয়; পাঠাও/স্টেডফাস্ট/রেডএক্স বুক করে এবং হ্যাশ-চেইনড অডিট লগ লেখে।',
    descEn: 'Detects duplicate/mismatched TrxIDs, scores COD risk (suggest-only), dispatches courier (SIMULATED), and logs hash-chained audit.',
  },
];

export const LandingPage: React.FC = () => {
  const { language, setPersona, dataSaver } = useKyron();
  const navigate = useNavigate();
  const [activeTour, setActiveTour] = useState(0);

  const launchPersona = (role: 'seller' | 'reseller' | 'admin', targetPath: string) => {
    setPersona(role);
    navigate(targetPath);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      <TopNavBar darkHero />

      {/* Futuristic 4K Hero Section using PRD Section 12 Generated Background */}
      <section className="relative overflow-hidden bg-[#030712] text-white">
        {!dataSaver && (
          <img
            src="/images/kyron-hero-bg.jpg"
            alt={bi('কাইরন গ্লোবাল এআই সোশ্যাল কমার্স হিরো ভিজ্যুয়াল', 'KYRON futuristic AI social commerce background', language)}
            loading="eager"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-70"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#07111F]/80 via-[#030712]/70 to-[#030712]/95" />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-cyan-400/30 bg-[#07111F]/80 px-4 py-1.5 text-xs font-semibold text-[#EAFBFF] backdrop-blur">
              <Sparkles className="h-4 w-4 text-[#00D9FF]" />
              <span>
                {bi(
                  'বাংলাদেশি হোম-বেসড ফেসবুক সেলারদের এআই অপারেশন কো-পাইলট',
                  'AI Operations Co-Pilot for Bangladeshi Home-Based Social Sellers',
                  language
                )}
              </span>
            </div>

            <h1 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight text-[#EAFBFF] sm:text-5xl">
              {bi(
                'এলোমেলো চ্যাট ও লাইভ কমেন্ট থেকে এক ট্যাপে নিশ্চিত অর্ডার, স্টক ও ডেলিভারি',
                'Turn Chaotic Bangla & Banglish Chats into Tracked, Delivered & Paid Orders',
                language
              )}
            </h1>

            <p className="mt-4 text-base text-slate-200 sm:text-lg">
              {bi(
                'হোয়াটসঅ্যাপ, মেসেঞ্জার ও ফেসবুক লাইভ কমেন্টের অর্ডার এআই খসড়া করে — আর প্রতিটি অর্থ, স্টক ও অনুমোদন সিদ্ধান্ত নেন আপনি এক হাতে, বাংলা ও ইংরেজিতে।',
                'AI drafts repetitive order parsing, bKash/Nagad TrxID matching, and bilingual replies; the seller approves every decision that matters — one-handed, on any Android phone.',
                language
              )}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/app"
                className="touch-target inline-flex items-center gap-2 rounded-2xl bg-orange-600 px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-orange-950/40 hover:bg-orange-500"
              >
                {bi('সেলার ওয়ার্কস্পেস খুলুন', 'Launch Seller Workspace', language)}
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                to="/pitchdeck"
                className="touch-target inline-flex items-center gap-2 rounded-2xl border border-cyan-400/40 bg-[#07111F]/80 px-6 py-3.5 text-base font-bold text-[#EAFBFF] backdrop-blur hover:bg-white/10"
              >
                {bi('পিচ ডেক ও আর্কিটেকচার', 'Pitch Deck & Demo', language)}
              </Link>
            </div>

            {/* Instant Persona Quick-Switchers (No Login Wall) */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="text-slate-300">{bi('লগইন ছাড়াই পরীক্ষা করুন:', 'Instant Role Demo (No Login Wall):', language)}</span>
              <button
                type="button"
                onClick={() => launchPersona('seller', '/app')}
                className="min-h-[38px] rounded-xl border border-emerald-400/40 bg-emerald-900/60 px-3 py-1.5 font-bold text-emerald-100 hover:bg-emerald-800"
              >
                {bi('সেলার হিসেবে (/app)', 'As Seller (/app)', language)}
              </button>
              <button
                type="button"
                onClick={() => launchPersona('reseller', '/app?tab=resellers')}
                className="min-h-[38px] rounded-xl border border-cyan-400/40 bg-cyan-950/60 px-3 py-1.5 font-bold text-cyan-100 hover:bg-cyan-900"
              >
                {bi('রিসেলার হিসেবে', 'As Reseller', language)}
              </button>
              <button
                type="button"
                onClick={() => launchPersona('admin', '/admin')}
                className="min-h-[38px] rounded-xl border border-amber-400/40 bg-amber-950/60 px-3 py-1.5 font-bold text-amber-100 hover:bg-amber-900"
              >
                {bi('অ্যাডমিন হিসেবে (/admin)', 'As Admin (/admin)', language)}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Radical Honesty & Seeded Metrics Strip */}
      <section className="border-b border-emerald-900/10 bg-white py-8">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 sm:grid-cols-3 lg:grid-cols-6 lg:px-6">
          {[
            { num: '25', bn: 'বাংলাদেশি পণ্য', en: 'Seeded Products' },
            { num: '30', bn: 'সিআরএম গ্রাহক', en: 'CRM Customers' },
            { num: '60', bn: 'ট্র্যাকড অর্ডার', en: 'Tracked Orders' },
            { num: '40', bn: 'বাংলিশ চ্যাট', en: 'Banglish Chats' },
            { num: '20', bn: 'পার্সার টেস্ট কেস', en: 'Parser Test Suite' },
            { num: '10', bn: 'এআই এজেন্ট', en: 'AI Agents' },
          ].map((stat) => (
            <div key={stat.en} className="rounded-2xl border border-slate-100 bg-[#FAF9F6] p-4 text-center">
              <div className="text-2xl font-extrabold text-emerald-800">{stat.num}</div>
              <div className="mt-1 text-xs font-bold text-slate-700">{bi(stat.bn, stat.en, language)}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Guided Tour */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              {bi('গাইডেড ট্যুর: ১টি পূর্ণ অর্ডার ফ্লো দেখুন', 'Guided Tour: End-to-End Order Flow', language)}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {bi(
                'মেসেজ → এআই পার্সড অর্ডার → অনুমোদন → স্টক রিজার্ভ → পেমেন্ট → শিপিং → অডিট এন্ট্রি',
                'Message -> Parsed Order -> Approval -> Stock Reserved -> Payment -> Shipping -> Audit Entry',
                language
              )}
            </p>
          </div>
          <SimulatedBadge label={bi('সকল বাহ্যিক গেটওয়ে সিমুলেটেড', 'All External Gateways SIMULATED', language)} />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-5">
            {TOUR_STEPS.map((s, idx) => (
              <button
                key={s.step}
                type="button"
                onClick={() => setActiveTour(idx)}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  activeTour === idx
                    ? 'border-emerald-800 bg-emerald-900 text-white shadow-md'
                    : 'border-slate-200 bg-white text-slate-900 hover:border-emerald-300'
                }`}
              >
                <div className="font-bold">{bi(s.titleBn, s.titleEn, language)}</div>
                <p className={`mt-1 text-xs ${activeTour === idx ? 'text-emerald-100' : 'text-slate-600'}`}>
                  {bi(s.descBn, s.descEn, language)}
                </p>
              </button>
            ))}
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm lg:col-span-7">
            <div>
              <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-900">
                {bi(`ধাপ ${TOUR_STEPS[activeTour].step} / ৪`, `Step ${TOUR_STEPS[activeTour].step} of 4`, language)}
              </span>
              <h3 className="mt-3 text-xl font-extrabold text-slate-900">
                {bi(TOUR_STEPS[activeTour].titleBn, TOUR_STEPS[activeTour].titleEn, language)}
              </h3>
              <p className="mt-2 text-base text-slate-700">
                {bi(TOUR_STEPS[activeTour].descBn, TOUR_STEPS[activeTour].descEn, language)}
              </p>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-[#FAF9F6] p-3 text-xs">
                  <b className="text-emerald-900">{bi('গ্যারান্টি:', 'Guardrail:', language)}</b>{' '}
                  {bi(
                    'অর্থ, রিফান্ড, ব্লকিং ও বাল্ক মেসেজে মানব অনুমোদন বাধ্যতামূলক।',
                    'Human-in-the-loop required for money, refunds, blocking & mass messages.',
                    language
                  )}
                </div>
                <div className="rounded-xl bg-[#FAF9F6] p-3 text-xs">
                  <b className="text-emerald-900">{bi('নিরাপত্তা:', 'Security:', language)}</b>{' '}
                  {bi(
                    'গ্রাহকের মেসেজ সবসময় অবিশ্বস্ত ডেটা; প্রম্পট-ইনজেকশন স্বয়ংক্রিয়ভাবে ব্লক হয়।',
                    'Buyer messages are untrusted data; prompt-injection is neutralized.',
                    language
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <Link
                to={`/app?tab=${TOUR_STEPS[activeTour].tab}`}
                className="touch-target inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
              >
                {bi('এই ধাপটি লাইভ দেখুন', 'Open Live Module', language)}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/audit" className="text-sm font-bold text-orange-700 hover:underline">
                {bi('হ্যাশ-চেইনড অডিট লগ দেখুন →', 'Inspect Hash-Chained Audit →', language)}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities & All Public Routes */}
      <section className="border-t border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-2xl font-extrabold text-slate-900">
            {bi('প্ল্যাটফর্মের সকল মডিউল ও গভর্ন্যান্স পেজ', 'Platform Modules & Governance Pages', language)}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: MessageSquare, to: '/app?tab=inbox', titleBn: 'অর্ডার ইনবক্স ও পার্সার', titleEn: 'Order Inbox & Parser', descBn: 'হোয়াটসঅ্যাপ/মেসেঞ্জার/কমেন্ট থেকে অর্ডার পার্সিং', descEn: 'Banglish NLP parser + Approval Cards' },
              { icon: PackageCheck, to: '/app?tab=inventory', titleBn: 'ইনভেন্টরি ও লাইভ সেল', titleEn: 'Inventory & Live Selling', descBn: 'অটো স্টক রিজার্ভ ও ওভারসেল সুরক্ষা', descEn: 'Atomic stock reserve + live comment lock' },
              { icon: CreditCard, to: '/app?tab=payments', titleBn: 'পেমেন্ট ও কুরিয়ার ঝুঁকি', titleEn: 'Payments & COD Risk', descBn: 'TrxID ম্যাচিং ও সাজেস্ট-অনলি ঝুঁকি স্কোর', descEn: 'TrxID reconciliation + Pathao/Steadfast/RedX' },
              { icon: Bot, to: '/app?tab=agents', titleBn: 'এজেন্ট ও ২০-টেস্ট স্যুট', titleEn: 'Agents & 20-Test Eval', descBn: '১০টি এজেন্ট + প্রমাণিত পার্সার নির্ভুলতা', descEn: '10 agents + live 20-message accuracy suite' },
              { icon: ShieldCheck, to: '/security', titleBn: 'নিরাপত্তা ও RBAC (/security)', titleEn: 'Security & RBAC (/security)', descBn: 'প্রোডাকশন OTP, RLS ও প্রম্পট-ইনজেকশন প্রতিরক্ষা', descEn: 'Production OTP, RLS & threat model' },
              { icon: Layers, to: '/architecture', titleBn: 'আর্কিটেকচার (/architecture)', titleEn: 'Architecture (/architecture)', descBn: 'সিস্টেম, এজেন্ট ও সিকোয়েন্স ডায়াগ্রাম', descEn: 'System, multi-agent & sequence diagrams' },
              { icon: Lock, to: '/audit', titleBn: 'হ্যাশ-চেইনড অডিট (/audit)', titleEn: 'Hash-Chained Audit (/audit)', descBn: 'টেম্পার-প্রুফ লগ ও ইন্টেগ্রিটি যাচাই', descEn: 'Append-only hash chain with live verify' },
              { icon: Globe, to: '/admin', titleBn: 'অ্যাডমিন ও রেডিনেস (/admin)', titleEn: 'Admin & Readiness (/admin)', descBn: 'ফিচার ফ্ল্যাগ, রোল ম্যাট্রিক্স ও চেকলিস্ট', descEn: 'Flags, RBAC matrix & green readiness checklist' },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.to}
                  to={card.to}
                  className="rounded-2xl border border-slate-200 bg-[#FAF9F6] p-4 transition hover:border-emerald-600 hover:bg-white hover:shadow-sm"
                >
                  <Icon className="h-6 w-6 text-emerald-800" />
                  <h3 className="mt-2.5 font-bold text-slate-900">{bi(card.titleBn, card.titleEn, language)}</h3>
                  <p className="mt-1 text-xs text-slate-600">{bi(card.descBn, card.descEn, language)}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
