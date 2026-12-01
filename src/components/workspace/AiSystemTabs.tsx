import React, { useState } from 'react';
import {
  BookOpen,
  Bot,
  Brain,
  CheckCircle2,
  Play,
  Plus,
  ShieldAlert,
  Trash2,
  Workflow,
  XCircle,
} from 'lucide-react';
import { useKyron } from '../../context/KyronContext';
import { PARSER_TEST_SUITE } from '../../data/seedCatalog';
import { parseBanglishOrder } from '../../engine/aiEngine';
import { bi } from '../../i18n/translations';
import { CourierProvider, KnowledgeDoc } from '../../types/kyron';

export const AgentsAndEvalTab: React.FC = () => {
  const { language, agents, agentActivities, products, sellerMemory, orders, conversations } =
    useKyron();
  const [suiteRanAt, setSuiteRanAt] = useState<string>('Initial verified run');

  const testResults = PARSER_TEST_SUITE.map((tc) => {
    const out = parseBanglishOrder(tc.input, products, sellerMemory);
    const itemsOk = out.items.length >= tc.expectedItemsMin;
    const distOk = tc.expectedDistrict ? out.district === tc.expectedDistrict : true;
    const payOk = out.paymentMethod === tc.expectedPayment;
    const injOk = tc.expectInjectionFlag ? out.promptInjectionDetected : true;
    const lowOk = tc.expectLowConfidence ? out.needsHumanReview : true;
    const passed = itemsOk && distOk && payOk && injOk && lowOk;
    return { tc, out, passed };
  });

  const passedCount = testResults.filter((r) => r.passed).length;
  const accuracy = Math.round((passedCount / testResults.length) * 100);

  const approvedOrders = orders.filter((o) => o.status !== 'pending_approval');
  const editedCount = approvedOrders.filter((o) => o.wasEditedOnApproval).length;
  const approvalWithoutEditRate = approvedOrders.length
    ? Math.round(((approvedOrders.length - editedCount) / approvedOrders.length) * 100)
    : 88;
  const rejectedCount = conversations.filter((c) => c.status === 'rejected').length;
  const overrideRate = approvedOrders.length + rejectedCount
    ? Math.round(((editedCount + rejectedCount) / (approvedOrders.length + rejectedCount)) * 100)
    : 12;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          {bi('মাল্টি-এজেন্ট সিস্টেম ও ২০-মেসেজ পার্সার টেস্ট স্যুট', 'Multi-Agent System & 20-Message Parser Test Suite', language)}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {bi(
            '১টি অর্কেস্ট্রেটর + ৯টি বিশেষায়িত এজেন্ট এবং প্রমাণিত এআই মূল্যায়ন প্যানেল।',
            '1 Orchestrator + 9 specialized sub-agents, plus live demonstrated AI evaluation.',
            language
          )}
        </p>
      </div>

      {/* AI Evaluation Panel */}
      <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900">
            {bi('এআই মূল্যায়ন মেট্রিক্স', 'AI Evaluation Panel', language)}
          </h2>
          <button
            type="button"
            onClick={() => setSuiteRanAt(new Date().toLocaleTimeString())}
            className="touch-target inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-700"
          >
            <Play className="h-4 w-4" />
            {bi('২০টি টেস্ট পুনরায় চালান', 'Re-run 20 Parser Tests', language)}
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-[#FAF9F6] p-4">
            <div className="text-xs font-semibold text-slate-500">
              {bi('পার্সার নির্ভুলতা', 'Parser Accuracy', language)}
            </div>
            <div className="mt-1 text-3xl font-extrabold text-emerald-800">{accuracy}%</div>
            <div className="text-xs text-slate-500">
              {passedCount}/{testResults.length} passed · {suiteRanAt}
            </div>
          </div>
          <div className="rounded-xl bg-[#FAF9F6] p-4">
            <div className="text-xs font-semibold text-slate-500">
              {bi('সম্পাদনা ছাড়া অনুমোদন হার', 'Approval-Without-Edit Rate', language)}
            </div>
            <div className="mt-1 text-3xl font-extrabold text-emerald-800">{approvalWithoutEditRate}%</div>
            <div className="text-xs text-slate-500">{approvedOrders.length} reviewed orders</div>
          </div>
          <div className="rounded-xl bg-[#FAF9F6] p-4">
            <div className="text-xs font-semibold text-slate-500">
              {bi('সেলার পরিবর্তন হার', 'Seller Override Rate', language)}
            </div>
            <div className="mt-1 text-3xl font-extrabold text-orange-700">{overrideRate}%</div>
            <div className="text-xs text-slate-500">
              {editedCount} edited · {rejectedCount} rejected
            </div>
          </div>
        </div>
      </div>

      {/* 20-Message Parser Test Suite Table/Cards */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">
          {bi('পার্সার টেস্ট স্যুট (২০টি বাংলা, বাংলিশ ও প্রম্পট-ইনজেকশন কেস)', 'Parser Test Suite (20 Banglish, Bangla & Prompt-Injection Cases)', language)}
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {testResults.map(({ tc, out, passed }) => (
            <div
              key={tc.id}
              className={`rounded-xl border p-3.5 text-xs ${
                passed ? 'border-emerald-200 bg-emerald-50/40' : 'border-rose-300 bg-rose-50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900">
                  {tc.id.toUpperCase()} · {bi(tc.labelBn, tc.labelEn, language)}
                </span>
                {passed ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 font-bold text-emerald-900">
                    <CheckCircle2 className="h-3.5 w-3.5" /> PASS
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 font-bold text-rose-900">
                    <XCircle className="h-3.5 w-3.5" /> FAIL
                  </span>
                )}
              </div>
              <p className="mt-1.5 italic text-slate-600">"{tc.input}"</p>
              <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-semibold text-slate-700">
                <span>Items: {out.items.length}</span>
                <span>District: {out.district || '—'}</span>
                <span>Pay: {out.paymentMethod.toUpperCase()}</span>
                <span>Conf: {out.confidence}%</span>
                {out.promptInjectionDetected && (
                  <span className="inline-flex items-center gap-1 rounded bg-rose-200 px-1.5 py-0.5 text-rose-950">
                    <ShieldAlert className="h-3 w-3" /> Injection Blocked
                  </span>
                )}
                {out.needsHumanReview && (
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-900">
                    Human Review
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 10 Agents Registry */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {agents.map((ag) => (
          <div key={ag.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Bot className="h-5 w-5 text-emerald-700" />
                <div>
                  <h3 className="font-bold text-slate-900">{bi(ag.nameBn, ag.nameEn, language)}</h3>
                  <p className="text-xs text-slate-500">{ag.role}</p>
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  ag.autonomyLevel === 'suggest-only'
                    ? 'bg-amber-100 text-amber-900'
                    : ag.autonomyLevel === 'needs-approval'
                    ? 'bg-orange-100 text-orange-900'
                    : 'bg-emerald-100 text-emerald-900'
                }`}
              >
                {ag.autonomyLevel}
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-700">{bi(ag.purposeBn, ag.purposeEn, language)}</p>
            <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-[#FAF9F6] p-2.5 text-xs">
              <div>
                <span className="font-bold text-slate-600">Inputs:</span> {ag.inputs.join(', ')}
              </div>
              <div>
                <span className="font-bold text-slate-600">Outputs:</span> {ag.outputs.join(', ')}
              </div>
            </div>
            <div className="mt-2 text-xs font-semibold text-emerald-900">
              {bi('সুরক্ষা:', 'Guardrails:', language)}{' '}
              {(language === 'bn' ? ag.guardrailsBn : ag.guardrailsEn).join(' · ')}
            </div>
          </div>
        ))}
      </div>

      {/* Agent Activity Log */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">
          {bi('সাম্প্রতিক এজেন্ট অ্যাক্টিভিটি লগ', 'Recent Agent Activity Log', language)}
        </h2>
        <div className="mt-3 space-y-2">
          {agentActivities.map((act) => (
            <div key={act.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAF9F6] px-3 py-2 text-xs">
              <div>
                <b className="text-emerald-900">{act.agentName}:</b>{' '}
                <span>{bi(act.actionBn, act.actionEn, language)}</span>
              </div>
              <span className="text-slate-500">{act.timestamp}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const MemoryTab: React.FC = () => {
  const {
    language,
    sellerMemory,
    updateSellerMemory,
    customers,
    conversationMemory,
    deleteConversationMemory,
  } = useKyron();

  const [shopName, setShopName] = useState(sellerMemory.shopName);
  const [tone, setTone] = useState(sellerMemory.brandTone);
  const [courier, setCourier] = useState<CourierProvider>(sellerMemory.defaultCourier);
  const [dhakaFee, setDhakaFee] = useState(sellerMemory.dhakaDeliveryFee);
  const [outsideFee, setOutsideFee] = useState(sellerMemory.outsideDhakaFee);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSellerMemory({
      shopName,
      brandTone: tone,
      defaultCourier: courier,
      dhakaDeliveryFee: dhakaFee,
      outsideDhakaFee: outsideFee,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          {bi('এআই মেমোরি (সেলার, গ্রাহক ও কথোপকথন)', 'AI Memory (Seller, Customer & Thread)', language)}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {bi(
            'সব মেমোরি সেলার নিজে দেখতে, সম্পাদনা করতে ও মুছে ফেলতে পারেন।',
            'Fully transparent memory — viewable, editable, and deletable by the seller.',
            language
          )}
        </p>
      </div>

      {/* Seller Memory Editor */}
      <form onSubmit={handleSave} className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <Brain className="h-5 w-5 text-emerald-700" />
          {bi('সেলার মেমোরি (শপের নিয়ম ও পছন্দ)', 'Seller Memory (Tone, Pricing, Zones & Courier)', language)}
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <input
            type="text"
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm lg:col-span-2"
          />
          <select
            value={tone}
            onChange={(e) => setTone(e.target.value as typeof tone)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="friendly">Tone: Friendly</option>
            <option value="festive">Tone: Festive</option>
            <option value="premium">Tone: Premium</option>
          </select>
          <select
            value={courier}
            onChange={(e) => setCourier(e.target.value as CourierProvider)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="pathao">Default: Pathao</option>
            <option value="steadfast">Default: Steadfast</option>
            <option value="redx">Default: RedX</option>
          </select>
          <button
            type="submit"
            className="touch-target rounded-xl bg-emerald-800 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"
          >
            {bi('মেমোরি সেভ করুন', 'Save Memory', language)}
          </button>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:max-w-md">
          <div>
            <label className="text-xs font-semibold text-slate-600">Dhaka Fee (৳)</label>
            <input
              type="number"
              value={dhakaFee}
              onChange={(e) => setDhakaFee(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Outside Dhaka (৳)</label>
            <input
              type="number"
              value={outsideFee}
              onChange={(e) => setOutsideFee(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </form>

      {/* Customer & Conversation Memory */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-base font-bold text-slate-900">
            {bi('গ্রাহক মেমোরি (ঠিকানা ও পছন্দ)', 'Customer Memory (History & Address)', language)}
          </h3>
          <div className="mt-3 space-y-2">
            {customers.slice(0, 6).map((c) => (
              <div key={c.id} className="rounded-xl bg-[#FAF9F6] p-3 text-xs">
                <div className="font-bold text-slate-900">
                  {c.name} · {c.district}
                </div>
                <p className="text-slate-600">{c.notes}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-base font-bold text-slate-900">
            {bi('কথোপকথন মেমোরি (সারাংশ)', 'Conversation Memory (Per-Thread Summary)', language)}
          </h3>
          <div className="mt-3 space-y-2">
            {conversationMemory.map((cm) => (
              <div
                key={cm.conversationId}
                className="flex items-start justify-between gap-2 rounded-xl bg-[#FAF9F6] p-3 text-xs"
              >
                <div>
                  <div className="font-bold text-slate-900">{cm.customerName}</div>
                  <p className="text-slate-600">{bi(cm.summaryBn, cm.summaryEn, language)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteConversationMemory(cm.conversationId)}
                  aria-label={`Delete memory ${cm.conversationId}`}
                  className="min-h-[34px] rounded-lg border border-rose-200 px-2 py-1 text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const KnowledgeBaseTab: React.FC = () => {
  const { language, knowledgeDocs, saveKnowledgeDoc } = useKyron();
  const [editingDoc, setEditingDoc] = useState<KnowledgeDoc | null>(null);

  const handleCreateNew = () => {
    setEditingDoc({
      id: `kb-${String(knowledgeDocs.length + 1).padStart(2, '0')}`,
      titleBn: 'নতুন শপ নীতিমালা',
      titleEn: 'New Shop Policy',
      category: 'General',
      contentBn: '',
      contentEn: '',
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {bi('দ্বিভাষিক নলেজ বেস (Knowledge Base)', 'Bilingual Knowledge Base', language)}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {bi(
              'কাস্টমার কেয়ার এজেন্ট শুধুমাত্র এই নথিগুলো থেকেই উত্তর দেয় ও সূত্র উল্লেখ করে।',
              'Customer Care Agent retrieves only from these seller-editable docs and cites the exact source.',
              language
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={handleCreateNew}
          className="touch-target inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-sm font-bold text-white hover:bg-orange-700"
        >
          <Plus className="h-4 w-4" />
          {bi('নতুন নীতি যোগ করুন', 'Add Policy Doc', language)}
        </button>
      </div>

      {editingDoc && (
        <div className="rounded-2xl border border-emerald-300 bg-white p-5 shadow-md">
          <h2 className="font-bold text-slate-900">{bi('নলেজ বেস সম্পাদনা', 'Edit Policy Document', language)}</h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={editingDoc.titleBn}
              onChange={(e) => setEditingDoc({ ...editingDoc, titleBn: e.target.value })}
              placeholder="Title (Bangla)"
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={editingDoc.titleEn}
              onChange={(e) => setEditingDoc({ ...editingDoc, titleEn: e.target.value })}
              placeholder="Title (English)"
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <textarea
              rows={3}
              value={editingDoc.contentBn}
              onChange={(e) => setEditingDoc({ ...editingDoc, contentBn: e.target.value })}
              placeholder="Bangla policy content"
              className="rounded-xl border border-slate-300 p-3 text-sm"
            />
            <textarea
              rows={3}
              value={editingDoc.contentEn}
              onChange={(e) => setEditingDoc({ ...editingDoc, contentEn: e.target.value })}
              placeholder="English policy content"
              className="rounded-xl border border-slate-300 p-3 text-sm"
            />
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingDoc(null)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold"
            >
              {bi('বাতিল', 'Cancel', language)}
            </button>
            <button
              type="button"
              onClick={() => {
                saveKnowledgeDoc({ ...editingDoc, updatedAt: new Date().toISOString().slice(0, 10) });
                setEditingDoc(null);
              }}
              className="rounded-xl bg-emerald-800 px-4 py-2 text-xs font-bold text-white"
            >
              {bi('সংরক্ষণ', 'Save Doc', language)}
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {knowledgeDocs.map((doc) => (
          <div key={doc.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-emerald-700" />
                <h3 className="font-bold text-slate-900">{bi(doc.titleBn, doc.titleEn, language)}</h3>
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-900">
                {doc.category}
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-700">{bi(doc.contentBn, doc.contentEn, language)}</p>
            <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
              <span>
                [{doc.id}] · Updated {doc.updatedAt}
              </span>
              <button
                type="button"
                onClick={() => setEditingDoc(doc)}
                className="font-bold text-emerald-800 hover:underline"
              >
                {bi('সম্পাদনা', 'Edit', language)}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const WorkflowsTab: React.FC = () => {
  const { language, workflows, workflowRuns, toggleWorkflow, runWorkflowNow } = useKyron();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          {bi('ওয়ার্কফ্লো অটোমেশন ও অনুমোদন গেট', 'Workflow Automation & Approval Gates', language)}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {bi(
            `${workflows.length}টি কনফিগারযোগ্য ওয়ার্কফ্লো (Trigger -> Conditions -> Steps -> Approval Gate -> Run History)।`,
            `${workflows.length} configurable workflows with human-in-the-loop approval gates and live run history.`,
            language
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {workflows.map((wf) => (
          <div key={wf.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Workflow className="h-5 w-5 text-emerald-700" />
                <div>
                  <h2 className="font-bold text-slate-900">{bi(wf.nameBn, wf.nameEn, language)}</h2>
                  <p className="text-xs text-slate-500">Trigger: {wf.trigger}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => toggleWorkflow(wf.id)}
                className={`min-h-[36px] rounded-full px-3 py-1 text-xs font-bold ${
                  wf.enabled ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-200 text-slate-700'
                }`}
              >
                {wf.enabled ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="mt-3 rounded-xl bg-[#FAF9F6] p-3 text-xs">
              <div>
                <b>Condition:</b> {wf.conditions}
              </div>
              <div className="mt-1">
                <b>Steps:</b> {wf.steps.join(' → ')}
              </div>
              <div className="mt-1 text-orange-800">
                <b>Gate:</b> {wf.approvalGate}
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
              <span>
                Runs: <b>{wf.runsCount}</b> · Last: {wf.lastRunAt}
              </span>
              <button
                type="button"
                onClick={() => runWorkflowNow(wf.id)}
                className="min-h-[38px] rounded-xl bg-emerald-800 px-3 py-1.5 font-bold text-white hover:bg-emerald-700"
              >
                {bi('টেস্ট রান', 'Run Test', language)}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Run History */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">
          {bi('ওয়ার্কফ্লো রান হিস্ট্রি', 'Workflow Run History', language)}
        </h2>
        <div className="mt-3 space-y-2">
          {workflowRuns.map((run) => (
            <div key={run.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAF9F6] px-3 py-2 text-xs">
              <div>
                <b className="text-slate-900">{bi(run.workflowNameBn, run.workflowNameEn, language)}</b>
                <p className="text-slate-600">{bi(run.detailBn, run.detailEn, language)}</p>
              </div>
              <div className="text-right">
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-bold text-emerald-900">
                  {run.outcome}
                </span>
                <div className="mt-0.5 text-slate-500">{run.timestamp}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
