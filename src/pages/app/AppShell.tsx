import React, { useState } from 'react';
import {
  Award,
  BarChart3,
  Bot,
  CheckSquare,
  CreditCard,
  Inbox,
  LayoutDashboard,
  Lightbulb,
  Menu,
  MessageCircle,
  Package,
  Radio,
  Sparkles,
  Truck,
  Users,
} from 'lucide-react';
import { useKyron } from '../../context/KyronContext';
import { TopNav } from '../../components/TopNav';
import { DashboardView } from './DashboardView';
import { OrderInboxView } from './OrderInboxView';
import { ApprovalCenterView } from './ApprovalCenterView';
import { InventoryView } from './InventoryView';
import { PaymentsView } from './PaymentsView';
import { ShippingView } from './ShippingView';
import { PostStudioView } from './PostStudioView';
import { LiveSellingView } from './LiveSellingView';
import { MessagingCrmView } from './MessagingCrmView';
import { GrowthCoachView, ReportsView, ResellersView } from './ResellersReportsCoachView';
import { AgentsAiView } from './AgentsAiView';

export const AppShell: React.FC<{ guidedBanner?: boolean }> = ({ guidedBanner = false }) => {
  const { t, approvals } = useKyron();
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [moreOpen, setMoreOpen] = useState(false);

  const pendingApprovals = approvals.filter((a) => a.status === 'pending').length;

  const menuItems = [
    { id: 'dashboard', bn: 'ড্যাশবোর্ড', en: 'Dashboard', icon: LayoutDashboard },
    { id: 'inbox', bn: 'অর্ডার ইনবক্স', en: 'Order Inbox', icon: Inbox },
    { id: 'approvals', bn: `অনুমোদন (${pendingApprovals})`, en: `Approvals (${pendingApprovals})`, icon: CheckSquare },
    { id: 'inventory', bn: 'ইনভেন্টরি', en: 'Inventory', icon: Package },
    { id: 'payments', bn: 'পেমেন্ট', en: 'Payments', icon: CreditCard },
    { id: 'shipping', bn: 'শিপিং ও রিস্ক', en: 'Shipping & Risk', icon: Truck },
    { id: 'posts', bn: 'AI পোস্ট স্টুডিও', en: 'AI Post Studio', icon: Sparkles },
    { id: 'live', bn: 'লাইভ সেলিং', en: 'Live Selling', icon: Radio },
    { id: 'messaging', bn: 'মেসেজিং', en: 'Messaging', icon: MessageCircle },
    { id: 'crm', bn: 'কাস্টমার CRM', en: 'Customer CRM', icon: Users },
    { id: 'resellers', bn: 'রিসেলার', en: 'Resellers', icon: Award },
    { id: 'reports', bn: 'রিপোর্ট', en: 'Reports', icon: BarChart3 },
    { id: 'coach', bn: 'গ্রোথ কোচ', en: 'Growth Coach', icon: Lightbulb },
    { id: 'agents', bn: 'AI এজেন্ট ও টেস্ট', en: 'Agents & Eval', icon: Bot },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView onNavigateTab={setActiveTab} />;
      case 'inbox':
        return <OrderInboxView />;
      case 'approvals':
        return <ApprovalCenterView />;
      case 'inventory':
        return <InventoryView />;
      case 'payments':
        return <PaymentsView />;
      case 'shipping':
        return <ShippingView />;
      case 'posts':
        return <PostStudioView />;
      case 'live':
        return <LiveSellingView />;
      case 'messaging':
        return <MessagingCrmView initialMode="messaging" />;
      case 'crm':
        return <MessagingCrmView initialMode="crm" />;
      case 'resellers':
        return <ResellersView />;
      case 'reports':
        return <ReportsView />;
      case 'coach':
        return <GrowthCoachView />;
      case 'agents':
        return <AgentsAiView />;
      default:
        return <DashboardView onNavigateTab={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] pb-20 sm:pb-6">
      <TopNav />

      {guidedBanner && (
        <div className="border-b border-emerald-200 bg-[#E8F3EE] px-4 py-2.5 text-center text-sm font-semibold text-[#0E5A3B]">
          {t(
            'গাইডেড সেলার ডেমো: ইনবক্স থেকে ১টি অর্ডার অনুমোদন করুন → ইনভেন্টরিতে স্টক দেখুন → পেমেন্ট ও শিপিং সম্পন্ন করুন।',
            'Guided Seller Demo: Approve an order in Inbox → check reserved stock in Inventory → match Payment & dispatch Shipping.'
          )}
        </div>
      )}

      <div className="mx-auto flex max-w-[1440px] gap-4 px-3 py-4 sm:px-5">
        {/* Tablet (icon sidebar) & Desktop (full sidebar) */}
        <aside
          className="hidden shrink-0 sm:block sm:w-16 lg:w-64"
          aria-label={t('সেলার ওয়ার্কস্পেস মেনু', 'Seller workspace sidebar')}
        >
          <div className="sticky top-20 space-y-1 rounded-2xl border border-[#E2DDD5] bg-white p-2 shadow-sm">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  title={t(item.bn, item.en)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-[#0E5A3B] text-white'
                      : 'text-[#17231C] hover:bg-[#E8F3EE] hover:text-[#0E5A3B]'
                  }`}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span className="hidden truncate lg:inline">{t(item.bn, item.en)}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1">{renderContent()}</main>
      </div>

      {/* Mobile Bottom Tab Bar (360-639px) */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t border-[#E2DDD5] bg-white px-1 py-1 sm:hidden"
        aria-label="Mobile bottom navigation"
      >
        {menuItems.slice(0, 4).map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMoreOpen(false);
              }}
              className={`flex flex-1 flex-col items-center justify-center rounded-xl py-1.5 text-[11px] font-bold ${
                active ? 'text-[#0E5A3B]' : 'text-[#52635A]'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="mt-0.5 truncate">{t(item.bn, item.en)}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMoreOpen(!moreOpen)}
          className="flex flex-1 flex-col items-center justify-center rounded-xl py-1.5 text-[11px] font-bold text-[#D96B27]"
        >
          <Menu className="h-5 w-5" />
          <span className="mt-0.5">{t('আরও', 'More')}</span>
        </button>
      </nav>

      {/* Mobile More Drawer */}
      {moreOpen && (
        <div className="fixed inset-x-0 bottom-16 z-40 mx-3 rounded-2xl border border-[#E2DDD5] bg-white p-3 shadow-xl sm:hidden">
          <div className="grid grid-cols-2 gap-2">
            {menuItems.slice(4).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMoreOpen(false);
                  }}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold ${
                    activeTab === item.id
                      ? 'bg-[#0E5A3B] text-white'
                      : 'bg-[#FAF8F5] text-[#17231C]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{t(item.bn, item.en)}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
