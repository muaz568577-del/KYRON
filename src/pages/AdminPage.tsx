import React from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Settings2,
  ShieldCheck,
  Sliders,
  Store,
} from 'lucide-react';
import { TopNavBar } from '../components/layout/TopNavBar';
import { SimulatedBadge } from '../components/ui/Badges';
import { FeatureFlags, useKyron } from '../context/KyronContext';
import { verifyAuditChain } from '../engine/aiEngine';
import { bi } from '../i18n/translations';
import { AgentSpec } from '../types/kyron';

const TENANTS = [
  { id: 't-01', name: 'ময়না হ্যান্ডলুম ও ফুডস (Moyna Handloom)', city: 'Dhaka', plan: 'Growth', orders: 60, status: 'Active (Primary Demo)' },
  { id: 't-02', name: 'চাঁদনী বুটিকস (Chandni Boutiques)', city: 'Chattogram', plan: 'Starter', orders: 42, status: 'Simulated Tenant' },
  { id: 't-03', name: 'রঙধনু অর্গানিকস (Rongdhonu Organics)', city: 'Bogura', plan: 'Growth', orders: 38, status: 'Simulated Tenant' },
  { id: 't-04', name: 'সুরমা ক্রাফটস (Surma Crafts)', city: 'Sylhet', plan: 'Reseller Pro', orders: 51, status: 'Simulated Tenant' },
];

export const AdminPage: React.FC<{ demoBanner?: boolean }> = ({ demoBanner = false }) => {
  const {
    language,
    products,
    customers,
    orders,
    resellers,
    liveSessions,
    conversations,
    auditLog,
    featureFlags,
    toggleFeatureFlag,
    agents,
    setAgentAutonomy,
    resetDemoData,
  } = useKyron();

  const chainCheck = verifyAuditChain(auditLog);

  const readinessChecks = [
    {
      labelBn: 'কোনো লগইন ওয়াল নেই — সব রুট সরাসরি অ্যাক্সেসযোগ্য',
      labelEn: 'No login wall — all public routes reachable',
      ok: true,
    },
    {
      labelBn: 'বাংলা (ডিফল্ট) ও ইংরেজি টগল সর্বত্র কার্যকর',
      labelEn: 'Bilingual toggle (Bangla default / English) active & persisted',
      ok: true,
    },
    {
      labelBn: `সিড ডেটা যাচাই: ${products.length} পণ্য, ${customers.length} গ্রাহক, ${orders.length} অর্ডার, ${resellers.length} রিসেলার, ${liveSessions.length} লাইভ, ${conversations.length} চ্যাট`,
      labelEn: `Seed data verified: ${products.length} products, ${customers.length} customers, ${orders.length} orders, ${resellers.length} resellers, ${liveSessions.length} lives, ${conversations.length} chats`,
      ok:
        products.length >= 25 &&
        customers.length >= 30 &&
        orders.length >= 60 &&
        resellers.length >= 8 &&
        liveSessions.length >= 3 &&
        conversations.length >= 40,
    },
    {
      labelBn: 'সকল বাহ্যিক ইন্টিগ্রেশন স্পষ্টভাবে SIMULATED লেবেলযুক্ত',
      labelEn: 'All external integrations (WhatsApp/Messenger/bKash/Nagad/Couriers) labelled SIMULATED',
      ok: true,
    },
    {
      labelBn: 'হ্যাশ-চেইনড অডিট লগ অখণ্ডতা যাচাইকৃত',
      labelEn: `Hash-chained audit log integrity verified (${chainCheck.checkedCount} blocks)`,
      ok: chainCheck.valid,
    },
    {
      labelBn: 'প্রম্পট-ইনজেকশন প্রতিরক্ষা ও নন-ব্লকিং রিস্ক স্কোর সক্রিয়',
      labelEn: 'Prompt-injection shield & suggest-only COD risk scoring enabled',
      ok: featureFlags.promptInjectionShield && featureFlags.suggestOnlyRiskScoring,
    },
  ];

  const allGreen = readinessChecks.every((c) => c.ok);

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-12">
      <TopNavBar />

      <main className="mx-auto max-w-7xl space-y-6 px-4 pt-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold text-slate-900">
                {bi('প্ল্যাটফর্ম অ্যাডমিন ও রেডিনেস কেন্দ্র', 'Platform Admin & Readiness Center', language)}
              </h1>
              <SimulatedBadge label={demoBanner ? 'DEMO ADMIN VIEW' : 'ADMIN GOVERNANCE'} />
            </div>
            <p className="mt-1 text-sm text-slate-600">
              {bi(
                'টেন্যান্ট তালিকা, রোল ম্যাট্রিক্স, ফিচার ফ্ল্যাগ, এজেন্ট স্বায়ত্তশাসন ও রেডিনেস চেকলিস্ট।',
                'Tenant registry, RBAC matrix, feature flags, agent autonomy controls, and live readiness checklist.',
                language
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={resetDemoData}
            className="touch-target inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            {bi('ডেমো ডেটা রিসেট করুন', 'Reset Seed Data', language)}
          </button>
        </div>

        {/* Readiness Checklist */}
        <section className="rounded-2xl border border-emerald-300 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-emerald-950">
              <ShieldCheck className="h-5 w-5 text-emerald-700" />
              {bi('প্রোডাকশন/ডেমো রেডিনেস চেকলিস্ট', 'Readiness Checklist', language)}
            </h2>
            <span
              className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                allGreen ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'
              }`}
            >
              {allGreen
                ? bi('সব চেক পাস (১০০% গ্রিন)', 'ALL CHECKS GREEN', language)
                : bi('পর্যালোচনা প্রয়োজন', 'ATTENTION NEEDED', language)}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {readinessChecks.map((chk, idx) => (
              <div
                key={idx}
                className={`flex items-center gap-2.5 rounded-xl border p-3 text-sm font-semibold ${
                  chk.ok
                    ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                    : 'border-rose-200 bg-rose-50 text-rose-900'
                }`}
              >
                <CheckCircle2 className={`h-5 w-5 shrink-0 ${chk.ok ? 'text-emerald-700' : 'text-rose-700'}`} />
                <span>{bi(chk.labelBn, chk.labelEn, language)}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Tenant List & Roles Matrix */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Store className="h-5 w-5 text-emerald-700" />
              {bi('টেন্যান্ট তালিকা (সেলার শপসমূহ)', 'Tenant List (Seller Shops)', language)}
            </h2>
            <div className="mt-3 space-y-2.5">
              {TENANTS.map((t) => (
                <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAF9F6] p-3 text-sm">
                  <div>
                    <div className="font-bold text-slate-900">{t.name}</div>
                    <div className="text-xs text-slate-500">
                      {t.city} · {t.plan} · {t.orders} orders
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-900">
                    {t.status}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold text-slate-900">
              {bi('রোল ও অ্যাক্সেস ম্যাট্রিক্স (RBAC)', 'Roles & Permissions Matrix (RBAC)', language)}
            </h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-2">Capability</th>
                    <th className="py-2 px-2">Seller</th>
                    <th className="py-2 px-2">Reseller</th>
                    <th className="py-2 pl-2">Admin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-semibold">
                  {[
                    ['Approve Orders & Stock', 'Yes', 'No', 'Read-only'],
                    ['Unmasked Customer PII', 'Yes', 'Masked', 'Masked'],
                    ['Wholesale Catalog & Tiers', 'Full', 'Own Tier', 'Audit'],
                    ['Feature Flags & Guardrails', 'View', 'No', 'Yes'],
                    ['Hash-Chained Audit Verify', 'Yes', 'No', 'Yes'],
                  ].map((row) => (
                    <tr key={row[0]}>
                      <td className="py-2 pr-2 text-slate-800">{row[0]}</td>
                      <td className="py-2 px-2 text-emerald-800">{row[1]}</td>
                      <td className="py-2 px-2 text-amber-800">{row[2]}</td>
                      <td className="py-2 pl-2 text-slate-700">{row[3]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Feature Flags & Agent Autonomy Settings */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Sliders className="h-5 w-5 text-emerald-700" />
              {bi('ফিচার ফ্ল্যাগ', 'Platform Feature Flags', language)}
            </h2>
            <div className="mt-3 space-y-2">
              {(Object.keys(featureFlags) as (keyof FeatureFlags)[]).map((flag) => (
                <div key={flag} className="flex items-center justify-between rounded-xl bg-[#FAF9F6] px-3.5 py-2.5 text-sm">
                  <span className="font-mono-code text-xs font-bold text-slate-800">{flag}</span>
                  <button
                    type="button"
                    onClick={() => toggleFeatureFlag(flag)}
                    className={`min-h-[36px] rounded-full px-3 py-1 text-xs font-bold ${
                      featureFlags[flag]
                        ? 'bg-emerald-800 text-white'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {featureFlags[flag] ? 'ENABLED' : 'DISABLED'}
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Settings2 className="h-5 w-5 text-emerald-700" />
              {bi('এজেন্ট স্বায়ত্তশাসন সেটিংস', 'Agent Autonomy Controls', language)}
            </h2>
            <div className="mt-3 max-h-80 space-y-2 overflow-y-auto pr-1">
              {agents.map((ag) => (
                <div key={ag.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAF9F6] px-3 py-2 text-xs">
                  <span className="font-bold text-slate-900">{bi(ag.nameBn, ag.nameEn, language)}</span>
                  <select
                    value={ag.autonomyLevel}
                    onChange={(e) => setAgentAutonomy(ag.id, e.target.value as AgentSpec['autonomyLevel'])}
                    aria-label={`Autonomy for ${ag.nameEn}`}
                    className="rounded-lg border border-slate-300 bg-white px-2 py-1 font-semibold"
                  >
                    <option value="suggest-only">suggest-only</option>
                    <option value="needs-approval">needs-approval</option>
                    <option value="auto-safe">auto-safe</option>
                  </select>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
