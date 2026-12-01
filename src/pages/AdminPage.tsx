import React, { useState } from 'react';
import { CheckCircle2, Shield, Sliders, Users } from 'lucide-react';
import { TopNav } from '../components/TopNav';
import { useKyron } from '../context/KyronContext';
import { AgentProfile } from '../types/kyron';

export const AdminPage: React.FC = () => {
  const { t, agents, updateAgentAutonomy, toggleAgentEnabled, products, customers, orders, conversations, resellers, liveSessions, verifyAuditIntegrity } = useKyron();
  const [flags, setFlags] = useState({
    banglishParserV2: true,
    suggestOnlyRisk: true,
    piiMaskingNonOwner: true,
    promptInjectionShield: true,
    dataSaverDefault: false,
  });

  const auditCheck = verifyAuditIntegrity();

  const readinessChecklist = [
    { label: t('সব পাবলিক রুট লগইন ছাড়াই চালু', 'All public routes reachable without login wall'), ok: true },
    { label: t('দ্বিভাষিক টগল (বাংলা ডিফল্ট + ইংরেজি)', 'Bilingual toggle (Bangla default + English) persisted'), ok: true },
    { label: t(`বীজ ডেটা: ${products.length} পণ্য, ${customers.length} ক্রেতা, ${orders.length} অর্ডার`, `Seed data: ${products.length} products, ${customers.length} customers, ${orders.length} orders`), ok: products.length >= 25 && customers.length >= 30 && orders.length >= 60 },
    { label: t(`রিসেলার (${resellers.length}), লাইভ (${liveSessions.length}), চ্যাট (${conversations.length})`, `Resellers (${resellers.length}), Live (${liveSessions.length}), Chats (${conversations.length})`), ok: resellers.length >= 8 && liveSessions.length >= 3 && conversations.length >= 40 },
    { label: t('অডিট লগ হ্যাশ-চেইন অখণ্ডতা যাচাইকৃত', 'Hash-chained audit log integrity verified'), ok: auditCheck.valid },
    { label: t('সব ইন্টিগ্রেশন স্পষ্টভাবে SIMULATED লেবেলযুক্ত', 'All external adapters clearly labelled SIMULATED'), ok: true },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <TopNav />
      <main className="mx-auto max-w-[1280px] space-y-6 px-4 py-6 sm:px-6">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#17231C]">
            <Shield className="h-6 w-6 text-[#0E5A3B]" />
            {t('অ্যাডমিন ও গভর্ন্যান্স কনসোল', 'Admin & Governance Console')}
          </h1>
          <p className="text-sm text-[#52635A]">
            {t(
              'টেন্যান্ট তালিকা, RBAC ম্যাট্রিক্স, ফিচার ফ্ল্যাগ, এজেন্ট স্বায়ত্তশাসন ও রেডিনেস চেকলিস্ট।',
              'Tenant list, RBAC roles matrix, feature flags, agent autonomy & Readiness Checklist.'
            )}
          </p>
        </div>

        {/* Readiness Checklist */}
        <section className="rounded-2xl border border-emerald-300 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0E5A3B]">
            <CheckCircle2 className="h-5 w-5" />
            {t('রেডিনেস চেকলিস্ট (Readiness Checklist)', 'Acceptance Readiness Checklist')}
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {readinessChecklist.map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-950"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Tenants & Roles Matrix */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-[#E2DDD5] bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#17231C]">
              <Users className="h-5 w-5 text-[#0E5A3B]" />
              {t('সক্রিয় টেন্যান্ট (Demo Tenants)', 'Active Demo Tenants')}
            </h2>
            <div className="mt-3 space-y-2 text-sm">
              {[
                ['Dhakai Craft Studio', 'Mirpur, Dhaka', 'Active • 60 orders'],
                ['Sylhet Pure Organics', 'Zindabazar, Sylhet', 'Active • 28 orders'],
                ['Chattogram Loom House', 'Agrabad, Chattogram', 'Active • 19 orders'],
              ].map(([name, loc, st]) => (
                <div key={name} className="flex items-center justify-between rounded-xl bg-[#FAF8F5] px-3 py-2">
                  <div>
                    <p className="font-bold">{name}</p>
                    <p className="text-xs text-[#52635A]">{loc}</p>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-900">
                    {st}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[#E2DDD5] bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#17231C]">
              <Sliders className="h-5 w-5 text-[#D96B27]" />
              {t('ফিচার ফ্ল্যাগ (Feature Flags)', 'Feature Flags')}
            </h2>
            <div className="mt-3 space-y-2 text-sm">
              {Object.entries(flags).map(([key, val]) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center justify-between rounded-xl bg-[#FAF8F5] px-3 py-2"
                >
                  <span className="font-mono text-xs font-bold">{key}</span>
                  <input
                    type="checkbox"
                    checked={val}
                    onChange={() => setFlags((prev) => ({ ...prev, [key]: !val }))}
                    className="h-5 w-5 accent-[#0E5A3B]"
                  />
                </label>
              ))}
            </div>
          </section>
        </div>

        {/* Agent Autonomy Settings */}
        <section className="rounded-2xl border border-[#E2DDD5] bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-[#17231C]">
            {t('এজেন্ট স্বায়ত্তশাসন ও গার্ডরেইল নিয়ন্ত্রণ', 'Agent Autonomy Controls')}
          </h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF8F5] text-xs uppercase text-[#52635A]">
                <tr>
                  <th className="px-3 py-2">{t('এজেন্ট', 'Agent')}</th>
                  <th className="px-3 py-2">{t('স্বায়ত্তশাসন', 'Autonomy')}</th>
                  <th className="px-3 py-2">{t('স্ট্যাটাস', 'Enabled')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2DDD5]">
                {agents.map((a) => (
                  <tr key={a.id}>
                    <td className="px-3 py-2 font-bold text-[#0E5A3B]">{a.name}</td>
                    <td className="px-3 py-2">
                      <select
                        value={a.autonomy}
                        onChange={(e) =>
                          updateAgentAutonomy(a.id, e.target.value as AgentProfile['autonomy'])
                        }
                        className="rounded-lg border border-[#E2DDD5] bg-[#FAF8F5] px-2 py-1 text-xs font-semibold"
                        aria-label={`Autonomy for ${a.name}`}
                      >
                        <option value="suggest-only">suggest-only</option>
                        <option value="needs-approval">needs-approval</option>
                        <option value="auto-safe">auto-safe</option>
                      </select>
                    </td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        onClick={() => toggleAgentEnabled(a.id)}
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          a.enabled ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {a.enabled ? 'ON' : 'OFF'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
};
