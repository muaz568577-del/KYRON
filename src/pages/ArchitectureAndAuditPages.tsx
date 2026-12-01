import React, { useState } from 'react';
import {
  CheckCircle2,
  Code2,
  Cpu,
  Layers,
  Lock,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { TopNavBar } from '../components/layout/TopNavBar';
import { SimulatedBadge } from '../components/ui/Badges';
import { useKyron } from '../context/KyronContext';
import { verifyAuditChain } from '../engine/aiEngine';
import { bi } from '../i18n/translations';

export const ArchitecturePage: React.FC = () => {
  const { language } = useKyron();

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-12">
      <TopNavBar />
      <main className="mx-auto max-w-7xl space-y-6 px-4 pt-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {bi('সিস্টেম, এজেন্ট ও সিকোয়েন্স আর্কিটেকচার (/architecture)', 'System, Agent & Sequence Architecture (/architecture)', language)}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {bi(
                'বাংলাদেশি সোশ্যাল কমার্সের জন্য মানব-নিয়ন্ত্রিত মাল্টি-এজেন্ট স্থাপত্য ও সিমুলেটেড অ্যাডাপ্টার ইন্টারফেস।',
                'Human-in-the-loop multi-agent topology and documented adapter contracts for real external integrations.',
                language
              )}
            </p>
          </div>
          <SimulatedBadge label="Adapter Contracts Documented" />
        </div>

        {/* System Architecture Diagram */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <Layers className="h-5 w-5 text-emerald-700" />
            {bi('১. সিস্টেম ও চ্যানেল আর্কিটেকচার ডায়াগ্রাম', '1. System Architecture Diagram', language)}
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-4">
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs">
              <div className="font-extrabold text-amber-950">Channels (SIMULATED)</div>
              <ul className="mt-2 space-y-1 text-slate-800">
                <li>• WhatsApp Business</li>
                <li>• Meta Messenger</li>
                <li>• Facebook Page Comments</li>
                <li>• Facebook Live Stream</li>
              </ul>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs">
              <div className="font-extrabold text-emerald-950">AI Orchestrator & Shield</div>
              <ul className="mt-2 space-y-1 text-slate-800">
                <li>• Untrusted Input Sanitizer</li>
                <li>• Prompt-Injection Filter</li>
                <li>• Seller / Customer / Thread Memory</li>
                <li>• Bilingual Knowledge Base</li>
              </ul>
            </div>
            <div className="rounded-xl border border-orange-200 bg-orange-50/70 p-4 text-xs">
              <div className="font-extrabold text-orange-950">Approval Center (HITL)</div>
              <ul className="mt-2 space-y-1 text-slate-800">
                <li>• Approval Card Pattern</li>
                <li>• Confidence & Reasoning</li>
                <li>• 1-Tap Approve / Edit / Reject</li>
                <li>• Never Auto-Blocks / Auto-Pays</li>
              </ul>
            </div>
            <div className="rounded-xl border border-slate-300 bg-slate-900 p-4 text-xs text-white">
              <div className="font-extrabold text-cyan-300">State, Gateways & Audit</div>
              <ul className="mt-2 space-y-1 text-slate-200">
                <li>• Atomic Inventory Reserve</li>
                <li>• bKash / Nagad SIMULATED</li>
                <li>• Pathao / Steadfast / RedX SIM</li>
                <li>• Hash-Chained Audit Log</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Agent Topology */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <Cpu className="h-5 w-5 text-emerald-700" />
            {bi('২. মাল্টি-এজেন্ট ডায়াগ্রাম (১ অর্কেস্ট্রেটর + ৯ সাব-এজেন্ট)', '2. Multi-Agent Diagram (1 Orchestrator + 9 Sub-Agents)', language)}
          </h2>
          <div className="mt-4 rounded-xl border border-emerald-800 bg-emerald-900 p-4 text-center text-sm font-bold text-white">
            Orchestrator Agent (Routes Events · Enforces Guardrails · Reads Seller Memory)
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {[
              ['Order Parser Agent', 'Banglish NLP -> Draft Order (needs-approval)'],
              ['Inventory Guard Agent', 'Atomic Reserve & Oversell Block (needs-approval)'],
              ['Payment Reconciliation Agent', 'TrxID Match & Duplicate Flag (needs-approval)'],
              ['Content Studio Agent', 'Bilingual FB Posts & CTAs (needs-approval)'],
              ['Customer Care Agent', 'KB-Cited Replies & Escalation (needs-approval)'],
              ['Logistics & Risk Agent', 'Courier Choice & Suggest-Only Risk (suggest-only)'],
              ['Reseller Agent', '5/8/12% Tiers & Payout Drafts (needs-approval)'],
              ['Growth Coach Agent', '3-Step Plans & Seasonal Calendar (suggest-only)'],
              ['Governance & Safety Agent', 'Injection Defense, PII Masking & Audit (auto-safe)'],
            ].map(([title, sub]) => (
              <div key={title} className="rounded-xl border border-slate-200 bg-[#FAF9F6] p-3 text-xs">
                <div className="font-bold text-slate-900">{title}</div>
                <div className="mt-0.5 text-slate-600">{sub}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Sequence Diagram */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            {bi('৩. এন্ড-টু-এন্ড অর্ডার সিকোয়েন্স ডায়াগ্রাম', '3. End-to-End Order Sequence Diagram', language)}
          </h2>
          <div className="mt-3 overflow-x-auto">
            <div className="flex min-w-[680px] items-center justify-between gap-2 rounded-xl bg-slate-900 p-4 font-mono-code text-xs text-slate-100">
              <span>Buyer Chat</span>
              <span className="text-cyan-400">→</span>
              <span>Order Parser</span>
              <span className="text-cyan-400">→</span>
              <span>Approval Card</span>
              <span className="text-cyan-400">→</span>
              <span>Seller Approve</span>
              <span className="text-cyan-400">→</span>
              <span>Stock Reserve</span>
              <span className="text-cyan-400">→</span>
              <span>TrxID Verify</span>
              <span className="text-cyan-400">→</span>
              <span>Courier Dispatch</span>
              <span className="text-cyan-400">→</span>
              <span className="text-emerald-400">Audit Hash</span>
            </div>
          </div>
        </section>

        {/* Documented Adapter Contracts */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <Code2 className="h-5 w-5 text-emerald-700" />
            {bi('৪. প্রোডাকশন ইন্টিগ্রেশন অ্যাডাপ্টার ইন্টারফেস', '4. Documented Production Adapter Interfaces', language)}
          </h2>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-900 p-4 font-mono-code text-xs text-cyan-200">
{`// All external gateways run behind SIMULATED adapters in demo mode:
export interface MessagingAdapter {
  provider: 'whatsapp_cloud' | 'meta_messenger' | 'fb_graph_live';
  verifyWebhookSignature(headers: Record<string, string>, rawBody: string): boolean;
  sendApprovedReply(recipientId: string, text: string): Promise<{ messageId: string; simulated: boolean }>;
}

export interface PaymentReconciliationAdapter {
  gateway: 'bkash_tokenized' | 'nagad_merchant' | 'bank_eft';
  verifyTrxId(trxId: string, expectedAmountBDT: number): Promise<{ matched: boolean; amountBDT: number; simulated: boolean }>;
}

export interface CourierAdapter {
  courier: 'pathao' | 'steadfast' | 'redx';
  createConsignment(orderId: string, district: string, codAmountBDT: number): Promise<{ consignmentId: string; feeBDT: number; simulated: boolean }>;
}`}
          </pre>
        </section>
      </main>
    </div>
  );
};

export const AuditPage: React.FC = () => {
  const { language, auditLog } = useKyron();
  const [verificationResult, setVerificationResult] = useState<{
    checked: boolean;
    valid: boolean;
    checkedCount: number;
    brokenAtIndex?: number;
  } | null>(null);

  const runIntegrityCheck = () => {
    const res = verifyAuditChain(auditLog);
    setVerificationResult({ checked: true, ...res });
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-12">
      <TopNavBar />
      <main className="mx-auto max-w-7xl space-y-6 px-4 pt-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {bi('অ্যাপেন্ড-অনলি হ্যাশ-চেইনড অডিট লগ (/audit)', 'Append-Only Hash-Chained Audit Log (/audit)', language)}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {bi(
                'প্রতিটি অর্ডার, অনুমোদন, স্টক পরিবর্তন ও নিরাপত্তা ঘটনা পূর্ববর্তী হ্যাশের সাথে যুক্ত থাকে।',
                'Every order, approval, stock reservation, payment verification, and security event is cryptographically linked to the prior block.',
                language
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={runIntegrityCheck}
            className="touch-target inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
          >
            <ShieldCheck className="h-4 w-4" />
            {bi('চেইন ইন্টেগ্রিটি যাচাই করুন', 'Verify Chain Integrity', language)}
          </button>
        </div>

        {verificationResult && (
          <div
            className={`flex items-center gap-3 rounded-2xl border p-4 text-sm font-bold ${
              verificationResult.valid
                ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                : 'border-rose-300 bg-rose-50 text-rose-950'
            }`}
          >
            {verificationResult.valid ? (
              <>
                <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                <span>
                  {bi(
                    `ইন্টেগ্রিটি পাস: ${verificationResult.checkedCount}টি ব্লক যাচাই করা হয়েছে — কোনো টেম্পারিং পাওয়া যায়নি।`,
                    `Integrity Verified: All ${verificationResult.checkedCount} audit blocks verified with unbroken prevHash -> hash linkage.`,
                    language
                  )}
                </span>
              </>
            ) : (
              <>
                <XCircle className="h-5 w-5 text-rose-700" />
                <span>Chain mismatch at index {verificationResult.brokenAtIndex}</span>
              </>
            )}
          </div>
        )}

        <div className="space-y-3">
          {[...auditLog].reverse().map((entry) => (
            <div key={entry.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-slate-900 px-2 py-0.5 font-mono-code text-xs font-bold text-white">
                    #{entry.index}
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-900">
                    {entry.action}
                  </span>
                  <span className="text-xs font-semibold text-slate-700">
                    {entry.actor} ({entry.role})
                  </span>
                </div>
                <span className="font-mono-code text-xs text-slate-500">{entry.timestamp}</span>
              </div>
              <p className="mt-2 text-sm text-slate-800">{bi(entry.summaryBn, entry.summaryEn, language)}</p>
              <div className="mt-2 grid grid-cols-1 gap-1 rounded-xl bg-[#FAF9F6] p-2.5 font-mono-code text-[11px] text-slate-600 sm:grid-cols-2">
                <div className="truncate">
                  <Lock className="mr-1 inline h-3 w-3 text-slate-400" />
                  prev: {entry.prevHash}
                </div>
                <div className="truncate text-emerald-900">hash: {entry.hash}</div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};
