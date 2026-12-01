import { Language, PersonaRole } from '../types/kyron';

export function bi(bn: string, en: string, lang: Language): string {
  return lang === 'bn' ? bn : en;
}

export function formatBDT(amount: number, lang: Language = 'bn'): string {
  const formatted = Math.round(amount).toLocaleString('en-IN');
  return lang === 'bn' ? `৳${toBanglaDigits(formatted)}` : `৳${formatted}`;
}

export function toBanglaDigits(input: string | number): string {
  const map: Record<string, string> = {
    '0': '০',
    '1': '১',
    '2': '২',
    '3': '৩',
    '4': '৪',
    '5': '৫',
    '6': '৬',
    '7': '৭',
    '8': '৮',
    '9': '৯',
  };
  return String(input).replace(/[0-9]/g, (d) => map[d] ?? d);
}

export function maskPhone(phone: string, role: PersonaRole): string {
  if (role === 'seller') return phone;
  if (phone.length < 7) return '***';
  return `${phone.slice(0, 3)}****${phone.slice(-3)}`;
}

export function maskAddress(address: string, district: string, role: PersonaRole): string {
  if (role === 'seller') return address;
  return `${district} (PII masked for ${role})`;
}

export const NAV_LABELS = {
  home: { bn: 'হোম', en: 'Home' },
  workspace: { bn: 'সেলার ওয়ার্কস্পেস', en: 'Seller Workspace' },
  admin: { bn: 'অ্যাডমিন ও রেডিনেস', en: 'Admin & Readiness' },
  data: { bn: 'ডেটা ও ইআরডি', en: 'Data & ERD' },
  security: { bn: 'নিরাপত্তা', en: 'Security' },
  architecture: { bn: 'আর্কিটেকচার', en: 'Architecture' },
  audit: { bn: 'অডিট লগ', en: 'Audit Log' },
  presentation: { bn: 'প্রেজেন্টেশন', en: 'Presentation' },
  pitchdeck: { bn: 'পিচ ডেক', en: 'Pitch Deck' },
  docs: { bn: 'ডকুমেন্টেশন', en: 'Docs' },
  prompt: { bn: 'পিআরডি / প্রম্পট', en: 'PRD / Prompt' },
  demoUser: { bn: 'সেলার ডেমো', en: 'Seller Demo' },
  demoAdmin: { bn: 'অ্যাডমিন ডেমো', en: 'Admin Demo' },
};

export const WORKSPACE_TABS = [
  { id: 'dashboard', bn: 'ড্যাশবোর্ড', en: 'Dashboard' },
  { id: 'inbox', bn: 'অর্ডার ইনবক্স', en: 'Order Inbox' },
  { id: 'approvals', bn: 'অনুমোদন কেন্দ্র', en: 'Approval Center' },
  { id: 'inventory', bn: 'ইনভেন্টরি', en: 'Inventory' },
  { id: 'payments', bn: 'পেমেন্ট', en: 'Payments' },
  { id: 'shipping', bn: 'শিপিং ও ঝুঁকি', en: 'Shipping & Risk' },
  { id: 'post-studio', bn: 'এআই পোস্ট স্টুডিও', en: 'AI Post Studio' },
  { id: 'live-selling', bn: 'লাইভ সেলিং', en: 'Live Selling' },
  { id: 'messaging', bn: 'গ্রাহক বার্তা', en: 'Messaging' },
  { id: 'crm', bn: 'গ্রাহক সিআরএম', en: 'Customer CRM' },
  { id: 'resellers', bn: 'রিসেলার', en: 'Resellers' },
  { id: 'reports', bn: 'রিপোর্ট', en: 'Reports' },
  { id: 'growth', bn: 'গ্রোথ কোচ', en: 'Growth Coach' },
  { id: 'agents', bn: 'এআই এজেন্ট ও টেস্ট', en: 'Agents & Eval' },
  { id: 'memory', bn: 'মেমোরি', en: 'Memory' },
  { id: 'kb', bn: 'নলেজ বেস', en: 'Knowledge Base' },
  { id: 'workflows', bn: 'ওয়ার্কফ্লো', en: 'Workflows' },
] as const;

export type WorkspaceTabId = (typeof WORKSPACE_TABS)[number]['id'];

export const PERSONA_LABELS: Record<PersonaRole, { bn: string; en: string; descBn: string; descEn: string }> = {
  seller: {
    bn: 'সেলার (মালিক)',
    en: 'Seller (Owner)',
    descBn: 'পূর্ণ অ্যাক্সেস — অর্ডার, স্টক, পেমেন্ট ও অনুমোদন',
    descEn: 'Full shop access — orders, stock, payments & approvals',
  },
  reseller: {
    bn: 'রিসেলার (পার্টনার)',
    en: 'Reseller (Partner)',
    descBn: 'হোলসেল ক্যাটালগ, কমিশন লেজার ও মাস্কড পিআইআই',
    descEn: 'Wholesale catalog, commission ledger & masked PII',
  },
  admin: {
    bn: 'প্ল্যাটফর্ম অ্যাডমিন',
    en: 'Platform Admin',
    descBn: 'গভর্ন্যান্স, রিস্ক নীতি ও মাস্কড গ্রাহক তথ্য',
    descEn: 'Governance, policy flags & masked customer PII',
  },
};

export const SIMULATED_BADGE = {
  bn: 'সিমুলেটেড অ্যাডাপ্টার',
  en: 'SIMULATED ADAPTER',
};

export const AI_DRAFT_BADGE = {
  bn: 'এআই খসড়া — অনুমোদন বাকি',
  en: 'AI Draft — Needs Approval',
};
