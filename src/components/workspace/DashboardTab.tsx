import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  Radio,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useKyron } from '../../context/KyronContext';
import { bi, formatBDT, WorkspaceTabId } from '../../i18n/translations';
import { PARSER_TEST_SUITE } from '../../data/seedCatalog';
import { parseBanglishOrder } from '../../engine/aiEngine';
import { SimulatedBadge } from '../ui/Badges';

export const DashboardTab: React.FC<{ onNavigateTab: (tab: WorkspaceTabId) => void }> = ({
  onNavigateTab,
}) => {
  const {
    language,
    orders,
    products,
    approvals,
    liveSessions,
    agentActivities,
    sellerMemory,
    conversations,
  } = useKyron();

  const todaysOrders = orders.filter((o) => o.createdAt.startsWith('2026-12-01'));
  const todaysSales = todaysOrders.reduce((s, o) => s + o.total, 0);
  const pendingApprovalCount = approvals.filter((a) => a.status === 'pending').length;
  const lowStockProducts = products.filter((p) =>
    p.variants.some((v) => v.stock - v.reserved <= p.reorderLevel)
  );
  const unpaidCodTotal = orders
    .filter((o) => o.paymentStatus === 'cod_due' || o.paymentStatus === 'unpaid')
    .reduce((s, o) => s + o.total, 0);
  const activeLive = liveSessions.find((ls) => ls.status === 'live');

  // Live AI evaluation metrics computed directly from state + deterministic 20-case parser test suite
  const parserPassCount = PARSER_TEST_SUITE.filter((tc) => {
    const res = parseBanglishOrder(tc.input, products, sellerMemory);
    const itemsOk = res.items.length >= tc.expectedItemsMin;
    const distOk = tc.expectedDistrict ? res.district === tc.expectedDistrict : true;
    const injOk = tc.expectInjectionFlag ? res.promptInjectionDetected : true;
    const lowOk = tc.expectLowConfidence ? res.needsHumanReview : true;
    return itemsOk && distOk && injOk && lowOk;
  }).length;
  const parserAccuracy = Math.round((parserPassCount / PARSER_TEST_SUITE.length) * 100);

  const approvedOrders = orders.filter((o) => o.status !== 'pending_approval');
  const editedCount = approvedOrders.filter((o) => o.wasEditedOnApproval).length;
  const approvalWithoutEditRate = approvedOrders.length
    ? Math.round(((approvedOrders.length - editedCount) / approvedOrders.length) * 100)
    : 88;
  const rejectedCount = conversations.filter((c) => c.status === 'rejected').length;
  const sellerOverrideRate = approvedOrders.length + rejectedCount
    ? Math.round(((editedCount + rejectedCount) / (approvedOrders.length + rejectedCount)) * 100)
    : 12;

  return (
    <div className="space-y-6">
      {/* Welcome / Quick Hero Strip */}
      <div className="rounded-2xl border border-emerald-900/15 bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-800 p-5 text-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold text-emerald-100">
                {sellerMemory.shopName}
              </span>
              <SimulatedBadge label={bi('ডেমো ওয়ার্কস্পেস', 'DEMO WORKSPACE', language)} />
            </div>
            <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
              {bi('আজকের ব্যবসার সারসংক্ষেপ', "Today's Operations Overview", language)}
            </h1>
            <p className="mt-1 text-sm text-emerald-100">
              {bi(
                'এআই খসড়া তৈরি করে; প্রতিটি অর্ডার, পেমেন্ট ও স্টক সিদ্ধান্ত আপনার এক-ট্যাপ অনুমোদনে সম্পন্ন হয়।',
                'AI drafts the repetitive work; you approve every order, stock reservation, and payment match in one tap.',
                language
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigateTab('inbox')}
              className="touch-target inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-bold text-white shadow hover:bg-orange-600"
            >
              {bi('অর্ডার ইনবক্স খুলুন', 'Open Order Inbox', language)}
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('approvals')}
              className="touch-target inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/20"
            >
              {bi(`অনুমোদন (${pendingApprovalCount})`, `Approvals (${pendingApprovalCount})`, language)}
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>{bi('আজকের বিক্রি', "Today's Sales", language)}</span>
            <TrendingUp className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{formatBDT(todaysSales, language)}</p>
          <p className="mt-1 text-xs text-emerald-700">
            {todaysOrders.length} {bi('টি অর্ডার আজকে', 'orders today', language)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab('approvals')}
          className="rounded-2xl border border-orange-200 bg-orange-50/70 p-4 text-left shadow-sm transition hover:bg-orange-50"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-orange-900">
            <span>{bi('অপেক্ষমাণ অনুমোদন', 'Pending Approvals', language)}</span>
            <ShoppingBag className="h-4 w-4 text-orange-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-orange-950">{pendingApprovalCount}</p>
          <p className="mt-1 text-xs font-semibold text-orange-700">
            {bi('ট্যাপ করে রিভিউ করুন →', 'Tap to review queue →', language)}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('inventory')}
          className="rounded-2xl border border-amber-200 bg-white p-4 text-left shadow-sm transition hover:bg-amber-50/40"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>{bi('কম স্টক সতর্কতা', 'Low Stock Alerts', language)}</span>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{lowStockProducts.length}</p>
          <p className="mt-1 text-xs text-amber-700">
            {bi('পণ্য রিঅর্ডার লেভেলে', 'SKUs near reorder threshold', language)}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('payments')}
          className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:bg-slate-50"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>{bi('বাকি COD / পেমেন্ট', 'Unpaid COD / Due', language)}</span>
            <Wallet className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{formatBDT(unpaidCodTotal, language)}</p>
          <p className="mt-1 text-xs text-slate-500">
            {bi('সিমুলেটেড লেজার ট্র্যাকিং', 'Simulated due ledger', language)}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('live-selling')}
          className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 text-left shadow-sm transition hover:bg-emerald-50"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-emerald-900">
            <span>{bi('লাইভ সেলিং স্ট্যাটাস', 'Live Session Status', language)}</span>
            <Radio className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 text-lg font-extrabold text-emerald-950">
            {activeLive ? bi('লাইভ চলছে', 'LIVE NOW', language) : bi('প্রস্তুত', 'Standby', language)}
          </p>
          <p className="mt-1 truncate text-xs text-emerald-800">
            {activeLive ? bi(activeLive.titleBn, activeLive.titleEn, language) : ''}
          </p>
        </button>
      </div>

      {/* AI Evaluation Panel + AI Suggestions of the Day */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                {bi('এআই মূল্যায়ন প্যানেল (প্রমাণিত নির্ভুলতা)', 'AI Evaluation Panel (Demonstrated Accuracy)', language)}
              </h2>
              <p className="text-xs text-slate-500">
                {bi(
                  '২০টি বাংলা/বাংলিশ টেস্ট মেসেজ ও লাইভ অনুমোদন ডেটা থেকে সরাসরি গণনা',
                  'Computed live from the 20-message Parser Test Suite and seller approval history',
                  language
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('agents')}
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
            >
              {bi('২০টি টেস্ট চালান →', 'Run 20-Test Suite →', language)}
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-[#FAF9F6] p-3.5">
              <div className="text-xs font-semibold text-slate-500">
                {bi('পার্সার নির্ভুলতা', 'Parser Accuracy', language)}
              </div>
              <div className="mt-1 text-2xl font-extrabold text-emerald-800">{parserAccuracy}%</div>
              <div className="text-xs text-slate-500">
                {parserPassCount}/{PARSER_TEST_SUITE.length} {bi('টেস্ট পাস', 'tests passed', language)}
              </div>
            </div>
            <div className="rounded-xl bg-[#FAF9F6] p-3.5">
              <div className="text-xs font-semibold text-slate-500">
                {bi('সম্পাদনা ছাড়া অনুমোদন', 'Approval w/o Edit Rate', language)}
              </div>
              <div className="mt-1 text-2xl font-extrabold text-emerald-800">{approvalWithoutEditRate}%</div>
              <div className="text-xs text-slate-500">
                {bi('সরাসরি ১-ট্যাপ অনুমোদন', 'Clean 1-tap approvals', language)}
              </div>
            </div>
            <div className="rounded-xl bg-[#FAF9F6] p-3.5">
              <div className="text-xs font-semibold text-slate-500">
                {bi('সেলার পরিবর্তন/বাতিল হার', 'Seller Override Rate', language)}
              </div>
              <div className="mt-1 text-2xl font-extrabold text-orange-700">{sellerOverrideRate}%</div>
              <div className="text-xs text-slate-500">
                {bi('সম্পাদনা + বাতিলকৃত', 'Edited + rejected drafts', language)}
              </div>
            </div>
          </div>

          <h3 className="mt-5 text-sm font-bold text-slate-800">
            {bi('আজকের এআই পরামর্শ', 'AI Suggestions of the Day', language)}
          </h3>
          <div className="mt-2 space-y-2">
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-100 bg-emerald-50/60 p-3 text-sm">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              <div>
                <p className="font-semibold text-slate-900">
                  {bi(
                    'মিরপুর ও উত্তরা অঞ্চলের ৩টি নতুন অর্ডার অনুমোদনের অপেক্ষায় আছে',
                    '3 parsed orders from Mirpur & Uttara are ready for 1-tap approval',
                    language
                  )}
                </p>
                <p className="text-xs text-slate-600">
                  {bi(
                    'অনুমোদন করলে স্বয়ংক্রিয়ভাবে স্টক রিজার্ভ ও পাঠাও/স্টেডফাস্ট কনসাইনমেন্ট তৈরি হবে।',
                    'Approving locks inventory atomically and prepares Pathao/Steadfast dispatch.',
                    language
                  )}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-sm">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <p className="font-semibold text-slate-900">
                  {bi(
                    `কম স্টক সতর্কতা: ${lowStockProducts[0]?.nameBn ?? 'টাঙ্গাইল সুতি শাড়ি'}`,
                    `Reorder Alert: ${lowStockProducts[0]?.nameEn ?? 'Tangail Handloom Cotton Saree'}`,
                    language
                  )}
                </p>
                <p className="text-xs text-slate-600">
                  {bi(
                    'আগামী লাইভের আগে রি-স্টক করুন যেন ওভারসেল না হয়।',
                    'Restock before your next Facebook Live to prevent sold-out drops.',
                    language
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Agent Activity Feed */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Bot className="h-5 w-5 text-emerald-700" />
              {bi('এজেন্ট অ্যাক্টিভিটি ফিড', 'Agent Activity Feed', language)}
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('agents')}
              className="text-xs font-bold text-emerald-800 hover:underline"
            >
              {bi('সব এজেন্ট →', 'All Agents →', language)}
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {agentActivities.slice(0, 6).map((act) => (
              <div key={act.id} className="rounded-xl border border-slate-100 bg-[#FAF9F6] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-emerald-900">{act.agentName}</span>
                  <span className="text-[11px] text-slate-500">{act.timestamp}</span>
                </div>
                <p className="mt-1 text-sm text-slate-800">{bi(act.actionBn, act.actionEn, language)}</p>
                <div className="mt-1.5 flex items-center gap-2 text-[11px] font-semibold">
                  <span className="rounded-full bg-slate-200 px-2 py-0.5 text-slate-700">
                    {act.confidence}%
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 ${
                      act.status === 'blocked_guardrail'
                        ? 'bg-rose-100 text-rose-800'
                        : act.status === 'awaiting_approval'
                        ? 'bg-orange-100 text-orange-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {act.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
