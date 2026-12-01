import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  FileText,
  Presentation,
} from 'lucide-react';
import { TopNavBar } from '../components/layout/TopNavBar';
import { useKyron } from '../context/KyronContext';
import { bi } from '../i18n/translations';

interface SlideItem {
  tagBn: string;
  tagEn: string;
  titleBn: string;
  titleEn: string;
  bulletsBn: string[];
  bulletsEn: string[];
  highlightBn: string;
  highlightEn: string;
}

const PRESENTATION_SLIDES: SlideItem[] = [
  {
    tagBn: 'স্লাইড ১ / ৬ · ভিশন',
    tagEn: 'Slide 1 / 6 · Product Overview',
    titleBn: 'KYRON — বাংলাদেশি হোম-বেসড সেলারদের এআই অপারেশন কো-পাইলট',
    titleEn: 'KYRON — AI Operations Co-Pilot for Bangladeshi Social Sellers',
    bulletsBn: [
      'হোয়াটসঅ্যাপ, মেসেঞ্জার, ফেসবুক কমেন্ট ও লাইভ থেকে স্বয়ংক্রিয় অর্ডার পার্সিং',
      'এআই খসড়া করে — আর প্রতিটি অর্থ, স্টক ও অনুমোদনে সেলারের ১-ট্যাপ নিয়ন্ত্রণ',
      'ডিফল্ট বাংলা ও ইংরেজি টগল, ৩৬০ পিক্সেল মোবাইল-ফার্স্ট, ডেটা-সেভার মোড',
    ],
    bulletsEn: [
      'Parses messy Bangla, Banglish & English chats into structured orders',
      'AI drafts repetitive work; seller approves every decision that matters',
      'Bangla-first bilingual UI, 360px one-handed mobile layout, Data-Saver mode',
    ],
    highlightBn: 'লক্ষ্য: এক হাতে, নিজের ভাষায় পুরো দিনের ব্যবসা পরিচালনা।',
    highlightEn: 'Definition of success: Run a full day of orders, stock & delivery one-handed.',
  },
  {
    tagBn: 'স্লাইড ২ / ৬ · সমস্যার গভীরতা',
    tagEn: 'Slide 2 / 6 · The Problem',
    titleBn: 'প্রতিদিন নীরবে যেভাবে লাভ হারাচ্ছেন ক্ষুদ্র উদ্যোক্তারা',
    titleEn: 'Hidden Operational Leaks for Home-Based Facebook Sellers',
    bulletsBn: [
      'এলোমেলো বাংলিশ চ্যাটে অর্ডার মিস হওয়া ও হিসাব হারানো',
      'লাইভ সেলের সময় একই পণ্যে একাধিক ক্রেতাকে ডাবল-সেলিং',
      'ম্যানুয়াল বিকাশ/নগদ TrxID মিলানো ও ভুয়া COD রিটার্নের ক্ষতি',
    ],
    bulletsEn: [
      'Missed orders buried inside chaotic Messenger/WhatsApp/Live threads',
      'Double-selling limited stock during fast-moving Facebook Lives',
      'Manual bKash/Nagad TrxID matching & unflagged fake-COD return losses',
    ],
    highlightBn: 'সমাধান: মেসেজ → পার্স → অ্যাপ্রুভাল → রিজার্ভ → পেমেন্ট → শিপিং এক অ্যাপে।',
    highlightEn: 'Solution: Message -> Parse -> Approval -> Stock Reserve -> Payment -> Shipping.',
  },
  {
    tagBn: 'স্লাইড ৩ / ৬ · ১২টি মূল মডিউল',
    tagEn: 'Slide 3 / 6 · 12 Core Seller Modules',
    titleBn: 'সেলার ওয়ার্কস্পেস (/app) — পূর্ণাঙ্গ অপারেশন স্যুট',
    titleEn: 'Seller Workspace (/app) — End-to-End Operations Suite',
    bulletsBn: [
      'ইউনিফাইড অর্ডার ইনবক্স + Approval Card প্যাটার্ন + ওভারসেল সুরক্ষিত ইনভেন্টরি',
      'সিমুলেটেড বিকাশ/নগদ TrxID রিকনসিলিয়েশন ও পাঠাও/স্টেডফাস্ট/রেডএক্স বুকিং',
      'AI পোস্ট স্টুডিও, লাইভ সেলিং FIFO লক, CRM, রিসেলার পোর্টাল ও গ্রোথ কোচ',
    ],
    bulletsEn: [
      'Unified Order Inbox + Approval Cards + Atomic Oversell-Protected Inventory',
      'Simulated bKash/Nagad TrxID reconciliation & Pathao/Steadfast/RedX dispatch',
      'AI Post Studio, Live Selling FIFO lock, CRM, 5/8/12% Reseller Tiers & Growth Coach',
    ],
    highlightBn: 'সিড ডেটা: ২৫ পণ্য, ৩০ গ্রাহক, ৬০ অর্ডার, ৮ রিসেলার, ৩ লাইভ, ৪০ চ্যাট।',
    highlightEn: 'Seeded: 25 products, 30 customers, 60 orders, 8 resellers, 3 lives, 40 chats.',
  },
  {
    tagBn: 'স্লাইড ৪ / ৬ · মাল্টি-এজেন্ট এআই',
    tagEn: 'Slide 4 / 6 · Multi-Agent & Responsible AI',
    titleBn: '১ অর্কেস্ট্রেটর + ৯ সাব-এজেন্ট ও প্রমাণিত মূল্যায়ন',
    titleEn: '1 Orchestrator + 9 Sub-Agents with Demonstrated Evaluation',
    bulletsBn: [
      '২০-মেসেজ পার্সার টেস্ট স্যুটে সরাসরি নির্ভুলতা যাচাই (কখনোই অন্ধ অনুমান নয়)',
      'সাজেস্ট-অনলি COD ঝুঁকি স্কোর: ধর্ম, লিঙ্গ বা জাতিগত তথ্য সম্পূর্ণ বর্জিত',
      'গ্রাহক মেসেজ অবিশ্বস্ত ডেটা — প্রম্পট-ইনজেকশন স্বয়ংক্রিয়ভাবে ব্লক হয়',
    ],
    bulletsEn: [
      'Live 20-message Parser Test Suite & AI Evaluation Panel (accuracy, override rate)',
      'Suggest-only fake-order risk score excluding religion, gender & ethnicity',
      'Strict prompt-injection boundary treating buyer chats strictly as untrusted data',
    ],
    highlightBn: 'কাস্টমার কেয়ার শুধু নলেজ বেস থেকে সূত্রসহ উত্তর দেয়; না জানলে এসকালেট করে।',
    highlightEn: 'Customer Care cites Knowledge Base docs and refuses to guess outside them.',
  },
  {
    tagBn: 'স্লাইড ৫ / ৬ · নিরাপত্তা ও অডিট',
    tagEn: 'Slide 5 / 6 · Security, Privacy & Audit',
    titleBn: 'র‍্যাডিক্যাল অনেস্টি ও ক্রিপ্টোগ্রাফিক অডিট চেইন',
    titleEn: 'Radical Honesty & Hash-Chained Audit Trail',
    bulletsBn: [
      'লগইন ছাড়াই উন্মুক্ত ডেমো (Seller / Reseller / Admin পার্সোনা স্যুইচার)',
      'অ্যাডমিন ও রিসেলার ভূমিকায় গ্রাহকের ফোন ও ঠিকানা স্বয়ংক্রিয়ভাবে মাস্ক হয়',
      'প্রতিটি গুরুত্বপূর্ণ পরিবর্তনে হ্যাশ-চেইনড অডিট এন্ট্রি ও ইন্টেগ্রিটি ভেরিফায়ার',
    ],
    bulletsEn: [
      'Zero login wall in demo; /security documents production OTP + RBAC + RLS',
      'Automatic PII masking for Reseller & Admin personas; consent-gated broadcasts',
      'Append-only hash-chained audit log (/audit) with one-click integrity check',
    ],
    highlightBn: 'সকল বাহ্যিক গেটওয়ে স্পষ্টভাবে SIMULATED — কোনো ভুয়া দাবি নেই।',
    highlightEn: 'Every external integration is transparently labelled SIMULATED.',
  },
  {
    tagBn: 'স্লাইড ৬ / ৬ · প্রোডাকশন রোডম্যাপ',
    tagEn: 'Slide 6 / 6 · Production Path',
    titleBn: 'ডেমো থেকে বাংলাদেশ-ভিত্তিক প্রোডাকশন স্থাপনায় যাত্রা',
    titleEn: 'Path from Interactive Demo to Bangladesh-Resident Production',
    bulletsBn: [
      'ধাপ ১: Meta Cloud API ও হোয়াটসঅ্যাপ ওয়েবহুক সংযোগ',
      'ধাপ ২: বিকাশ টোকেনাইজড চেকআউট ও পাঠাও/স্টেডফাস্ট লাইভ কুরিয়ার এপিআই',
      'ধাপ ৩: ঢাকা টায়ার-৩ ডেটা সেন্টারে বাংলাদেশ-ভিত্তিক ডেটা রেসিডেন্সি',
    ],
    bulletsEn: [
      'Phase 1: Connect Meta Messenger, FB Live & WhatsApp Cloud webhooks',
      'Phase 2: Plug in tokenized bKash/Nagad & live Pathao/Steadfast/RedX adapters',
      'Phase 3: Deploy Postgres + RLS on Bangladesh-resident hosting with SMS OTP',
    ],
    highlightBn: '/app ও /admin ভিজিট করে এন্ড-টু-এন্ড অর্ডার ফ্লো এখনই চালিয়ে দেখুন।',
    highlightEn: 'Try the full end-to-end order flow live inside /app right now.',
  },
];

const PITCH_SLIDES: SlideItem[] = [
  {
    tagBn: 'পিচ ১ / ৬ · বাজার সুযোগ',
    tagEn: 'Pitch 1 / 6 · Market Opportunity',
    titleBn: 'বাংলাদেশের এফ-কমার্স বিপ্লব: লক্ষ লক্ষ ক্ষুদ্র উদ্যোক্তা',
    titleEn: "Bangladesh's F-Commerce Economy: Millions of Home Sellers",
    bulletsBn: [
      '৫,০০,০০০+ সক্রিয় ফেসবুক পেজ ও হোম-বেসড উদ্যোক্তা (বড় অংশ নারী উদ্যোক্তা)',
      'দৈনিক ৫০–৫০০ মেসেজ ম্যানেজ করতে হিমশিম, অথচ ইআরপি বা ইংরেজি ড্যাশবোর্ড জটিল',
      'মোবাইল-ফার্স্ট বাংলা ইন্টারফেসই একমাত্র বাস্তবসম্মত প্রবেশদ্বার',
    ],
    bulletsEn: [
      'Hundreds of thousands of active Facebook pages & home-based women entrepreneurs',
      'Overwhelmed by 50–500 daily Banglish chats; traditional English ERPs fail them',
      'Low-bandwidth, Bangla-first mobile operations co-pilot unlocks immediate adoption',
    ],
    highlightBn: 'বিচ-হেড: ঢাকা ও চট্টগ্রামের ফ্যাশন, ক্রাফট ও ঘরোয়া খাবার বিক্রেতা।',
    highlightEn: 'Beachhead: Apparel, handloom craft & homemade food sellers across BD.',
  },
  {
    tagBn: 'পিচ ২ / ৬ · কেন KYRON',
    tagEn: 'Pitch 2 / 6 · Why KYRON Wins',
    titleBn: 'চ্যাটবট নয় — মানব-নিয়ন্ত্রিত অপারেশন ও রিসেলার ইঞ্জিন',
    titleEn: 'Not Another Blind Chatbot — Human-Controlled Ops + Reseller Engine',
    bulletsBn: [
      'সাধারণ বট ভুল দাম বলে বা অর্ডার নষ্ট করে; KYRON Approval Card দেয়',
      'লাইভ সেলিং FIFO স্টক লক এবং রিসেলার নেটওয়ার্ক (৫/৮/১২%) বিল্ট-ইন',
      'বাংলিশ অর্ডার পার্সিং + বিকাশ TrxID + কুরিয়ার ঝুঁকি স্কোরিং এক প্ল্যাটফর্মে',
    ],
    bulletsEn: [
      'Blind chatbots hallucinate prices; KYRON enforces 1-tap Approval Cards',
      'Built-in Live Selling FIFO stock lock + 5/8/12% Reseller commission portal',
      'Unifies Banglish parsing, TrxID matching & suggest-only COD risk scoring',
    ],
    highlightBn: 'বিশ্বাস + নিয়ন্ত্রণ + বাংলা ভাষা = দ্রুত দৈনন্দিন ব্যবহার।',
    highlightEn: 'Trust + Human Control + Bangla-First UX = Daily Seller Retention.',
  },
  {
    tagBn: 'পিচ ৩ / ৬ · বিজনেস মডেল',
    tagEn: 'Pitch 3 / 6 · Business Model',
    titleBn: 'সহজ সাবস্ক্রিপশন ও রিসেলার গ্রোথ মডেল',
    titleEn: 'Accessible SaaS Tiers + Reseller Ecosystem Revenue',
    bulletsBn: [
      'স্টার্টার (ফ্রি / ৳২৯৯ মাসিক): অর্ডার ইনবক্স + ইনভেন্টরি + COD ট্র্যাকিং',
      'গ্রোথ (৳৭৯৯ মাসিক): লাইভ সেলিং মোড + এআই পোস্ট স্টুডিও + TrxID মিলানো',
      'প্রো ও রিসেলার (৳১,৪৯৯ মাসিক): মাল্টি-টিয়ার রিসেলার পোর্টাল ও অ্যানালিটিক্স',
    ],
    bulletsEn: [
      'Starter (Free / ৳299/mo): Unified Order Inbox + Inventory + COD tracking',
      'Growth (৳799/mo): Live Selling FIFO lock + AI Post Studio + TrxID matching',
      'Pro Reseller (৳1,499/mo): Reseller commission ledger, workflows & Growth Coach',
    ],
    highlightBn: 'মাসে মাত্র ২–৩টি মিসড বা ফেক-COD অর্ডার বাঁচলেই সাবস্ক্রিপশন খরচ উঠে আসে।',
    highlightEn: 'Saving just 2–3 missed or fake-COD orders per month pays for the plan.',
  },
  {
    tagBn: 'পিচ ৪ / ৬ · প্রযুক্তিগত প্রমাণ',
    tagEn: 'Pitch 4 / 6 · Live Product Proof',
    titleBn: 'কথার বদলে প্রমাণ: ২০-টেস্ট পার্সার স্যুট ও অডিট চেইন',
    titleEn: 'Demonstrated, Not Claimed: 20-Test Suite & Cryptographic Audit',
    bulletsBn: [
      '২৫ পণ্য, ৩০ গ্রাহক, ৬০ অর্ডার ও ৪০ বাংলিশ চ্যাটসহ সম্পূর্ণ কার্যকরী অ্যাপ',
      'সরাসরি পরীক্ষিত পার্সার নির্ভুলতা ও প্রম্পট-ইনজেকশন প্রতিরক্ষা',
      '/admin রেডিনেস চেকলিস্ট ও /audit হ্যাশ-চেইনড অখণ্ডতা যাচাই',
    ],
    bulletsEn: [
      'Fully seeded working product (25 SKUs, 60 orders, 40 Banglish threads)',
      'In-app 20-message Parser Test Suite & live prompt-injection firewall',
      '/admin Readiness Checklist & /audit tamper-evident log verification',
    ],
    highlightBn: 'কোনো লগইন ওয়াল নেই — বিনিয়োগকারী ও বিচারকরা এখনই সব রুট যাচাই করতে পারেন।',
    highlightEn: 'Zero login wall — stakeholders can test every workflow immediately.',
  },
];

const DeckViewer: React.FC<{ slides: SlideItem[]; headingBn: string; headingEn: string }> = ({
  slides,
  headingBn,
  headingEn,
}) => {
  const { language } = useKyron();
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setIdx((i) => Math.min(slides.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [slides.length]);

  const current = slides[idx];

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-12">
      <TopNavBar />
      <main className="mx-auto max-w-5xl space-y-6 px-4 pt-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900">
            <Presentation className="h-6 w-6 text-emerald-800" />
            {bi(headingBn, headingEn, language)}
          </h1>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
            {idx + 1} / {slides.length}
          </span>
        </div>

        <div className="rounded-3xl border border-emerald-900/15 bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 p-6 text-white shadow-xl sm:p-10">
          <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-emerald-100">
            {bi(current.tagBn, current.tagEn, language)}
          </span>
          <h2 className="mt-4 text-2xl font-extrabold leading-snug sm:text-3xl">
            {bi(current.titleBn, current.titleEn, language)}
          </h2>
          <ul className="mt-6 space-y-3 text-base text-emerald-50">
            {(language === 'bn' ? current.bulletsBn : current.bulletsEn).map((b, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-orange-400" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
          <div className="mt-8 rounded-2xl border border-white/15 bg-white/10 p-4 text-sm font-semibold text-amber-200">
            {bi(current.highlightBn, current.highlightEn, language)}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={idx === 0}
            onClick={() => setIdx((i) => Math.max(0, i - 1))}
            className="touch-target inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            {bi('পূর্ববর্তী', 'Previous', language)}
          </button>

          <div className="flex gap-1.5">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Slide ${i + 1}`}
                onClick={() => setIdx(i)}
                className={`min-h-[12px] h-3 rounded-full transition-all ${
                  i === idx ? 'w-8 bg-emerald-800' : 'w-3 bg-slate-300'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            disabled={idx === slides.length - 1}
            onClick={() => setIdx((i) => Math.min(slides.length - 1, i + 1))}
            className="touch-target inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-40"
          >
            {bi('পরবর্তী', 'Next', language)}
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </main>
    </div>
  );
};

export const PresentationPage: React.FC = () => (
  <DeckViewer
    slides={PRESENTATION_SLIDES}
    headingBn="প্ল্যাটফর্ম প্রেজেন্টেশন ডেক (/presentation)"
    headingEn="Platform Presentation Deck (/presentation)"
  />
);

export const PitchDeckPage: React.FC = () => (
  <DeckViewer
    slides={PITCH_SLIDES}
    headingBn="বিনিয়োগকারী পিচ ডেক (/pitchdeck)"
    headingEn="Investor Pitch Deck (/pitchdeck)"
  />
);

export const DocsPage: React.FC = () => {
  const { language } = useKyron();

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-12">
      <TopNavBar />
      <main className="mx-auto max-w-5xl space-y-6 px-4 pt-6 sm:px-6">
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900">
          <BookOpen className="h-6 w-6 text-emerald-800" />
          {bi('ডকুমেন্টেশন, ব্যবহার গাইড ও চেঞ্জলগ (/docs)', 'Documentation, Bilingual Guide & Changelog (/docs)', language)}
        </h1>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            {bi('১. README ও প্রোজেক্ট সারাংশ', '1. README & Project Overview', language)}
          </h2>
          <p className="mt-2 text-sm text-slate-700">
            {bi(
              'KYRON হলো বাংলাদেশি হোম-বেসড ফেসবুক, মেসেঞ্জার ও হোয়াটসঅ্যাপ বিক্রেতাদের জন্য তৈরি একটি দ্বিভাষিক (বাংলা ডিফল্ট + ইংরেজি) এআই অপারেশন কো-পাইলট। এটি লগইন ছাড়াই সব রুটে সরাসরি ব্যবহারযোগ্য এবং প্রতিটি বাহ্যিক গেটওয়ে স্পষ্টভাবে SIMULATED হিসেবে চিহ্নিত।',
              'KYRON is a bilingual (Bangla default + English) AI operations co-pilot for Bangladeshi home-based social sellers. All demo routes are publicly accessible without a login wall, and every external integration runs through clearly labelled SIMULATED adapters.',
              language
            )}
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            {bi('২. সেলারের এক-হাতের ব্যবহার গাইড (Bilingual User Guide)', '2. Seller One-Handed Quick Guide', language)}
          </h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-700">
            <li>
              {bi(
                'অর্ডার ইনবক্স (/app -> Order Inbox): হোয়াটসঅ্যাপ/মেসেঞ্জার/কমেন্ট থেকে আসা অর্ডার খসড়া দেখুন ও ১-ট্যাপে "অনুমোদন" চাপুন।',
                'Order Inbox (/app -> Order Inbox): Inspect parsed items, district, and confidence score, then tap Approve (or Edit) to reserve stock.',
                language
              )}
            </li>
            <li>
              {bi(
                'পেমেন্ট (/app -> Payments): ক্রেতার পাঠানো বিকাশ/নগদ TrxID পেস্ট করে যাচাই করুন — ডুপ্লিকেট বা টাকার গরমিল থাকলে সতর্কতা দেখাবে।',
                'Payments (/app -> Payments): Paste buyer bKash/Nagad TrxID to match against order total and flag duplicates or mismatches.',
                language
              )}
            </li>
            <li>
              {bi(
                'শিপিং (/app -> Shipping): ঝুঁকি স্কোর (সাজেস্ট-অনলি) দেখে পাঠাও, স্টেডফাস্ট বা রেডএক্স সিলেক্ট করে কনসাইনমেন্ট বুক করুন।',
                'Shipping (/app -> Shipping): Review suggest-only COD risk explanation, choose Pathao/Steadfast/RedX, and book simulated consignment.',
                language
              )}
            </li>
          </ol>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            {bi('৩. প্রোডাকশন ইন্টিগ্রেশন গাইড ও চেঞ্জলগ', '3. Integration Guide & Changelog', language)}
          </h2>
          <div className="mt-3 space-y-2 text-sm text-slate-700">
            <p>
              <b>External Adapters:</b> Replace `aiEngine.ts` and `KyronContext.tsx` simulated dispatch hooks with webhook endpoints for Meta Graph API (Messenger/Live), WhatsApp Cloud API, bKash Tokenized Checkout, Nagad Merchant, and Pathao/Steadfast/RedX REST APIs.
            </p>
            <div className="rounded-xl bg-[#FAF9F6] p-3 font-mono-code text-xs text-slate-700">
              <div>v1.0.0 (2026-12-01) — Full P0/P1/P2 build: 13 public routes, 17 workspace modules, 25 products, 30 customers, 60 orders, 8 resellers, 3 lives, 40 Banglish chats, 20-test parser suite, hash-chained audit log, 4K hero visual.</div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

const FULL_PRD_TEXT = `# KYRON — Product Requirements Document
AI Social Commerce Platform for Bangladeshi home-based Facebook sellers

1. Overview
- Problem: Messy chats, missed orders, double-selling, fake COD orders, manual payment checks and poor record-keeping on Facebook/Messenger/WhatsApp.
- Solution: KYRON is a bilingual (Bangla default + English) AI operations co-pilot. AI drafts repetitive work; seller approves every decision that matters.
- No login wall: Role simulation via Seller / Reseller / Admin persona switcher. /security documents OTP + RBAC + RLS.
- Radical honesty: WhatsApp, Messenger, bKash, Nagad, Pathao, Steadfast, RedX are clearly labelled SIMULATED adapters.
- Seeded data: 25 products, 30 customers, 60 orders, 8 resellers, 3 live sessions, 40 bilingual/Banglish conversations, 20-message Parser Test Suite.

2. Public Routes
/ · /app · /demo-user · /demo-admin · /admin · /data · /security · /architecture · /presentation · /pitchdeck · /audit · /docs · /prompt

3. Core Feature Modules (/app)
1. Dashboard · 2. Unified Order Inbox + AI Order Parser · 3. Inventory · 4. Payment Tracking (TrxID) · 5. Shipping Coordination + Suggest-Only Risk Score · 6. AI Post Studio · 7. Live Selling Mode · 8. Customer Messaging (KB-grounded) · 9. Customer CRM · 10. Reseller Management (5/8/12%) · 11. Reports + CSV Export · 12. Growth Coach · + Agents/Evaluation, Memory, Knowledge Base, 8 Workflows, Approval Center.

4. Responsible AI & Non-Functional Requirements
- Human-in-the-loop for money, refunds, blocking, and mass messaging.
- Fairness: risk scoring excludes religion, gender, ethnicity; suggest-only, never auto-blocking.
- Prompt-injection defense: buyer messages treated strictly as untrusted data.
- Responsive 360px-1920px (no horizontal overflow), >=16px body text, >=48px touch targets, Data-Saver mode, Noto Sans Bengali font, ৳ currency.`;

export const PromptPage: React.FC = () => {
  const { language } = useKyron();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(FULL_PRD_TEXT);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-12">
      <TopNavBar />
      <main className="mx-auto max-w-4xl space-y-5 px-4 pt-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900">
            <FileText className="h-6 w-6 text-emerald-800" />
            {bi('পিআরডি ও বিল্ড প্রম্পট (/prompt)', 'PRD & Build Prompt (/prompt)', language)}
          </h1>
          <button
            type="button"
            onClick={handleCopy}
            className="touch-target inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2 text-sm font-bold text-white hover:bg-orange-700"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? bi('কপি হয়েছে!', 'Copied!', language) : bi('প্রম্পট কপি করুন', 'Copy PRD / Prompt', language)}
          </button>
        </div>

        <pre className="whitespace-pre-wrap rounded-2xl border border-slate-200 bg-slate-900 p-5 font-mono-code text-xs leading-relaxed text-emerald-100 shadow-sm">
          {FULL_PRD_TEXT}
        </pre>
      </main>
    </div>
  );
};
