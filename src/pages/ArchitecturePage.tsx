import React from 'react';
import { Network, ArrowRight } from 'lucide-react';
import { TopNav } from '../components/TopNav';
import { useKyron } from '../context/KyronContext';

export const ArchitecturePage: React.FC = () => {
  const { t, agents } = useKyron();

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <TopNav />
      <main className="mx-auto max-w-[1280px] space-y-6 px-4 py-6 sm:px-6">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#17231C]">
            <Network className="h-6 w-6 text-[#0E5A3B]" />
            {t('সিস্টেম ও মাল্টি-এজেন্ট আর্কিটেকচার', 'System & Multi-Agent Architecture')}
          </h1>
          <p className="text-sm text-[#52635A]">
            {t(
              'অর্কেস্ট্রেটর, ৯টি বিশেষায়িত এজেন্ট, মানব অনুমোদন গেট এবং সিমুলেটেড অ্যাডাপ্টার স্তর।',
              'Orchestrator, 9 specialist agents, human-in-the-loop gates & simulated external adapters.'
            )}
          </p>
        </div>

        {/* System Topology */}
        <section className="rounded-2xl border border-[#E2DDD5] bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-[#0E5A3B]">
            {t('সিস্টেম ফ্লো ডায়াগ্রাম', 'System Architecture Flow')}
          </h2>
          <div className="mt-4 flex flex-col items-stretch gap-3 lg:flex-row lg:items-center">
            {[
              ['Channels (SIMULATED)', 'WhatsApp • Messenger • FB Live'],
              ['Orchestrator + Safety', 'Prompt-injection filter & routing'],
              ['Specialist Agents (9)', 'Parser • Inventory • Payment • Risk'],
              ['Human Approval Gate', 'Seller 1-tap Approve / Edit / Reject'],
              ['Fulfillment & Audit', 'Stock Reserve • Courier • Hash Log'],
            ].map(([title, sub], idx, arr) => (
              <React.Fragment key={title}>
                <div className="flex-1 rounded-xl border border-[#0E5A3B]/30 bg-[#E8F3EE] p-3 text-center">
                  <p className="text-sm font-extrabold text-[#0E5A3B]">{title}</p>
                  <p className="mt-1 text-xs text-[#17231C]">{sub}</p>
                </div>
                {idx < arr.length - 1 && (
                  <ArrowRight className="mx-auto h-5 w-5 shrink-0 rotate-90 text-[#D96B27] lg:rotate-0" />
                )}
              </React.Fragment>
            ))}
          </div>
        </section>

        {/* Agent Matrix */}
        <section className="rounded-2xl border border-[#E2DDD5] bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-base font-bold text-[#17231C]">
            {t('মাল্টি-এজেন্ট টপোলজি (১০টি এজেন্ট)', 'Multi-Agent Topology (10 Agents)')}
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {agents.map((a) => (
              <div key={a.id} className="rounded-xl bg-[#FAF8F5] p-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#0E5A3B]">{a.name}</span>
                  <span className="rounded bg-white px-2 py-0.5 text-[11px] font-bold text-[#D96B27]">
                    {a.autonomy}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#52635A]">{t(a.roleBn, a.roleEn)}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Order Sequence Diagram */}
        <section className="rounded-2xl border border-[#E2DDD5] bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-[#17231C]">
            {t('এন্ড-টু-এন্ড অর্ডার সিকোয়েন্স ডায়াগ্রাম', 'End-to-End Order Sequence')}
          </h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-[#17231C]">
            <li><strong>Customer → Order Inbox:</strong> Sends Banglish message (e.g. "2ta jamdani Mirpur 10 bkash").</li>
            <li><strong>Order Parser Agent:</strong> Extracts product, qty, district, payment + confidence score.</li>
            <li><strong>Seller (Approval Card):</strong> Reviews & taps Approve (or Edits/Rejects).</li>
            <li><strong>Inventory Guard Agent:</strong> Atomically decrements available stock & increments reserved.</li>
            <li><strong>Payment Agent:</strong> Matches pasted TrxID & flags duplicates/mismatches.</li>
            <li><strong>Logistics & Risk Agent:</strong> Computes explainable COD risk (suggest-only) & dispatches via SIMULATED courier.</li>
            <li><strong>Governance & Safety Agent:</strong> Appends hash-chained entry to Audit Log at every step.</li>
          </ol>
        </section>
      </main>
    </div>
  );
};
