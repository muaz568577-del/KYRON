import React from 'react';
import {
  AlertOctagon,
  Database,
  Download,
  FileJson,
  Lock,
  Shield,
  ShieldAlert,
} from 'lucide-react';
import { TopNavBar } from '../components/layout/TopNavBar';
import { useKyron } from '../context/KyronContext';
import { bi, maskAddress, maskPhone } from '../i18n/translations';

export const DataPage: React.FC = () => {
  const { language, persona, products, customers, orders, auditLog } = useKyron();

  const downloadJson = (filename: string, data: unknown) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const maskedCustomers = customers.map((c) => ({
    ...c,
    phone: maskPhone(c.phone, persona),
    address: maskAddress(c.address, c.district, persona),
  }));

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-12">
      <TopNavBar />
      <main className="mx-auto max-w-7xl space-y-6 px-4 pt-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {bi('ডেটা মডেল, ইআরডি ও ডিকশনারি (/data)', 'Data Model, ERD & Dictionary (/data)', language)}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {bi(
                'এনটিটি সম্পর্ক, পিআইআই শ্রেণিবিন্যাস এবং JSON/CSV এক্সপোর্ট।',
                'Entity-relationship overview, PII classification dictionary, and live JSON exports.',
                language
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => downloadJson('kyron-products.json', products)}
              className="touch-target inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-3.5 py-2 text-xs font-bold text-white"
            >
              <Download className="h-4 w-4" /> Products JSON ({products.length})
            </button>
            <button
              type="button"
              onClick={() => downloadJson('kyron-customers.json', maskedCustomers)}
              className="touch-target inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800"
            >
              <FileJson className="h-4 w-4" /> Customers JSON ({customers.length})
            </button>
            <button
              type="button"
              onClick={() => downloadJson('kyron-orders.json', orders)}
              className="touch-target inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800"
            >
              <FileJson className="h-4 w-4" /> Orders JSON ({orders.length})
            </button>
            <button
              type="button"
              onClick={() => downloadJson('kyron-audit.json', auditLog)}
              className="touch-target inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800"
            >
              <FileJson className="h-4 w-4" /> Audit JSON ({auditLog.length})
            </button>
          </div>
        </div>

        {/* Visual ERD */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <Database className="h-5 w-5 text-emerald-700" />
            {bi('এনটিটি-রিলেশনশিপ ডায়াগ্রাম (ERD)', 'Entity-Relationship Diagram (ERD)', language)}
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { entity: 'Seller / Tenant', pk: 'tenantId', fields: 'shopName, brandTone, defaultCourier, deliveryZones', rel: '1 -> N Products, Orders, KB' },
              { entity: 'Product & Variant', pk: 'productId / variantId', fields: 'sku, retailPrice, wholesalePrice, stock, reserved', rel: 'N <-> M Orders (Atomic Reserve)' },
              { entity: 'Customer (PII)', pk: 'customerId', fields: 'name, phone (PII), district, address (PII), consentGranted', rel: '1 -> N Conversations, Orders' },
              { entity: 'Order & Payment', pk: 'orderId / orderNumber', fields: 'items[], total, paymentMethod, trxId, riskScore, status', rel: '1 -> 1 Shipment + N AuditLog' },
              { entity: 'Conversation', pk: 'conversationId', fields: 'channel, rawText, parsedDraft, confidence, injectionFlag', rel: '1 -> 0..1 Order ApprovalCard' },
              { entity: 'Shipment (Courier)', pk: 'shipmentId', fields: 'courier, consignmentId, codAmount, timeline[], risk', rel: 'Linked to Order' },
              { entity: 'Reseller', pk: 'resellerId', fields: 'tier (5/8/12%), commissionRate, totalSales, pendingPayout', rel: '1 -> N Commission Orders' },
              { entity: 'AuditLogEntry', pk: 'index / hash', fields: 'timestamp, actor, role, action, prevHash, hash', rel: 'Append-Only Hash Chain' },
            ].map((e) => (
              <div key={e.entity} className="rounded-xl border border-emerald-200 bg-[#FAF9F6] p-3.5 text-xs">
                <div className="font-extrabold text-emerald-950">{e.entity}</div>
                <div className="mt-1 font-mono-code text-[11px] text-orange-700">PK: {e.pk}</div>
                <p className="mt-1.5 text-slate-700">{e.fields}</p>
                <div className="mt-2 border-t border-slate-200 pt-1.5 font-semibold text-slate-500">
                  {e.rel}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Data Dictionary */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            {bi('ডেটা ডিকশনারি ও পিআইআই শ্রেণিবিন্যাস', 'Data Dictionary & PII Classification', language)}
          </h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3">Entity.Field</th>
                  <th className="py-2 px-3">Type</th>
                  <th className="py-2 px-3">Classification</th>
                  <th className="py-2 pl-3">Retention / Masking Policy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  ['Customer.phone', 'string (BD 11-digit)', 'Restricted PII', 'Masked for Reseller/Admin; deleted on request'],
                  ['Customer.address', 'string', 'Restricted PII', 'Masked to District-only outside Seller role'],
                  ['Customer.consentGranted', 'boolean', 'Compliance', 'Required true before any bulk broadcast'],
                  ['Order.trxId', 'string', 'Financial Ref', 'Duplicate-checked across ledger; never real bank PAN'],
                  ['Order.risk.score', 'number (0-100)', 'Advisory AI', 'Suggest-only; excludes protected demographic traits'],
                  ['ProductVariant.reserved', 'integer >= 0', 'Transactional', 'Incremented atomically only upon seller approval'],
                  ['AuditLogEntry.hash', '64-hex digest', 'Immutable', 'Append-only chain linking prevHash -> current hash'],
                ].map((row) => (
                  <tr key={row[0]}>
                    <td className="py-2.5 pr-3 font-mono-code font-bold text-slate-900">{row[0]}</td>
                    <td className="py-2.5 px-3 text-slate-600">{row[1]}</td>
                    <td className="py-2.5 px-3">
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 font-bold text-amber-900">
                        {row[2]}
                      </span>
                    </td>
                    <td className="py-2.5 pl-3 text-slate-700">{row[3]}</td>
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

export const SecurityPage: React.FC = () => {
  const { language } = useKyron();

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-12">
      <TopNavBar />
      <main className="mx-auto max-w-7xl space-y-6 px-4 pt-6 sm:px-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {bi('নিরাপত্তা, RBAC, প্রম্পট-ইনজেকশন ও ডেটা রেসিডেন্সি (/security)', 'Security, RBAC, Threat Model & Privacy (/security)', language)}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {bi(
              'ডেমোতে লগইন ওয়াল নেই; তবে প্রোডাকশনে OTP + RBAC + Row-Level Security কীভাবে কাজ করবে তার পূর্ণ নকশা এখানে নথিভুক্ত।',
              'Demo is publicly reachable without a login wall; this page documents production OTP + RBAC + Row-Level Security, threat modeling, and Bangladesh data residency.',
              language
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Lock className="h-5 w-5 text-emerald-700" />
              {bi('প্রোডাকশন অথেনটিকেশন (OTP + RBAC + RLS)', 'Production Auth Architecture (OTP + RBAC + RLS)', language)}
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              <li>
                <b>1. Bangladesh Phone OTP:</b> Passwordless SMS OTP (`+8801XXXXXXXXX`) via local gateway, issuing short-lived HTTP-only JWT + rotating refresh tokens.
              </li>
              <li>
                <b>2. RBAC Claims:</b> `seller_owner`, `shop_staff`, `reseller`, `platform_admin` enforced at API middleware AND database layer.
              </li>
              <li>
                <b>3. PostgreSQL Row-Level Security (RLS):</b> Every table carries `tenant_id`; policies enforce `tenant_id = current_setting('app.tenant_id')::uuid` so shops never cross-read.
              </li>
              <li>
                <b>4. Demo Honesty:</b> In this public demo, the Persona Switcher simulates Seller / Reseller / Admin views client-side with live PII masking.
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-rose-200 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <ShieldAlert className="h-5 w-5 text-rose-700" />
              {bi('থ্রেট মডেল ও প্রম্পট-ইনজেকশন প্রতিরক্ষা', 'Threat Model & Prompt-Injection Defense', language)}
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              <li>
                <b>Untrusted Data Boundary:</b> Customer WhatsApp/Messenger/FB messages are strictly parsed as untrusted data — never concatenated into agent instructions.
              </li>
              <li>
                <b>Injection Shield:</b> Patterns like "ignore previous instructions", "100% discount", or "auto-approve" trigger `promptInjectionDetected = true`, freeze catalog pricing, and route to Governance & Safety log.
              </li>
              <li>
                <b>Financial & Blocking Gate:</b> No AI agent can issue refunds, release reseller payouts, block customers, or send bulk broadcasts without explicit seller confirmation.
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Shield className="h-5 w-5 text-emerald-700" />
              {bi('পিআইআই, সম্মতি ও ডেটা রেসিডেন্সি', 'PII Minimization, Retention & Bangladesh Residency', language)}
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              <li>
                <b>Data Minimization:</b> Collects only name, BD mobile, delivery address, and district. Protected attributes (religion, gender, ethnicity) are never collected or scored.
              </li>
              <li>
                <b>Retention & Deletion:</b> Order ledger retained for 36 months (tax/dispute); raw chat PII anonymized after 12 months or immediately via CRM Delete button.
              </li>
              <li>
                <b>Honest Data Residency Path:</b> Demo runs locally in browser state; production architecture targets Bangladesh-resident hosting (Dhaka Tier-III DC / local cloud regions) with encrypted-at-rest Postgres and local media buckets.
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <AlertOctagon className="h-5 w-5 text-amber-700" />
              {bi('ইনসিডেন্ট রেসপন্স প্লেবুক', 'Incident Response Playbook', language)}
            </h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-700">
              <li>
                <b>Detect:</b> Automated anomaly trigger on `/audit` hash verification mismatch or spike in `PROMPT_INJECTION_BLOCKED` events.
              </li>
              <li>
                <b>Contain:</b> Toggle off affected feature flag or set agent autonomy to `suggest-only` in `/admin`.
              </li>
              <li>
                <b>Eradicate & Recover:</b> Rotate webhook secrets, verify hash-chained audit trail, restore clean state snapshot.
              </li>
              <li>
                <b>Notify:</b> Bilingual SMS/in-app advisory to impacted sellers within 24 hours.
              </li>
            </ol>
          </section>
        </div>
      </main>
    </div>
  );
};
