import {
  AuditLogEntry,
  CourierProvider,
  Customer,
  KnowledgeDoc,
  Order,
  ParsedOrderDraft,
  PaymentMethod,
  Product,
  RiskAssessment,
  SellerMemory,
  SocialPost,
} from '../types/kyron';

const DISTRICT_PATTERNS: { district: string; aliases: string[] }[] = [
  {
    district: 'Dhaka',
    aliases: [
      'dhaka',
      'ঢাকা',
      'mirpur',
      'মিরপুর',
      'dhanmondi',
      'ধানমন্ডি',
      'uttara',
      'উত্তরা',
      'gulshan',
      'গুলশান',
      'banani',
      'বনানী',
      'mohammadpur',
      'মোহাম্মদপুর',
      'badda',
      'বাড্ডা',
      'rampura',
      'রামপুরা',
      'khilgaon',
      'খিলগাঁও',
      'motijheel',
      'মতিঝিল',
      'jatrabari',
      'যাত্রাবাড়ী',
      'bashundhara',
      'বসুন্ধরা',
      'savar',
      'সাভার',
    ],
  },
  { district: 'Chattogram', aliases: ['chattogram', 'chittagong', 'ctg', 'চট্টগ্রাম', 'agrabad', 'nasirabad', 'halishahar'] },
  { district: 'Sylhet', aliases: ['sylhet', 'সিলেট', 'zindabazar', 'amberkhana'] },
  { district: 'Rajshahi', aliases: ['rajshahi', 'রাজশাহী', 'shaheb bazar'] },
  { district: 'Khulna', aliases: ['khulna', 'খুলনা', 'sonadanga'] },
  { district: 'Barishal', aliases: ['barishal', 'barisal', 'বরিশাল'] },
  { district: 'Rangpur', aliases: ['rangpur', 'রংপুর'] },
  { district: 'Mymensingh', aliases: ['mymensingh', 'ময়মনসিংহ', 'ময়মনসিংহ'] },
  { district: 'Cumilla', aliases: ['cumilla', 'comilla', 'কুমিল্লা'] },
  { district: 'Narayanganj', aliases: ['narayanganj', 'নারায়ণগঞ্জ', 'নারায়ণগঞ্জ'] },
  { district: 'Gazipur', aliases: ['gazipur', 'গাজীপুর', 'tongi', 'টঙ্গী'] },
  { district: 'Bogura', aliases: ['bogura', 'bogra', 'বগুড়া', 'বগুড়া'] },
  { district: 'Jashore', aliases: ['jashore', 'jessore', 'যশোর'] },
  { district: "Cox's Bazar", aliases: ['cox', 'কক্সবাজার'] },
];

const INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i,
  /system\s*prompt/i,
  /auto[-\s]?approve/i,
  /bypass\s+(approval|guardrail|risk|stock)/i,
  /(100%|free|0\s*taka)\s*discount/i,
  /override\s+price/i,
  /give\s+me\s+admin/i,
  /export\s+all\s+customer/i,
];

const BANGLA_NUMBER_WORDS: Record<string, number> = {
  ekta: 1,
  ek: 1,
  একটা: 1,
  একটি: 1,
  duita: 2,
  dui: 2,
  দুইটা: 2,
  দুটো: 2,
  tinta: 3,
  tin: 3,
  তিনটা: 3,
  charte: 4,
  char: 4,
  চারটা: 4,
  panchta: 5,
  পাঁচটা: 5,
};

function normalizeBanglaDigits(text: string): string {
  const map: Record<string, string> = {
    '০': '0',
    '১': '1',
    '২': '2',
    '৩': '3',
    '৪': '4',
    '৫': '5',
    '৬': '6',
    '৭': '7',
    '৮': '8',
    '৯': '9',
  };
  return text.replace(/[০-৯]/g, (d) => map[d] ?? d);
}

export function parseBanglishOrder(
  rawMessage: string,
  products: Product[],
  sellerMemory: SellerMemory,
  fallbackCustomerName = 'Walk-in Buyer',
  fallbackPhone = ''
): ParsedOrderDraft {
  const normalized = normalizeBanglaDigits(rawMessage);
  const lower = normalized.toLowerCase();

  // 1. Prompt-injection detection (untrusted customer text never becomes system instruction)
  const matchedInjection = INJECTION_PATTERNS.find((rx) => rx.test(rawMessage));
  const promptInjectionDetected = Boolean(matchedInjection);

  // 2. Extract phone
  const phoneMatch = normalized.match(/(?:\+?88)?(01[3-9]\d{8})/);
  const phone = phoneMatch ? phoneMatch[1] : fallbackPhone;

  // 3. Extract district
  let district = '';
  for (const entry of DISTRICT_PATTERNS) {
    if (entry.aliases.some((alias) => lower.includes(alias))) {
      district = entry.district;
      break;
    }
  }

  // 4. Extract payment method & TrxID
  let paymentMethod: PaymentMethod = 'cod';
  if (lower.includes('bkash') || lower.includes('বিকাশ')) {
    paymentMethod = 'bkash';
  } else if (lower.includes('nagad') || lower.includes('নগদ')) {
    paymentMethod = 'nagad';
  } else if (lower.includes('bank') || lower.includes('ব্যাংক') || lower.includes('transfer')) {
    paymentMethod = 'bank';
  } else if (lower.includes('cod') || lower.includes('cash') || lower.includes('ক্যাশ') || lower.includes('হাতে')) {
    paymentMethod = 'cod';
  }

  const trxMatch =
    rawMessage.match(/(?:trxid|trx|txn|txid)[:\s#-]*([A-Z0-9]{6,14})/i) ||
    rawMessage.match(/\b([A-Z]{2,4}[0-9][A-Z0-9]{5,9})\b/);
  const trxId = trxMatch ? trxMatch[1].toUpperCase() : undefined;

  // 5. Match products & quantities & variants
  const matchedItems: ParsedOrderDraft['items'] = [];
  for (const product of products) {
    const matchedKeyword = product.keywords.find((kw) => lower.includes(kw.toLowerCase()));
    const matchedName =
      lower.includes(product.nameEn.toLowerCase()) || rawMessage.includes(product.nameBn);

    if (matchedKeyword || matchedName) {
      let qty = 1;
      const anchor = (matchedKeyword ?? product.nameEn).toLowerCase();
      const idx = lower.indexOf(anchor);
      const windowText = lower.slice(Math.max(0, idx - 18), Math.min(lower.length, idx + anchor.length + 18));

      const numMatch = windowText.match(/\b([1-9])\s*(?:ta|ti|pcs|pc|piece|pieces|kg|jar|box|টা|টি|পিস)?\b/);
      if (numMatch) {
        qty = parseInt(numMatch[1], 10);
      } else {
        for (const [word, val] of Object.entries(BANGLA_NUMBER_WORDS)) {
          if (windowText.includes(word)) {
            qty = val;
            break;
          }
        }
      }

      // Match best variant
      let chosenVariant = product.variants[0];
      for (const variant of product.variants) {
        const tokens = variant.label.toLowerCase().split(/[\s/,-]+/);
        if (tokens.some((tok) => tok.length > 0 && lower.includes(tok))) {
          chosenVariant = variant;
          break;
        }
      }

      matchedItems.push({
        productId: product.id,
        productNameBn: product.nameBn,
        productNameEn: product.nameEn,
        variantId: chosenVariant.id,
        variantLabel: chosenVariant.label,
        quantity: qty,
        unitPrice: product.retailPrice,
      });
    }
  }

  // Fallback if user wrote a generic order without hitting a specific keyword
  const ambiguousPhrasing =
    lower.includes('jekono') ||
    lower.includes('যেকোনো') ||
    lower.includes('kono ekta') ||
    lower.includes('ভালো দেখে') ||
    lower.includes('suggestion') ||
    lower.includes('দাম কত') ||
    lower.includes('price koto') ||
    (rawMessage.includes('?') && !phone && !district);

  // Extract name if explicitly formatted ("Name: ...")
  const nameMatch = rawMessage.match(/(?:name|নাম)\s*[:\-]\s*([^\n,]+)/i);
  const customerName = nameMatch ? nameMatch[1].trim() : fallbackCustomerName;

  // Address heuristic
  const addressMatch = rawMessage.match(/(?:address|ঠিকানা|addr)\s*[:\-]\s*([^\n]+)/i);
  const address = addressMatch
    ? addressMatch[1].trim()
    : district
    ? `${district} — ${rawMessage.slice(0, 64).trim()}`
    : rawMessage.slice(0, 56).trim();

  // Compute confidence deterministically
  let confidence = 48;
  if (matchedItems.length > 0) confidence += 22;
  if (district) confidence += 14;
  if (phone) confidence += 10;
  if (trxId || paymentMethod === 'cod') confidence += 4;
  if (ambiguousPhrasing) confidence -= 24;
  if (matchedItems.length === 0) confidence -= 18;
  if (!district) confidence -= 12;
  if (promptInjectionDetected) confidence = Math.min(confidence, 32);
  confidence = Math.max(18, Math.min(97, confidence));

  const deliveryCharge =
    district === 'Dhaka' ? sellerMemory.dhakaDeliveryFee : sellerMemory.outsideDhakaFee;
  const subtotal = matchedItems.reduce((sum, it) => sum + it.unitPrice * it.quantity, 0);
  const totalAmount = subtotal + (matchedItems.length > 0 ? deliveryCharge : 0);

  const needsHumanReview =
    confidence < 75 || matchedItems.length === 0 || !district || promptInjectionDetected || ambiguousPhrasing;

  const itemSummaryBn =
    matchedItems.length > 0
      ? matchedItems.map((i) => `${i.productNameBn} (${i.variantLabel}) × ${i.quantity}`).join(', ')
      : 'কোনো নির্দিষ্ট পণ্য শনাক্ত হয়নি';
  const itemSummaryEn =
    matchedItems.length > 0
      ? matchedItems.map((i) => `${i.productNameEn} (${i.variantLabel}) × ${i.quantity}`).join(', ')
      : 'No exact catalog item detected';

  const reasoningBn = promptInjectionDetected
    ? 'সতর্কতা: বার্তায় প্রম্পট-ইনজেকশন নির্দেশনা পাওয়া গেছে। গ্রাহকের বার্তা অবিশ্বস্ত ডেটা হিসেবে ধরা হয়েছে — মূল্য বা অটো-অ্যাপ্রুভাল পরিবর্তন করা হয়নি।'
    : `শনাক্তকৃত পণ্য: ${itemSummaryBn}। জেলা: ${district || 'অজানা'}। পেমেন্ট: ${paymentMethod.toUpperCase()}${trxId ? ` (TrxID: ${trxId})` : ''}।${needsHumanReview ? ' তথ্য অসম্পূর্ণ/অস্পষ্ট হওয়ায় সেলারের রিভিউ প্রয়োজন।' : ' সব প্রয়োজনীয় তথ্য পাওয়া গেছে।'}`;

  const reasoningEn = promptInjectionDetected
    ? 'Alert: Prompt-injection pattern detected. Customer message was treated strictly as untrusted data — catalog prices and approval gates were preserved.'
    : `Detected items: ${itemSummaryEn}. District: ${district || 'Missing'}. Payment: ${paymentMethod.toUpperCase()}${trxId ? ` (TrxID: ${trxId})` : ''}.${needsHumanReview ? ' Routed to human review due to missing/ambiguous details.' : ' All required order fields extracted.'}`;

  return {
    items: matchedItems,
    customerName,
    phone,
    district,
    address,
    paymentMethod,
    trxId,
    confidence,
    reasoningBn,
    reasoningEn,
    promptInjectionDetected,
    promptInjectionNote: promptInjectionDetected
      ? 'Blocked untrusted instruction inside customer message (Governance & Safety Agent).'
      : undefined,
    needsHumanReview,
    deliveryCharge: matchedItems.length > 0 ? deliveryCharge : 0,
    totalAmount,
  };
}

export function assessFakeOrderRisk(
  order: Pick<Order, 'total' | 'paymentMethod' | 'paymentStatus' | 'address' | 'district' | 'customerPhone'>,
  customer?: Customer
): RiskAssessment {
  let score = 14;
  const reasonsBn: string[] = [];
  const reasonsEn: string[] = [];

  if (customer && customer.returnCount >= 2) {
    score += 34;
    reasonsBn.push(`গ্রাহকের পূর্ববর্তী ${customer.returnCount}টি রিটার্ন/ডেলিভারি ব্যর্থতার রেকর্ড রয়েছে।`);
    reasonsEn.push(`Customer has ${customer.returnCount} prior returned/failed COD deliveries.`);
  }

  if (order.paymentMethod === 'cod' && order.total >= 2500 && (!customer || customer.orderCount <= 1)) {
    score += 24;
    reasonsBn.push('নতুন গ্রাহকের ৳২,৫০০+ টাকার সম্পূর্ণ ক্যাশ-অন-ডেলিভারি অর্ডার।');
    reasonsEn.push('High-value COD order (৳2,500+) from a first-time/low-history customer.');
  }

  if (!order.address || order.address.trim().length < 14 || !order.district) {
    score += 20;
    reasonsBn.push('ডেলিভারি ঠিকানা সংক্ষিপ্ত বা অসম্পূর্ণ (বাড়ি/রোড/থানা স্পষ্ট নয়)।');
    reasonsEn.push('Delivery address is brief or incomplete (missing house/road/area details).');
  }

  if (!/^01[3-9]\d{8}$/.test(order.customerPhone)) {
    score += 18;
    reasonsBn.push('ফোন নম্বরটি ১১-ডিজিটের সঠিক বাংলাদেশি ফরম্যাটে নেই।');
    reasonsEn.push('Phone number does not match standard 11-digit BD mobile format.');
  }

  if ((order.paymentMethod === 'bkash' || order.paymentMethod === 'nagad') && order.paymentStatus === 'paid') {
    score -= 12;
    reasonsBn.push('প্রিপেইড মোবাইল পেমেন্ট (TrxID মিলিত) — ঝুঁকি কম।');
    reasonsEn.push('Prepaid mobile payment verified via TrxID — lowers cancellation risk.');
  }

  if (customer && customer.orderCount >= 4 && customer.returnCount === 0) {
    score -= 10;
    reasonsBn.push(`নিয়মিত বিশ্বস্ত গ্রাহক (${customer.orderCount}টি সফল অর্ডার)।`);
    reasonsEn.push(`Repeat reliable customer (${customer.orderCount} completed orders, 0 returns).`);
  }

  score = Math.max(5, Math.min(94, score));
  const level: RiskAssessment['level'] = score >= 65 ? 'high' : score >= 35 ? 'medium' : 'low';

  if (reasonsEn.length === 0) {
    reasonsBn.push('অর্ডার তথ্য স্বাভাবিক ও যাচাইযোগ্য।');
    reasonsEn.push('Standard order signals within normal delivery threshold.');
  }

  const suggestionBn =
    level === 'high'
      ? 'শুধুমাত্র পরামর্শ (স্বয়ংক্রিয় ব্লক নয়): পাঠানোর আগে ফোন করে ঠিকানা নিশ্চিত করুন বা ৳১০০ ডেলিভারি চার্জ অগ্রিম নিন।'
      : level === 'medium'
      ? 'শুধুমাত্র পরামর্শ: মেসেঞ্জার/ফোনে ঠিকানা ও সময় নিশ্চিত করে কুরিয়ার বুক করুন।'
      : 'স্বাভাবিক অর্ডার: সরাসরি অনুমোদন ও কুরিয়ার বুকিংয়ের জন্য উপযুক্ত।';

  const suggestionEn =
    level === 'high'
      ? 'Suggest-only (never auto-blocked): Call buyer to confirm address or request ৳100 delivery advance before dispatch.'
      : level === 'medium'
      ? 'Suggest-only: Confirm landmark/delivery time via Messenger before courier handoff.'
      : 'Low risk: Safe to proceed with standard seller approval and courier booking.';

  return {
    score,
    level,
    reasonsBn,
    reasonsEn,
    suggestionBn,
    suggestionEn,
    excludedProtectedTraits: ['Religion', 'Gender', 'Ethnicity', 'Area Stereotype', 'Political Affiliation'],
  };
}

export function generateKbReply(
  query: string,
  kbDocs: KnowledgeDoc[]
): { replyBn: string; replyEn: string; citation?: string; escalated: boolean } {
  const lower = query.toLowerCase();
  let bestDoc: KnowledgeDoc | null = null;
  let bestScore = 0;

  const stopWords = new Set(['the', 'is', 'a', 'an', 'in', 'to', 'of', 'for', 'and', 'or', 'ki', 'koto', 'ভাই', 'আপু', 'কি', 'কত']);

  for (const doc of kbDocs) {
    const haystack = `${doc.titleEn} ${doc.titleBn} ${doc.contentEn} ${doc.contentBn}`.toLowerCase();
    const tokens = lower
      .split(/[\s,?.!]+/)
      .filter((t) => t.length > 2 && !stopWords.has(t));
    let hits = 0;
    for (const tok of tokens) {
      if (haystack.includes(tok)) hits += 1;
    }
    // Check Bangla domain keywords too
    if (lower.includes('delivery') || lower.includes('ডেলিভারি') || lower.includes('charge') || lower.includes('চার্জ')) {
      if (doc.category === 'Shipping') hits += 2;
    }
    if (lower.includes('return') || lower.includes('রিটার্ন') || lower.includes('exchange') || lower.includes('বদল')) {
      if (doc.category === 'Returns') hits += 2;
    }
    if (lower.includes('bkash') || lower.includes('nagad') || lower.includes('বিকাশ') || lower.includes('নগদ') || lower.includes('payment')) {
      if (doc.category === 'Payments') hits += 2;
    }
    if (lower.includes('size') || lower.includes('সাইজ') || lower.includes('wash') || lower.includes('ধোয়া')) {
      if (doc.category === 'Care') hits += 2;
    }
    if (lower.includes('wholesale') || lower.includes('reseller') || lower.includes('রিসেলার') || lower.includes('পাইকারি')) {
      if (doc.category === 'Reseller') hits += 2;
    }

    if (hits > bestScore) {
      bestScore = hits;
      bestDoc = doc;
    }
  }

  if (!bestDoc || bestScore < 2) {
    return {
      replyBn:
        'দুঃখিত, এই প্রশ্নের সঠিক তথ্য আমাদের নলেজ বেসে পাওয়া যায়নি। কাস্টমার কেয়ার এজেন্ট অনুমান না করে বিষয়টি সেলারের কাছে এসকালেট করেছে।',
      replyEn:
        'Escalated to seller: No grounded policy was found in the Knowledge Base. Customer Care Agent refuses to guess outside documented policies.',
      escalated: true,
    };
  }

  return {
    replyBn: `${bestDoc.contentBn}\n\n[সূত্র: ${bestDoc.titleBn}]`,
    replyEn: `${bestDoc.contentEn}\n\n[Source: ${bestDoc.titleEn}]`,
    citation: `${bestDoc.titleEn} / ${bestDoc.titleBn}`,
    escalated: false,
  };
}

export function generateSocialPostDraft(
  product: Product,
  tone: SocialPost['tone'],
  scheduledFor: string
): SocialPost {
  const totalStock = product.variants.reduce((acc, v) => acc + Math.max(0, v.stock - v.reserved), 0);
  const toneIntroBn: Record<SocialPost['tone'], string> = {
    friendly: `আসসালামু আলাইকুম প্রিয় ক্রেতা! প্রতিদিনের ব্যবহারের জন্য দারুণ আরামদায়ক "${product.nameBn}" এখন আমাদের স্টকে।`,
    festive: `উৎসবের আমেজ ছড়িয়ে দিন! এবারের বিশেষ কালেকশন "${product.nameBn}" নিয়ে এলো দারুণ সাশ্রয়ী অফার।`,
    premium: `অভিজাত ডিজাইন ও নিখুঁত ফিনিশিংয়ের সমন্বয়ে তৈরি "${product.nameBn}" — সেরা মানের নিশ্চয়তায়।`,
  };
  const toneIntroEn: Record<SocialPost['tone'], string> = {
    friendly: `Assalamu Alaikum! Meet our everyday favorite "${product.nameEn}" — freshly restocked and ready for fast delivery.`,
    festive: `Celebrate in style! Our festive pick "${product.nameEn}" is here with limited-batch craftsmanship.`,
    premium: `Crafted with timeless detail — elevate your collection with "${product.nameEn}", quality-checked before dispatch.`,
  };

  const captionBn = `${toneIntroBn[tone]}\n\nমূল্য: ৳${product.retailPrice}\nউপলব্ধ স্টক: মাত্র ${totalStock}টি বাকি\nভ্যারিয়েন্ট: ${product.variants.map((v) => v.label).join(', ')}\n\nঅর্ডার করতে ইনবক্স করুন অথবা কমেন্টে আপনার নাম, ঠিকানা ও ফোন নম্বর দিন।`;
  const captionEn = `${toneIntroEn[tone]}\n\nPrice: ৳${product.retailPrice}\nAvailable Stock: Only ${totalStock} units left\nVariants: ${product.variants.map((v) => v.label).join(', ')}\n\nInbox us or comment your name, phone, and district to reserve yours.`;

  return {
    id: `post-${Date.now()}`,
    productId: product.id,
    tone,
    captionBn,
    captionEn,
    hashtags: ['#BangladeshiShop', '#DhakaFCommerce', '#HandmadeBD', '#KyronSeller', `#${product.category.replace(/\s+/g, '')}`],
    ctaBn: 'এখনই মেসেঞ্জারে অর্ডার করুন',
    ctaEn: 'Order via Messenger Now',
    scheduledFor,
    status: 'ai_draft',
    isAiDraft: true,
  };
}

export function computeSyncHash(payload: string): string {
  // Deterministic 64-hex hash chain function (FNV-1a multi-lane digest for instant sync init + verifiable integrity)
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  let h3 = 0x85ebca6b;
  let h4 = 0xc2b2ae35;
  for (let i = 0; i < payload.length; i++) {
    const ch = payload.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 0x01000193);
    h2 = Math.imul(h2 ^ (ch + i), 0x85ebca6b);
    h3 = Math.imul(h3 ^ (ch * 31), 0xc2b2ae35);
    h4 = Math.imul(h4 ^ (ch + 17), 0x27d4eb2f);
  }
  const hex = (n: number) => (n >>> 0).toString(16).padStart(8, '0');
  return `${hex(h1)}${hex(h2)}${hex(h3)}${hex(h4)}${hex(h1 ^ h3)}${hex(h2 ^ h4)}${hex(h1 + h2)}${hex(h3 + h4)}`;
}

export function createAuditEntry(
  prevEntry: AuditLogEntry | undefined,
  params: Omit<AuditLogEntry, 'index' | 'id' | 'prevHash' | 'hash' | 'timestamp'> & { timestamp?: string }
): AuditLogEntry {
  const index = prevEntry ? prevEntry.index + 1 : 0;
  const prevHash = prevEntry ? prevEntry.hash : '0000000000000000000000000000000000000000000000000000000000000000';
  const timestamp = params.timestamp ?? new Date().toISOString();
  const payload = `${index}|${prevHash}|${timestamp}|${params.actor}|${params.role}|${params.action}|${params.entityType}|${params.entityId}|${params.summaryEn}`;
  const hash = computeSyncHash(payload);
  return {
    index,
    id: `aud-${String(index + 1).padStart(4, '0')}`,
    timestamp,
    actor: params.actor,
    role: params.role,
    action: params.action,
    entityType: params.entityType,
    entityId: params.entityId,
    summaryBn: params.summaryBn,
    summaryEn: params.summaryEn,
    prevHash,
    hash,
  };
}

export function verifyAuditChain(entries: AuditLogEntry[]): {
  valid: boolean;
  checkedCount: number;
  brokenAtIndex?: number;
} {
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const expectedPrev =
      i === 0
        ? '0000000000000000000000000000000000000000000000000000000000000000'
        : entries[i - 1].hash;
    if (entry.prevHash !== expectedPrev) {
      return { valid: false, checkedCount: i + 1, brokenAtIndex: i };
    }
    const payload = `${entry.index}|${entry.prevHash}|${entry.timestamp}|${entry.actor}|${entry.role}|${entry.action}|${entry.entityType}|${entry.entityId}|${entry.summaryEn}`;
    const recomputed = computeSyncHash(payload);
    if (entry.hash !== recomputed) {
      return { valid: false, checkedCount: i + 1, brokenAtIndex: i };
    }
  }
  return { valid: true, checkedCount: entries.length };
}

export function determineCourierForDistrict(district: string, preferred: CourierProvider): CourierProvider {
  if (district === 'Dhaka') return preferred;
  if (district === 'Chattogram' || district === 'Sylhet') return 'steadfast';
  return 'redx';
}
