import React, { useState } from 'react';
import { BookOpen, Copy, Check } from 'lucide-react';
import { TopNav } from '../components/TopNav';
import { useKyron } from '../context/KyronContext';

const PRD_TEXT = `KYRON — Product Requirements Document
AI Social Commerce Platform for Bangladeshi home-based Facebook sellers
1. Overview: AI operations co-pilot turning chaotic chat & live-comment orders into structured, tracked, delivered and paid orders in Bangla & English.
2. Principles: No login wall (Seller/Reseller/Admin persona switcher), Bilingual by default (বাংলা + EN, ৳), Radical honesty (all external adapters clearly labelled SIMULATED), Seeded realistic data (25 products, 30 customers, 60 orders, 8 resellers, 3 live sessions, 40 Banglish chats).
3. Modules: Dashboard, Unified Order Inbox + Banglish Parser, Approval Center, Inventory, Payment Reconciliation, Shipping & Suggest-Only Risk Score, AI Post Studio, Live Selling Mode, Customer Messaging (KB-grounded) & CRM, Resellers, Reports (CSV), Growth Coach, Multi-Agent System (10 agents) + Memory + Knowledge Base + 8 Workflows + 20-Message Parser Test Suite.
4. Governance: /admin (Readiness Checklist), /data (ERD & exports), /security (OTP+RBAC+RLS, prompt-injection defense), /audit (hash-chained log), /architecture, /presentation, /pitchdeck, /docs, /prompt.`;

export const DocsPage: React.FC = () => {
  const { t } = useKyron();

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <TopNav />
      <main className="mx-auto max-w-[1000px] space-y-6 px-4 py-6 sm:px-6">
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#17231C]">
          <BookOpen className="h-6 w-6 text-[#0E5A3B]" />
          {t('ডকুমেন্টেশন, ইউজার গাইড ও ইন্টিগ্রেশন', 'Documentation, User Guide & Integration')}
        </h1>

        <section className="rounded-2xl border border-[#E2DDD5] bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-[#0E5A3B]">
            {t('দ্রুত শুরু গাইড (বাংলা / English)', 'Quick Start User Guide')}
          </h2>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm text-[#17231C]">
            <li>Open <strong>/app</strong> → <strong>Order Inbox</strong> and tap <strong>Approve</strong> on any Banglish order draft.</li>
            <li>Verify stock reservation automatically updated in <strong>Inventory</strong>.</li>
            <li>Go to <strong>Payments</strong> and match a TrxID (e.g. <code>TRX99812BD</code>).</li>
            <li>Open <strong>Shipping</strong>, review the suggest-only Risk Score, and dispatch via SIMULATED Pathao/Steadfast/RedX.</li>
            <li>Check <strong>/audit</strong> and click <strong>Verify Hash-Chain Integrity</strong> to confirm tamper-evident logging.</li>
          </ol>
        </section>

        <section className="rounded-2xl border border-[#E2DDD5] bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-[#0E5A3B]">
            {t('সিমুলেটেড থেকে রিয়েল ইন্টিগ্রেশন গাইড', 'Simulated-to-Real Integration Guide')}
          </h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-[#17231C]">
            <li><strong>WhatsApp / Messenger:</strong> Replace simulated inbox adapter with Meta Graph & WhatsApp Cloud API webhooks.</li>
            <li><strong>bKash / Nagad:</strong> Connect merchant payment webhook / queryPayment API for live TrxID verification.</li>
            <li><strong>Pathao / Steadfast / RedX:</strong> Swap simulated dispatchers with official courier REST APIs for consignment creation.</li>
          </ul>
        </section>

        <section className="rounded-2xl border border-[#E2DDD5] bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-[#17231C]">Changelog — v1.0.0</h2>
          <p className="mt-1 text-sm text-[#52635A]">
            Initial complete release covering P0, P1, and P2 modules, 10 AI agents, 20-message Parser Test Suite, hash-chained audit log, and full bilingual Bangla/English UI.
          </p>
        </section>
      </main>
    </div>
  );
};

export const PromptPage: React.FC = () => {
  const { t } = useKyron();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(PRD_TEXT);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <TopNav />
      <main className="mx-auto max-w-[960px] space-y-4 px-4 py-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-extrabold text-[#17231C]">
            {t('KYRON PRD ও বিল্ড প্রম্পট', 'KYRON PRD & Build Prompt')}
          </h1>
          <button
            type="button"
            onClick={handleCopy}
            className="touch-target inline-flex items-center gap-2 rounded-xl bg-[#0E5A3B] px-4 py-2 text-sm font-bold text-white"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? t('কপি হয়েছে!', 'Copied!') : t('প্রম্পট কপি করুন', 'Copy PRD')}
          </button>
        </div>

        <pre className="whitespace-pre-wrap rounded-2xl border border-[#E2DDD5] bg-white p-5 font-mono text-xs leading-relaxed text-[#17231C] shadow-sm sm:text-sm">
          {PRD_TEXT}
        </pre>
      </main>
    </div>
  );
};
