import React from 'react';
import { Database, Download } from 'lucide-react';
import { TopNav } from '../components/TopNav';
import { useKyron } from '../context/KyronContext';

export const DataPage: React.FC = () => {
  const { t, products, customers, orders, conversations, resellers, auditLog } = useKyron();

  const downloadJson = () => {
    const data = { products, customers, orders, conversations, resellers, auditLog };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kyron-seeded-export.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <TopNav />
      <main className="mx-auto max-w-[1280px] space-y-6 px-4 py-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#17231C]">
              <Database className="h-6 w-6 text-[#0E5A3B]" />
              {t('ডেটা আর্কিটেকচার, ERD ও এক্সপোর্ট', 'Data Architecture, ERD & Exports')}
            </h1>
            <p className="text-sm text-[#52635A]">
              {t(
                'এনটিটি সম্পর্ক, ডেটা ডিকশনারি এবং সম্পূর্ণ JSON এক্সপোর্ট।',
                'Entity-Relationship Diagram, Data Dictionary & full JSON export.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={downloadJson}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0E5A3B] px-4 py-2 text-sm font-bold text-white"
          >
            <Download className="h-4 w-4" />
            {t('JSON এক্সপোর্ট', 'Export JSON')}
          </button>
        </div>

        {/* Visual ERD */}
        <section className="rounded-2xl border border-[#E2DDD5] bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-[#17231C]">
            {t('এনটিটি সম্পর্ক ডায়াগ্রাম (ERD)', 'Entity Relationship Overview')}
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {[
              ['Customer (30)', 'id, name, phone, district, tags[], consentMarketing'],
              ['Conversation (40)', 'id, channel, customerId, text, parsedDraft'],
              ['Order (60)', 'id, customerId, items[], totalAmount, trxId, courier, risk'],
              ['Product (25)', 'id, nameBn, nameEn, price, variants[], history[]'],
              ['AuditEntry', 'index, actor, action, previousHash, hash'],
            ].map(([entity, fields]) => (
              <div key={entity} className="rounded-xl border border-[#0E5A3B]/30 bg-[#E8F3EE] p-3">
                <p className="font-extrabold text-[#0E5A3B]">{entity}</p>
                <p className="mt-1 font-mono text-xs text-[#17231C]">{fields}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Data Dictionary */}
        <section className="overflow-x-auto rounded-2xl border border-[#E2DDD5] bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-base font-bold text-[#17231C]">
            {t('ডেটা ডিকশনারি', 'Data Dictionary')}
          </h2>
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF8F5] text-xs uppercase text-[#52635A]">
              <tr>
                <th className="px-3 py-2">Entity</th>
                <th className="px-3 py-2">Seeded Count</th>
                <th className="px-3 py-2">PII / Retention</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2DDD5]">
              <tr><td className="px-3 py-2 font-bold">Products</td><td className="px-3 py-2">{products.length}</td><td className="px-3 py-2">Public catalog • No PII</td></tr>
              <tr><td className="px-3 py-2 font-bold">Customers</td><td className="px-3 py-2">{customers.length}</td><td className="px-3 py-2">Phone/Address masked for non-owner roles</td></tr>
              <tr><td className="px-3 py-2 font-bold">Orders</td><td className="px-3 py-2">{orders.length}</td><td className="px-3 py-2">7-year financial ledger retention (prod target)</td></tr>
              <tr><td className="px-3 py-2 font-bold">Conversations</td><td className="px-3 py-2">{conversations.length}</td><td className="px-3 py-2">Untrusted input; prompt-injection sanitized</td></tr>
              <tr><td className="px-3 py-2 font-bold">Resellers</td><td className="px-3 py-2">{resellers.length}</td><td className="px-3 py-2">Commission tier & simulated payout ledger</td></tr>
            </tbody>
          </table>
        </section>
      </main>
    </div>
  );
};
