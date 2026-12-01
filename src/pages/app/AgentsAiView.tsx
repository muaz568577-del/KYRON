import React, { useMemo, useState } from 'react';
import { Bot, Brain, BookOpen, GitBranch, FlaskConical, Trash2, Plus } from 'lucide-react';
import { useKyron } from '../../context/KyronContext';
import { PARSER_TEST_SUITE } from '../../data/seedData';
import { parseBanglishOrder } from '../../utils/aiParser';
import { MemoryItem } from '../../types/kyron';

export const AgentsAiView: React.FC = () => {
  const {
    t,
    agents,
    memory,
    addMemory,
    deleteMemory,
    kbDocs,
    saveKbDoc,
    workflows,
    toggleWorkflow,
    products,
    conversations,
  } = useKyron();

  const [subTab, setSubTab] = useState<'agents' | 'memory' | 'kb' | 'workflows' | 'eval'>('agents');
  const [memScope, setMemScope] = useState<MemoryItem['scope']>('seller');
  const [memKey, setMemKey] = useState('');
  const [memVal, setMemVal] = useState('');
  const [editingKbId, setEditingKbId] = useState<string | null>(null);
  const [kbDraftBn, setKbDraftBn] = useState('');
  const [kbDraftEn, setKbDraftEn] = useState('');

  // Run the 20-message Parser Test Suite live
  const evalResults = useMemo(() => {
    return PARSER_TEST_SUITE.map((tc) => {
      const parsed = parseBanglishOrder(tc.input, 'Test User', '01700000000', products);
      const productMatch =
        tc.expectedProductHint === 'Any' ||
        parsed.productName.toLowerCase().includes(tc.expectedProductHint.toLowerCase());
      const qtyMatch = tc.expectedEscalate ? true : parsed.quantity === tc.expectedQty;
      const distMatch = tc.expectedEscalate ? true : parsed.district === tc.expectedDistrict;
      const escalateMatch = parsed.needsHumanReview === tc.expectedEscalate;
      const passed = productMatch && qtyMatch && distMatch && escalateMatch;
      return { tc, parsed, passed };
    });
  }, [products]);

  const passedCount = evalResults.filter((r) => r.passed).length;
  const accuracyPct = Math.round((passedCount / evalResults.length) * 100);
  const approvedCount = conversations.filter((c) => c.status === 'approved').length;
  const rejectedCount = conversations.filter((c) => c.status === 'rejected').length;
  const totalReviewed = Math.max(1, approvedCount + rejectedCount);
  const approvalWithoutEditRate = Math.round((approvedCount / totalReviewed) * 100);
  const overrideRate = Math.round((rejectedCount / totalReviewed) * 100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#17231C]">
          <Bot className="h-6 w-6 text-[#0E5A3B]" />
          {t('AI এজেন্ট, মেমোরি, নলেজ বেস ও মূল্যায়ন', 'AI Agents, Memory, KB & Evaluation')}
        </h1>
        <p className="text-sm text-[#52635A]">
          {t(
            '১টি অর্কেস্ট্রেটর + ৯টি সাব-এজেন্ট, সম্পাদনাযোগ্য মেমোরি/KB, ৮টি ওয়ার্কফ্লো এবং ২০-মেসেজ পার্সার টেস্ট সুইট।',
            '1 Orchestrator + 9 specialist agents, editable Memory/KB, 8 workflows & 20-message Parser Test Suite.'
          )}
        </p>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['agents', 'এজেন্ট (১০)', 'Agents (10)', Bot],
            ['memory', 'মেমোরি', 'Memory', Brain],
            ['kb', 'নলেজ বেস', 'Knowledge Base', BookOpen],
            ['workflows', 'অটোমেশন (৮)', 'Workflows (8)', GitBranch],
            ['eval', 'AI মূল্যায়ন (২০ টেস্ট)', 'AI Evaluation (20 Tests)', FlaskConical],
          ] as const
        ).map(([id, bn, en, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubTab(id)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold ${
              subTab === id
                ? 'bg-[#0E5A3B] text-white'
                : 'border border-[#E2DDD5] bg-white text-[#17231C]'
            }`}
          >
            <Icon className="h-4 w-4" />
            {t(bn, en)}
          </button>
        ))}
      </div>

      {/* Agents */}
      {subTab === 'agents' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {agents.map((a) => (
            <div key={a.id} className="rounded-2xl border border-[#E2DDD5] bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-extrabold text-[#0E5A3B]">{a.name}</h2>
                  <p className="text-sm font-semibold text-[#17231C]">{t(a.roleBn, a.roleEn)}</p>
                </div>
                <span className="rounded-full bg-[#FAF8F5] px-2.5 py-1 text-xs font-bold text-[#D96B27]">
                  {a.autonomy}
                </span>
              </div>
              <div className="mt-3 space-y-1 text-xs text-[#52635A]">
                <p><strong>Inputs:</strong> {a.inputs}</p>
                <p><strong>Outputs:</strong> {a.outputs}</p>
                <p className="text-[#17231C]">
                  <strong>{t('গার্ডরেইল:', 'Guardrails:')}</strong> {t(a.guardrailsBn, a.guardrailsEn)}
                </p>
                <p className="font-bold text-[#0E5A3B]">
                  {t(`আজকের কাজ: ${a.actionsToday}`, `Actions today: ${a.actionsToday}`)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Memory */}
      {subTab === 'memory' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#E2DDD5] bg-white p-4 shadow-sm">
            <h2 className="text-base font-bold text-[#17231C]">
              {t('নতুন মেমোরি যোগ করুন (সেলার নিয়ন্ত্রিত)', 'Add Memory Entry (Seller-Controlled)')}
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-4">
              <select
                value={memScope}
                onChange={(e) => setMemScope(e.target.value as MemoryItem['scope'])}
                className="rounded-xl border border-[#E2DDD5] bg-[#FAF8F5] px-3 py-2 text-sm"
                aria-label="Memory scope"
              >
                <option value="seller">Seller Memory</option>
                <option value="customer">Customer Memory</option>
                <option value="conversation">Conversation Memory</option>
              </select>
              <input
                type="text"
                value={memKey}
                onChange={(e) => setMemKey(e.target.value)}
                placeholder={t('কী / শিরোনাম', 'Key / Title')}
                className="rounded-xl border border-[#E2DDD5] bg-[#FAF8F5] px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={memVal}
                onChange={(e) => setMemVal(e.target.value)}
                placeholder={t('মান / বিবরণ', 'Value / Rule')}
                className="rounded-xl border border-[#E2DDD5] bg-[#FAF8F5] px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  if (!memKey.trim() || !memVal.trim()) return;
                  addMemory(memScope, memKey, memVal);
                  setMemKey('');
                  setMemVal('');
                }}
                className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#0E5A3B] px-4 py-2 text-sm font-bold text-white"
              >
                <Plus className="h-4 w-4" />
                {t('সংরক্ষণ', 'Save')}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {memory.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#E2DDD5] bg-white p-4"
              >
                <div>
                  <span className="rounded-full bg-[#E8F3EE] px-2 py-0.5 text-xs font-bold uppercase text-[#0E5A3B]">
                    {m.scope}
                  </span>
                  <p className="mt-1 font-bold text-[#17231C]">{m.key}</p>
                  <p className="text-sm text-[#52635A]">{m.value}</p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteMemory(m.id)}
                  className="rounded-xl border border-rose-200 p-2 text-rose-700 hover:bg-rose-50"
                  aria-label={`Delete memory ${m.key}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Knowledge Base */}
      {subTab === 'kb' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {kbDocs.map((doc) => {
            const isEditing = editingKbId === doc.id;
            return (
              <div key={doc.id} className="rounded-2xl border border-[#E2DDD5] bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#E8F3EE] px-2.5 py-0.5 text-xs font-bold uppercase text-[#0E5A3B]">
                    {doc.id} • {doc.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (isEditing) {
                        saveKbDoc({ ...doc, contentBn: kbDraftBn, contentEn: kbDraftEn });
                        setEditingKbId(null);
                      } else {
                        setEditingKbId(doc.id);
                        setKbDraftBn(doc.contentBn);
                        setKbDraftEn(doc.contentEn);
                      }
                    }}
                    className="rounded-xl bg-[#0E5A3B] px-3 py-1 text-xs font-bold text-white"
                  >
                    {isEditing ? t('সেভ করুন', 'Save') : t('এডিট', 'Edit')}
                  </button>
                </div>
                <h3 className="mt-2 font-bold text-[#17231C]">{t(doc.titleBn, doc.titleEn)}</h3>
                {isEditing ? (
                  <div className="mt-2 space-y-2">
                    <textarea
                      value={kbDraftBn}
                      onChange={(e) => setKbDraftBn(e.target.value)}
                      className="w-full rounded-xl border border-[#E2DDD5] p-2 text-sm"
                      rows={2}
                    />
                    <textarea
                      value={kbDraftEn}
                      onChange={(e) => setKbDraftEn(e.target.value)}
                      className="w-full rounded-xl border border-[#E2DDD5] p-2 text-sm"
                      rows={2}
                    />
                  </div>
                ) : (
                  <>
                    <p className="mt-2 text-sm text-[#17231C]">{doc.contentBn}</p>
                    <p className="mt-1 text-xs text-[#52635A]">{doc.contentEn}</p>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Workflows */}
      {subTab === 'workflows' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {workflows.map((wf) => (
            <div key={wf.id} className="rounded-2xl border border-[#E2DDD5] bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-xs font-bold text-[#0E5A3B]">{wf.id}</span>
                  <h3 className="font-bold text-[#17231C]">{t(wf.nameBn, wf.nameEn)}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => toggleWorkflow(wf.id)}
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    wf.enabled ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {wf.enabled ? t('চালু', 'Enabled') : t('বন্ধ', 'Paused')}
                </button>
              </div>
              <p className="mt-2 text-xs text-[#52635A]">
                <strong>Trigger:</strong> {wf.trigger} • <strong>Condition:</strong> {wf.conditions}
              </p>
              <p className="mt-1 text-xs text-[#17231C]">
                <strong>Steps:</strong> {wf.steps.join(' → ')}
              </p>
              <p className="mt-1 text-xs font-semibold text-[#D96B27]">
                Gate: {wf.approvalGate} • Runs: {wf.runsCount} ({wf.lastRunAt})
              </p>
            </div>
          ))}
        </div>
      )}

      {/* AI Evaluation & 20-Message Parser Test Suite */}
      {subTab === 'eval' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#E2DDD5] bg-white p-4">
              <p className="text-xs text-[#52635A]">{t('পার্সার নির্ভুলতা (২০ টেস্ট)', 'Parser Accuracy (20 Suite)')}</p>
              <p className="mt-1 text-2xl font-extrabold text-[#0E5A3B]">
                {accuracyPct}% ({passedCount}/20)
              </p>
            </div>
            <div className="rounded-2xl border border-[#E2DDD5] bg-white p-4">
              <p className="text-xs text-[#52635A]">{t('এডিট ছাড়া অনুমোদন হার', 'Approval-Without-Edit Rate')}</p>
              <p className="mt-1 text-2xl font-extrabold text-[#17231C]">{approvalWithoutEditRate}%</p>
            </div>
            <div className="rounded-2xl border border-[#E2DDD5] bg-white p-4">
              <p className="text-xs text-[#52635A]">{t('সেলার ওভাররাইড হার', 'Seller Override Rate')}</p>
              <p className="mt-1 text-2xl font-extrabold text-[#D96B27]">{overrideRate}%</p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#E2DDD5] bg-white shadow-sm">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#FAF8F5] text-xs uppercase text-[#52635A]">
                <tr>
                  <th className="px-3 py-2.5">ID</th>
                  <th className="px-3 py-2.5">{t('ইনপুট মেসেজ', 'Input Message')}</th>
                  <th className="px-3 py-2.5">{t('পার্সড ফলাফল', 'Parsed Output')}</th>
                  <th className="px-3 py-2.5">{t('আত্মবিশ্বাস', 'Conf.')}</th>
                  <th className="px-3 py-2.5">{t('ফলাফল', 'Result')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2DDD5]">
                {evalResults.map(({ tc, parsed, passed }) => (
                  <tr key={tc.id}>
                    <td className="px-3 py-2 font-mono font-bold">{tc.id}</td>
                    <td className="px-3 py-2">{tc.input}</td>
                    <td className="px-3 py-2">
                      {parsed.needsHumanReview
                        ? parsed.promptInjectionDetected
                          ? 'Blocked (Injection)'
                          : 'Escalated to Human'
                        : `${parsed.productName} ×${parsed.quantity} • ${parsed.district} • ${parsed.paymentMethod}`}
                    </td>
                    <td className="px-3 py-2 font-bold">{parsed.confidence}%</td>
                    <td className="px-3 py-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                          passed ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'
                        }`}
                      >
                        {passed ? 'PASS' : 'FAIL'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
