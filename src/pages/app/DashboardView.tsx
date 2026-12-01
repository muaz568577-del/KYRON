import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  Radio,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useKyron } from '../../context/KyronContext';

interface DashboardViewProps {
  onNavigateTab: (tab: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigateTab }) => {
  const { t, orders, products, approvals, liveSessions, auditLog, conversations } = useKyron();

  const todaySales = orders
    .filter((o) => o.status !== 'rejected' && o.status !== 'returned')
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const pendingOrders = orders.filter((o) => o.status === 'pending_approval').length;
  const lowStockCount = products.filter((p) => p.variants.some((v) => v.stock <= p.reorderLevel)).length;
  const unpaidCod = orders
    .filter((o) => o.paymentMethod === 'COD' && o.paymentStatus === 'unpaid')
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const pendingApprovals = approvals.filter((a) => a.status === 'pending').length;
  const activeLive = liveSessions.find((s) => s.status === 'live');
  const pendingInbox = conversations.filter((c) => c.status === 'pending_approval').length;

  const stats = [
    {
      labelBn: 'আজকের মোট বিক্রি',
      labelEn: "Today's Sales",
      value: `৳${todaySales.toLocaleString()}`,
      icon: TrendingUp,
      color: 'bg-[#E8F3EE] text-[#0E5A3B]',
      tab: 'reports',
    },
    {
      labelBn: 'অপেক্ষমাণ অর্ডার',
      labelEn: 'Pending Orders',
      value: String(pendingOrders),
      icon: Clock,
      color: 'bg-amber-100 text-amber-900',
      tab: 'inbox',
    },
    {
      labelBn: 'লো-স্টক সতর্কতা',
      labelEn: 'Low Stock Alerts',
      value: String(lowStockCount),
      icon: AlertTriangle,
      color: 'bg-rose-100 text-rose-900',
      tab: 'inventory',
    },
    {
      labelBn: 'বকেয়া COD',
      labelEn: 'Unpaid COD',
      value: `৳${unpaidCod.toLocaleString()}`,
      icon: Wallet,
      color: 'bg-blue-100 text-blue-900',
      tab: 'payments',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Summary */}
      <div className="rounded-2xl bg-[#0E5A3B] p-5 text-white shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-200">
              {t('সেলার কমান্ড সেন্টার', 'Seller Command Center')}
            </p>
            <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
              {t('আসসালামু আলাইকুম! আজকের ব্যবসার সারসংক্ষেপ', "Assalamu Alaikum! Today's Business Snapshot")}
            </h1>
            <p className="mt-1 text-sm text-emerald-100">
              {t(
                `${pendingInbox}টি নতুন চ্যাট অর্ডার এবং ${pendingApprovals}টি AI প্রস্তাবনা আপনার অনুমোদনের অপেক্ষায়।`,
                `${pendingInbox} new chat orders and ${pendingApprovals} AI proposals await your approval.`
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigateTab('inbox')}
              className="touch-target inline-flex items-center gap-2 rounded-xl bg-[#D96B27] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#B95417]"
            >
              {t('ইনবক্স দেখুন', 'Open Inbox')}
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('approvals')}
              className="touch-target inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/25"
            >
              <CheckCircle2 className="h-4 w-4" />
              {t(`অনুমোদন (${pendingApprovals})`, `Approvals (${pendingApprovals})`)}
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <button
              key={s.labelEn}
              type="button"
              onClick={() => onNavigateTab(s.tab)}
              className="flex items-center justify-between rounded-2xl border border-[#E2DDD5] bg-white p-4 text-left shadow-sm transition hover:border-[#0E5A3B]"
            >
              <div>
                <p className="text-sm font-medium text-[#52635A]">{t(s.labelBn, s.labelEn)}</p>
                <p className="mt-1 text-2xl font-extrabold text-[#17231C]">{s.value}</p>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${s.color}`}>
                <Icon className="h-6 w-6" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Live Session + AI Suggestions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Live Session Status */}
        <div className="rounded-2xl border border-[#E2DDD5] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#17231C]">
              <Radio className="h-5 w-5 text-rose-600" />
              {t('লাইভ সেলিং স্ট্যাটাস', 'Live Selling Status')}
            </h2>
            <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800">
              {activeLive ? t('লাইভ চলছে (SIMULATED)', 'LIVE NOW (SIMULATED)') : t('অফলাইন', 'Offline')}
            </span>
          </div>
          {activeLive && (
            <div className="mt-4 rounded-xl bg-[#FAF8F5] p-4">
              <p className="font-bold text-[#17231C]">{t(activeLive.titleBn, activeLive.titleEn)}</p>
              <p className="mt-1 text-sm text-[#52635A]">
                {t(
                  `দর্শক: ${activeLive.viewers} জন • কমেন্ট: ${activeLive.comments.length}টি`,
                  `Viewers: ${activeLive.viewers} • Comments: ${activeLive.comments.length}`
                )}
              </p>
              <button
                type="button"
                onClick={() => onNavigateTab('live')}
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#0E5A3B] px-4 py-2 text-sm font-bold text-white"
              >
                {t('লাইভ কমেন্ট ম্যানেজ করুন', 'Manage Live Comments')}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* AI Suggestions of the Day */}
        <div className="rounded-2xl border border-[#E2DDD5] bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#17231C]">
            <Sparkles className="h-5 w-5 text-[#D96B27]" />
            {t('আজকের AI পরামর্শ', 'AI Suggestions of the Day')}
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm">
            <li className="rounded-xl bg-[#FAF8F5] p-3">
              <span className="font-bold text-[#0E5A3B]">Inventory Guard:</span>{' '}
              {t(
                `${lowStockCount}টি পণ্যের স্টক ৫টির নিচে নেমেছে — রিস্টক করুন।`,
                `${lowStockCount} products are at or below reorder threshold (5 units).`
              )}
            </li>
            <li className="rounded-xl bg-[#FAF8F5] p-3">
              <span className="font-bold text-[#0E5A3B]">Logistics & Risk:</span>{' '}
              {t(
                '৩টি উচ্চ-মূল্যের COD অর্ডারে কুরিয়ার পাঠানোর আগে ফোনে কনফার্ম করার পরামর্শ।',
                '3 high-value COD orders flagged as suggest-only for phone confirmation before dispatch.'
              )}
            </li>
            <li className="rounded-xl bg-[#FAF8F5] p-3">
              <span className="font-bold text-[#0E5A3B]">Growth Coach:</span>{' '}
              {t(
                'বিয়ের মৌসুম উপলক্ষে জামদানি ও কাতান পোস্টের সেরা সময় সন্ধ্যা ৭টা।',
                'Best posting window for Wedding Jamdani & Katan posts is 7:00 PM BST.'
              )}
            </li>
          </ul>
        </div>
      </div>

      {/* Agent Activity Feed */}
      <div className="rounded-2xl border border-[#E2DDD5] bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#17231C]">
            <Bot className="h-5 w-5 text-[#0E5A3B]" />
            {t('সাম্প্রতিক এজেন্ট অ্যাক্টিভিটি', 'Recent Agent Activity Feed')}
          </h2>
          <button
            type="button"
            onClick={() => onNavigateTab('agents')}
            className="text-sm font-bold text-[#0E5A3B] hover:underline"
          >
            {t('সব এজেন্ট দেখুন →', 'View all agents →')}
          </button>
        </div>
        <div className="mt-4 divide-y divide-[#E2DDD5]">
          {auditLog.slice(-5).reverse().map((entry) => (
            <div key={entry.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
              <div>
                <span className="font-bold text-[#0E5A3B]">{entry.actor}</span>{' '}
                <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs">{entry.action}</span>{' '}
                <span className="text-[#17231C]">{entry.details}</span>
              </div>
              <span className="text-xs text-[#52635A]">{entry.timestamp}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
