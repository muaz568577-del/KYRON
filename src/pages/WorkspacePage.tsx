import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Bot,
  Brain,
  CheckSquare,
  CreditCard,
  Inbox,
  LayoutDashboard,
  Megaphone,
  Menu,
  MessageSquare,
  Package,
  Radio,
  Sparkles,
  TrendingUp,
  Truck,
  Users,
  Workflow,
  X,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { TopNavBar } from '../components/layout/TopNavBar';
import { AgentsAndEvalTab, KnowledgeBaseTab, MemoryTab, WorkflowsTab } from '../components/workspace/AiSystemTabs';
import { ApprovalCenterTab, InventoryTab } from '../components/workspace/ApprovalsAndInventoryTabs';
import { CrmTab, GrowthCoachTab, ReportsTab, ResellersTab } from '../components/workspace/CrmResellersReportsGrowthTabs';
import { DashboardTab } from '../components/workspace/DashboardTab';
import { LiveSellingTab, MessagingTab, PostStudioTab } from '../components/workspace/MarketingAndLiveTabs';
import { OrderInboxTab } from '../components/workspace/OrderInboxTab';
import { PaymentsTab, ShippingTab } from '../components/workspace/PaymentsAndShippingTabs';
import { useKyron } from '../context/KyronContext';
import { bi, WORKSPACE_TABS, WorkspaceTabId } from '../i18n/translations';

const TAB_ICONS: Record<WorkspaceTabId, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  inbox: Inbox,
  approvals: CheckSquare,
  inventory: Package,
  payments: CreditCard,
  shipping: Truck,
  'post-studio': Megaphone,
  'live-selling': Radio,
  messaging: MessageSquare,
  crm: Users,
  resellers: Sparkles,
  reports: BarChart3,
  growth: TrendingUp,
  agents: Bot,
  memory: Brain,
  kb: BookOpen,
  workflows: Workflow,
};

export const WorkspacePage: React.FC<{ initialTab?: WorkspaceTabId }> = ({ initialTab }) => {
  const { language, approvals, persona } = useKyron();
  const [searchParams, setSearchParams] = useSearchParams();
  const paramTab = searchParams.get('tab') as WorkspaceTabId | null;
  const [activeTab, setActiveTab] = useState<WorkspaceTabId>(
    paramTab && TAB_ICONS[paramTab] ? paramTab : initialTab ?? (persona === 'reseller' ? 'resellers' : 'dashboard')
  );
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  useEffect(() => {
    if (paramTab && TAB_ICONS[paramTab]) {
      setActiveTab(paramTab);
    }
  }, [paramTab]);

  const selectTab = (tab: WorkspaceTabId) => {
    setActiveTab(tab);
    setSearchParams({ tab });
    setMobileMoreOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const pendingApprovals = approvals.filter((a) => a.status === 'pending').length;

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardTab onNavigateTab={selectTab} />;
      case 'inbox':
        return <OrderInboxTab />;
      case 'approvals':
        return <ApprovalCenterTab />;
      case 'inventory':
        return <InventoryTab />;
      case 'payments':
        return <PaymentsTab />;
      case 'shipping':
        return <ShippingTab />;
      case 'post-studio':
        return <PostStudioTab />;
      case 'live-selling':
        return <LiveSellingTab />;
      case 'messaging':
        return <MessagingTab />;
      case 'crm':
        return <CrmTab />;
      case 'resellers':
        return <ResellersTab />;
      case 'reports':
        return <ReportsTab />;
      case 'growth':
        return <GrowthCoachTab />;
      case 'agents':
        return <AgentsAndEvalTab />;
      case 'memory':
        return <MemoryTab />;
      case 'kb':
        return <KnowledgeBaseTab />;
      case 'workflows':
        return <WorkflowsTab />;
    }
  };

  const mobilePrimaryTabs: WorkspaceTabId[] = ['dashboard', 'inbox', 'approvals', 'inventory'];

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-20 md:pb-6">
      <TopNavBar />

      <div className="mx-auto flex max-w-7xl gap-4 px-3 pt-4 sm:px-6">
        {/* Tablet Icon Sidebar (640px - 1023px) & Desktop Full Sidebar (>= 1024px) */}
        <aside
          aria-label={bi('ওয়ার্কস্পেস মেনু', 'Workspace modules', language)}
          className="hidden shrink-0 flex-col gap-1 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm md:flex md:w-16 lg:w-64 lg:p-3"
        >
          <div className="hidden px-2 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 lg:block">
            {bi('মডিউলসমূহ (১৭টি)', 'Modules (17)', language)}
          </div>
          {WORKSPACE_TABS.map((tab) => {
            const Icon = TAB_ICONS[tab.id];
            const active = activeTab === tab.id;
            const badge = tab.id === 'approvals' && pendingApprovals > 0 ? pendingApprovals : null;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => selectTab(tab.id)}
                title={bi(tab.bn, tab.en, language)}
                aria-label={bi(tab.bn, tab.en, language)}
                className={`relative flex min-h-[48px] items-center justify-center gap-3 rounded-xl px-2 py-2 text-sm font-semibold transition lg:justify-start lg:px-3 ${
                  active
                    ? 'bg-emerald-800 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-950'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="hidden truncate lg:inline">{bi(tab.bn, tab.en, language)}</span>
                {badge !== null && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold lg:ml-auto ${
                      active ? 'bg-orange-500 text-white' : 'bg-orange-100 text-orange-900'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1">{renderTab()}</main>
      </div>

      {/* Phone Bottom Tab Bar (360px - 639px) */}
      <nav
        aria-label={bi('মোবাইল বটম নেভিগেশন', 'Mobile bottom navigation', language)}
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-slate-200 bg-white px-1 py-1 shadow-lg md:hidden"
      >
        {mobilePrimaryTabs.map((tabId) => {
          const meta = WORKSPACE_TABS.find((t) => t.id === tabId)!;
          const Icon = TAB_ICONS[tabId];
          const active = activeTab === tabId;
          return (
            <button
              key={tabId}
              type="button"
              onClick={() => selectTab(tabId)}
              aria-label={bi(meta.bn, meta.en, language)}
              className={`relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-bold ${
                active ? 'text-emerald-800 bg-emerald-50' : 'text-slate-600'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="max-w-full truncate">{bi(meta.bn, meta.en, language)}</span>
              {tabId === 'approvals' && pendingApprovals > 0 && (
                <span className="absolute right-2 top-1 rounded-full bg-orange-600 px-1.5 text-[10px] font-bold text-white">
                  {pendingApprovals}
                </span>
              )}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMobileMoreOpen(true)}
          aria-label={bi('সব মডিউল', 'All modules', language)}
          className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-bold text-slate-700"
        >
          <Menu className="h-5 w-5" />
          <span>{bi('আরও', 'More', language)}</span>
        </button>
      </nav>

      {/* Mobile All-Modules Sheet */}
      {mobileMoreOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-slate-900/60 md:hidden">
          <div className="max-h-[82vh] overflow-y-auto rounded-t-3xl bg-white p-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-base font-extrabold text-slate-900">
                {bi('সকল সেলার ও এআই মডিউল', 'All Seller & AI Modules', language)}
              </span>
              <button
                type="button"
                onClick={() => setMobileMoreOpen(false)}
                aria-label="Close modules menu"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {WORKSPACE_TABS.map((tab) => {
                const Icon = TAB_ICONS[tab.id];
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => selectTab(tab.id)}
                    className={`flex min-h-[48px] items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-bold ${
                      activeTab === tab.id
                        ? 'border-emerald-800 bg-emerald-800 text-white'
                        : 'border-slate-200 bg-[#FAF9F6] text-slate-800'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{bi(tab.bn, tab.en, language)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
