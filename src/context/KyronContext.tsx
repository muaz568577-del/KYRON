import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AgentProfile,
  ApprovalItem,
  AuditEntry,
  Channel,
  ConversationMessage,
  CourierName,
  Customer,
  KnowledgeDoc,
  Language,
  LiveSession,
  MemoryItem,
  Order,
  ParsedOrderDraft,
  Persona,
  Product,
  Reseller,
  SocialPost,
  WorkflowRule,
} from '../types/kyron';
import {
  buildInitialAuditLog,
  SEED_AGENTS,
  SEED_APPROVALS,
  SEED_CONVERSATIONS,
  SEED_CUSTOMERS,
  SEED_KB,
  SEED_LIVE_SESSIONS,
  SEED_MEMORY,
  SEED_ORDERS,
  SEED_POSTS,
  SEED_PRODUCTS,
  SEED_RESELLERS,
  SEED_WORKFLOWS,
} from '../data/seedData';
import {
  calculateOrderRisk,
  computeSimpleHash,
  getDeliveryCharge,
  parseBanglishOrder,
} from '../utils/aiParser';

interface KyronContextValue {
  lang: Language;
  setLang: (l: Language) => void;
  toggleLang: () => void;
  t: (bn: string, en: string) => string;
  persona: Persona;
  setPersona: (p: Persona) => void;
  dataSaver: boolean;
  setDataSaver: (v: boolean) => void;

  products: Product[];
  customers: Customer[];
  orders: Order[];
  conversations: ConversationMessage[];
  resellers: Reseller[];
  liveSessions: LiveSession[];
  posts: SocialPost[];
  approvals: ApprovalItem[];
  agents: AgentProfile[];
  memory: MemoryItem[];
  kbDocs: KnowledgeDoc[];
  workflows: WorkflowRule[];
  auditLog: AuditEntry[];

  // Actions
  addIncomingMessage: (text: string, channel: Channel, customerName: string, phone: string) => ConversationMessage;
  approveMessageOrder: (msgId: string, override?: Partial<ParsedOrderDraft>) => Order | null;
  rejectMessageOrder: (msgId: string) => void;
  approveOrder: (orderId: string) => void;
  matchPaymentTrx: (orderId: string, trxId: string, method: Order['paymentMethod']) => { ok: boolean; message: string };
  dispatchOrder: (orderId: string, courier: CourierName) => void;
  deliverOrder: (orderId: string) => void;
  handleApprovalItem: (id: string, decision: 'approved' | 'rejected') => void;
  adjustStock: (productId: string, variantId: string, delta: number, reason: string) => void;
  reserveLiveComment: (sessionId: string, commentId: string) => void;
  generatePostDraft: (productId: string, tone: SocialPost['tone']) => void;
  approvePublishPost: (postId: string) => void;
  updateAgentAutonomy: (agentId: string, autonomy: AgentProfile['autonomy']) => void;
  toggleAgentEnabled: (agentId: string) => void;
  addMemory: (scope: MemoryItem['scope'], key: string, value: string) => void;
  deleteMemory: (id: string) => void;
  saveKbDoc: (doc: KnowledgeDoc) => void;
  toggleWorkflow: (id: string) => void;
  payoutReseller: (resellerId: string) => void;
  verifyAuditIntegrity: () => { valid: boolean; brokenIndex: number | null };
  maskPII: (value: string) => string;
}

const KyronContext = createContext<KyronContextValue | null>(null);

export const KyronProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem('kyron_lang');
    return saved === 'en' ? 'en' : 'bn';
  });
  const [persona, setPersonaState] = useState<Persona>(() => {
    const saved = localStorage.getItem('kyron_persona');
    return saved === 'admin' || saved === 'reseller' ? saved : 'seller';
  });
  const [dataSaver, setDataSaverState] = useState<boolean>(() => {
    return localStorage.getItem('kyron_datasaver') === '1';
  });

  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [customers, setCustomers] = useState<Customer[]>(SEED_CUSTOMERS);
  const [orders, setOrders] = useState<Order[]>(SEED_ORDERS);
  const [conversations, setConversations] = useState<ConversationMessage[]>(SEED_CONVERSATIONS);
  const [resellers, setResellers] = useState<Reseller[]>(SEED_RESELLERS);
  const [liveSessions, setLiveSessions] = useState<LiveSession[]>(SEED_LIVE_SESSIONS);
  const [posts, setPosts] = useState<SocialPost[]>(SEED_POSTS);
  const [approvals, setApprovals] = useState<ApprovalItem[]>(SEED_APPROVALS);
  const [agents, setAgents] = useState<AgentProfile[]>(SEED_AGENTS);
  const [memory, setMemory] = useState<MemoryItem[]>(SEED_MEMORY);
  const [kbDocs, setKbDocs] = useState<KnowledgeDoc[]>(SEED_KB);
  const [workflows, setWorkflows] = useState<WorkflowRule[]>(SEED_WORKFLOWS);
  const [auditLog, setAuditLog] = useState<AuditEntry[]>(buildInitialAuditLog);

  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem('kyron_lang', lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('kyron_persona', persona);
  }, [persona]);

  useEffect(() => {
    localStorage.setItem('kyron_datasaver', dataSaver ? '1' : '0');
    document.body.classList.toggle('data-saver', dataSaver);
  }, [dataSaver]);

  const setLang = (l: Language) => setLangState(l);
  const toggleLang = () => setLangState((prev) => (prev === 'bn' ? 'en' : 'bn'));
  const t = (bn: string, en: string) => (lang === 'bn' ? bn : en);
  const setPersona = (p: Persona) => {
    setPersonaState(p);
    appendAudit('User Switcher', p, 'PERSONA_SWITCH', p.toUpperCase(), `Switched active demo persona to ${p}`);
  };
  const setDataSaver = (v: boolean) => setDataSaverState(v);

  const appendAudit = (
    actor: string,
    activePersona: Persona,
    action: string,
    target: string,
    details: string
  ) => {
    setAuditLog((prev) => {
      const last = prev[prev.length - 1];
      const idx = prev.length;
      const prevHash = last ? last.hash : '0x00000000000000';
      const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 19);
      const payload = `${idx}|${timestamp}|${actor}|${action}|${target}|${details}|${prevHash}`;
      const hash = computeSimpleHash(payload);
      return [
        ...prev,
        {
          id: `AUD-${idx + 1}`,
          index: idx,
          timestamp,
          actor,
          persona: activePersona,
          action,
          target,
          details,
          previousHash: prevHash,
          hash,
        },
      ];
    });
  };

  const reserveProductStock = (productId: string, variantId: string, qty: number, reason: string) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        return {
          ...p,
          variants: p.variants.map((v) =>
            v.id === variantId
              ? { ...v, stock: Math.max(0, v.stock - qty), reserved: v.reserved + qty }
              : v
          ),
          history: [
            {
              id: `STK-${Date.now()}`,
              timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
              delta: -qty,
              reason,
              actor: 'Inventory Guard Agent',
            },
            ...p.history,
          ],
        };
      })
    );
  };

  const addIncomingMessage = (
    text: string,
    channel: Channel,
    customerName: string,
    phone: string
  ): ConversationMessage => {
    const parsed = parseBanglishOrder(text, customerName, phone, products);
    const msg: ConversationMessage = {
      id: `MSG-${String(conversations.length + 1).padStart(3, '0')}`,
      channel,
      customerId: customers[0].id,
      customerName,
      phone,
      text,
      timestamp: new Date().toISOString().slice(11, 16),
      status: parsed.promptInjectionDetected ? 'escalated' : 'pending_approval',
      parsedDraft: parsed,
      aiReplyDraftBn: `আসসালামু আলাইকুম ${customerName}! আপনার ${parsed.productName} (${parsed.quantity}টি) অর্ডারটি ড্রাফট করা হয়েছে।`,
      aiReplyDraftEn: `Assalamu Alaikum ${customerName}! Drafted your order for ${parsed.productName} (x${parsed.quantity}).`,
    };
    setConversations((prev) => [msg, ...prev]);
    setApprovals((prev) => [
      {
        id: `APR-${Date.now()}`,
        type: 'order',
        titleBn: `নতুন মেসেজ অর্ডার: ${parsed.productName} (${parsed.quantity}টি) — ${customerName}`,
        titleEn: `New Message Order: ${parsed.productName} (x${parsed.quantity}) — ${customerName}`,
        understandingBn: parsed.reasoningBn,
        understandingEn: parsed.reasoningEn,
        confidence: parsed.confidence,
        reasoningBn: parsed.reasoningBn,
        reasoningEn: parsed.reasoningEn,
        agentName: 'Order Parser Agent',
        status: 'pending',
        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        relatedId: msg.id,
      },
      ...prev,
    ]);
    appendAudit(
      'Order Parser Agent',
      persona,
      parsed.promptInjectionDetected ? 'PROMPT_INJECTION_BLOCKED' : 'PARSE_MESSAGE',
      msg.id,
      `Confidence ${parsed.confidence}% | ${parsed.productName} x${parsed.quantity}`
    );
    return msg;
  };

  const approveMessageOrder = (msgId: string, override?: Partial<ParsedOrderDraft>): Order | null => {
    const msg = conversations.find((c) => c.id === msgId);
    if (!msg || !msg.parsedDraft) return null;
    const draft = { ...msg.parsedDraft, ...override };
    const deliveryCharge = getDeliveryCharge(draft.district);
    const totalAmount = draft.unitPrice * draft.quantity + deliveryCharge;
    const customer = customers.find((c) => c.id === msg.customerId);
    const baseOrder = {
      id: `ORD-${1001 + orders.length}`,
      customerId: msg.customerId,
      customerName: draft.customerName,
      phone: draft.phone,
      district: draft.district,
      address: draft.address,
      channel: msg.channel,
      items: [
        {
          productId: draft.productId,
          productName: draft.productName,
          variantId: draft.variantId,
          variantName: draft.variantName,
          quantity: draft.quantity,
          unitPrice: draft.unitPrice,
        },
      ],
      deliveryCharge,
      totalAmount,
      paymentMethod: draft.paymentMethod,
      paymentStatus: 'unpaid' as const,
      status: 'approved' as const,
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      sourceConversationId: msg.id,
    };
    const newOrder: Order = {
      ...baseOrder,
      risk: calculateOrderRisk(baseOrder, customer),
    };

    setOrders((prev) => [newOrder, ...prev]);
    setConversations((prev) =>
      prev.map((c) => (c.id === msgId ? { ...c, status: 'approved', replyApproved: true } : c))
    );
    reserveProductStock(draft.productId, draft.variantId, draft.quantity, `Reserved for ${newOrder.id}`);
    appendAudit(
      'Seller',
      persona,
      'APPROVE_ORDER_FROM_INBOX',
      newOrder.id,
      `Approved ${draft.productName} x${draft.quantity} (৳${totalAmount}) & reserved stock`
    );
    return newOrder;
  };

  const rejectMessageOrder = (msgId: string) => {
    setConversations((prev) => prev.map((c) => (c.id === msgId ? { ...c, status: 'rejected' } : c)));
    appendAudit('Seller', persona, 'REJECT_PARSED_DRAFT', msgId, 'Seller rejected AI order draft (override logged)');
  };

  const approveOrder = (orderId: string) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return;
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: 'approved' } : o)));
    target.items.forEach((it) =>
      reserveProductStock(it.productId, it.variantId, it.quantity, `Approved ${orderId}`)
    );
    appendAudit('Seller', persona, 'APPROVE_ORDER', orderId, `Order approved & stock reserved`);
  };

  const matchPaymentTrx = (orderId: string, trxId: string, method: Order['paymentMethod']) => {
    const clean = trxId.trim().toUpperCase();
    if (clean.length < 5) {
      return { ok: false, message: t('সঠিক TrxID লিখুন (কমপক্ষে ৫ অক্ষর)।', 'Enter a valid TrxID (min 5 chars).') };
    }
    const duplicate = orders.find((o) => o.id !== orderId && o.trxId?.toUpperCase() === clean);
    if (duplicate) {
      appendAudit('Payment Reconciliation Agent', persona, 'TRX_DUPLICATE_FLAG', orderId, `Duplicate TrxID ${clean} already on ${duplicate.id}`);
      return {
        ok: false,
        message: t(
          `সতর্কতা: ${clean} ইতিমধ্যে ${duplicate.id} অর্ডারে ব্যবহৃত হয়েছে!`,
          `Flagged: ${clean} is already used on ${duplicate.id}!`
        ),
      };
    }
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              trxId: clean,
              paymentMethod: method,
              paymentStatus: 'paid',
              status: o.status === 'approved' || o.status === 'pending_approval' ? 'paid' : o.status,
            }
          : o
      )
    );
    appendAudit('Payment Reconciliation Agent', persona, 'MATCH_PAYMENT', orderId, `Matched ${method} TrxID ${clean}`);
    return { ok: true, message: t(`পেমেন্ট নিশ্চিত হয়েছে (${clean})`, `Payment matched (${clean})`) };
  };

  const dispatchOrder = (orderId: string, courier: CourierName) => {
    const cn = `CN-${Math.floor(10000 + Math.random() * 89999)}`;
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, courier, consignmentId: cn, status: 'shipped' } : o
      )
    );
    appendAudit('Logistics & Risk Agent', persona, 'DISPATCH_COURIER', orderId, `Simulated ${courier} consignment ${cn}`);
  };

  const deliverOrder = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'delivered', paymentStatus: 'paid' } : o))
    );
    appendAudit('Logistics & Risk Agent', persona, 'MARK_DELIVERED', orderId, 'Order marked delivered & COD settled');
  };

  const handleApprovalItem = (id: string, decision: 'approved' | 'rejected') => {
    const item = approvals.find((a) => a.id === id);
    setApprovals((prev) => prev.map((a) => (a.id === id ? { ...a, status: decision } : a)));
    if (item) {
      appendAudit('Seller', persona, `APPROVAL_${decision.toUpperCase()}`, item.id, `${item.type}: ${item.titleEn}`);
    }
  };

  const adjustStock = (productId: string, variantId: string, delta: number, reason: string) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        return {
          ...p,
          variants: p.variants.map((v) =>
            v.id === variantId ? { ...v, stock: Math.max(0, v.stock + delta) } : v
          ),
          history: [
            {
              id: `STK-${Date.now()}`,
              timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
              delta,
              reason,
              actor: persona === 'admin' ? 'Admin' : 'Seller',
            },
            ...p.history,
          ],
        };
      })
    );
    appendAudit('Seller', persona, 'STOCK_ADJUST', `${productId}/${variantId}`, `Delta ${delta}: ${reason}`);
  };

  const reserveLiveComment = (sessionId: string, commentId: string) => {
    const session = liveSessions.find((s) => s.id === sessionId);
    const comment = session?.comments.find((c) => c.id === commentId);
    if (!session || !comment) return;
    const prod = products.find((p) => p.id === comment.productId) || products[0];
    const variant = prod.variants[0];
    const qty = comment.quantity || 1;
    const hasStock = variant.stock >= qty;

    setLiveSessions((prev) =>
      prev.map((s) =>
        s.id !== sessionId
          ? s
          : {
              ...s,
              comments: s.comments.map((c) =>
                c.id === commentId ? { ...c, status: hasStock ? 'reserved' : 'sold_out' } : c
              ),
            }
      )
    );
    if (hasStock) {
      reserveProductStock(prod.id, variant.id, qty, `Live ${sessionId} (${comment.author})`);
      appendAudit('Inventory Guard Agent', persona, 'LIVE_RESERVE', `${sessionId}/${commentId}`, `Reserved ${qty}x ${prod.nameEn} for ${comment.author}`);
    } else {
      appendAudit('Inventory Guard Agent', persona, 'LIVE_SOLD_OUT', `${sessionId}/${commentId}`, `Out of stock for ${prod.nameEn}`);
    }
  };

  const generatePostDraft = (productId: string, tone: SocialPost['tone']) => {
    const p = products.find((x) => x.id === productId) || products[0];
    const tonePrefixBn =
      tone === 'festive'
        ? 'উৎসবের রঙিন আয়োজন!'
        : tone === 'premium'
        ? 'প্রিমিয়াম কালেকশন —'
        : 'আপনার পছন্দের';
    const tonePrefixEn =
      tone === 'festive'
        ? 'Festive Special!'
        : tone === 'premium'
        ? 'Premium Collection —'
        : 'Customer Favorite:';

    const newPost: SocialPost = {
      id: `POST-${Date.now()}`,
      productId: p.id,
      tone,
      captionBn: `${tonePrefixBn} ${p.nameBn} এখন স্টকে আছে। মূল্য: ৳${p.price.toLocaleString()}। অর্ডার করতে ইনবক্স করুন!`,
      captionEn: `${tonePrefixEn} ${p.nameEn} is now in stock for ৳${p.price.toLocaleString()}. Inbox us to order!`,
      hashtags: ['#KYRONSeller', `#${p.category.replace(/\s+/g, '')}`, '#BangladeshOnlineShop'],
      scheduledFor: '2026-12-03 19:00',
      status: 'ai_draft',
      likesSimulated: 0,
      commentsSimulated: 0,
    };
    setPosts((prev) => [newPost, ...prev]);
    appendAudit('Content Studio Agent', persona, 'GENERATE_POST_DRAFT', newPost.id, `AI draft created (${tone}) for ${p.nameEn}`);
  };

  const approvePublishPost = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, status: 'published_simulated' } : p))
    );
    appendAudit('Seller', persona, 'PUBLISH_POST_SIMULATED', postId, 'Approved AI draft & simulated Facebook publish');
  };

  const updateAgentAutonomy = (agentId: string, autonomy: AgentProfile['autonomy']) => {
    setAgents((prev) => prev.map((a) => (a.id === agentId ? { ...a, autonomy } : a)));
    appendAudit('Admin', persona, 'AGENT_AUTONOMY_CHANGE', agentId, `Autonomy set to ${autonomy}`);
  };

  const toggleAgentEnabled = (agentId: string) => {
    setAgents((prev) => prev.map((a) => (a.id === agentId ? { ...a, enabled: !a.enabled } : a)));
  };

  const addMemory = (scope: MemoryItem['scope'], key: string, value: string) => {
    setMemory((prev) => [
      { id: `MEM-${Date.now()}`, scope, key, value, updatedAt: new Date().toISOString().slice(0, 16).replace('T', ' ') },
      ...prev,
    ]);
    appendAudit('Seller', persona, 'MEMORY_ADD', key, `Added ${scope} memory`);
  };

  const deleteMemory = (id: string) => {
    setMemory((prev) => prev.filter((m) => m.id !== id));
    appendAudit('Seller', persona, 'MEMORY_DELETE', id, 'Seller deleted memory entry');
  };

  const saveKbDoc = (doc: KnowledgeDoc) => {
    setKbDocs((prev) => {
      const exists = prev.some((d) => d.id === doc.id);
      return exists ? prev.map((d) => (d.id === doc.id ? doc : d)) : [doc, ...prev];
    });
    appendAudit('Seller', persona, 'KB_UPDATE', doc.id, `Updated Knowledge Base: ${doc.titleEn}`);
  };

  const toggleWorkflow = (id: string) => {
    setWorkflows((prev) => prev.map((w) => (w.id === id ? { ...w, enabled: !w.enabled } : w)));
    appendAudit('Seller', persona, 'WORKFLOW_TOGGLE', id, 'Toggled automation workflow');
  };

  const payoutReseller = (resellerId: string) => {
    const r = resellers.find((x) => x.id === resellerId);
    if (!r || r.pendingPayout <= 0) return;
    setResellers((prev) =>
      prev.map((x) => (x.id === resellerId ? { ...x, pendingPayout: 0 } : x))
    );
    appendAudit('Reseller Agent', persona, 'RESELLER_PAYOUT_SIMULATED', resellerId, `Simulated payout ৳${r.pendingPayout} to ${r.name}`);
  };

  const verifyAuditIntegrity = () => {
    let expectedPrev = '0x00000000000000';
    for (let i = 0; i < auditLog.length; i++) {
      const e = auditLog[i];
      if (e.previousHash !== expectedPrev) return { valid: false, brokenIndex: i };
      const payload = `${e.index}|${e.timestamp}|${e.actor}|${e.action}|${e.target}|${e.details}|${e.previousHash}`;
      if (computeSimpleHash(payload) !== e.hash) return { valid: false, brokenIndex: i };
      expectedPrev = e.hash;
    }
    return { valid: true, brokenIndex: null };
  };

  const maskPII = (value: string) => {
    if (persona === 'seller') return value;
    if (/^\d{11}$/.test(value)) return `${value.slice(0, 3)}****${value.slice(-3)}`;
    if (value.length > 10) return `${value.slice(0, 6)}*** (masked for ${persona})`;
    return value;
  };

  return (
    <KyronContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        t,
        persona,
        setPersona,
        dataSaver,
        setDataSaver,
        products,
        customers,
        orders,
        conversations,
        resellers,
        liveSessions,
        posts,
        approvals,
        agents,
        memory,
        kbDocs,
        workflows,
        auditLog,
        addIncomingMessage,
        approveMessageOrder,
        rejectMessageOrder,
        approveOrder,
        matchPaymentTrx,
        dispatchOrder,
        deliverOrder,
        handleApprovalItem,
        adjustStock,
        reserveLiveComment,
        generatePostDraft,
        approvePublishPost,
        updateAgentAutonomy,
        toggleAgentEnabled,
        addMemory,
        deleteMemory,
        saveKbDoc,
        toggleWorkflow,
        payoutReseller,
        verifyAuditIntegrity,
        maskPII,
      }}
    >
      {children}
    </KyronContext.Provider>
  );
};

export const useKyron = (): KyronContextValue => {
  const ctx = useContext(KyronContext);
  if (!ctx) throw new Error('useKyron must be used inside KyronProvider');
  return ctx;
};
