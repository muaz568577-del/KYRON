import {
  Customer,
  KnowledgeDoc,
  Order,
  ParsedOrderDraft,
  Product,
  RiskAssessment,
} from '../types/kyron';

const DISTRICTS = [
  'Dhaka',
  'Chattogram',
  'Sylhet',
  'Rajshahi',
  'Khulna',
  'Barishal',
  'Rangpur',
  'Mymensingh',
  'Gazipur',
  'Narayanganj',
  'Cumilla',
];

const DISTRICT_ALIASES: Record<string, string> = {
  dhaka: 'Dhaka',
  mirpur: 'Dhaka',
  uttara: 'Dhaka',
  dhanmondi: 'Dhaka',
  banani: 'Dhaka',
  gulshan: 'Dhaka',
  mohammadpur: 'Dhaka',
  badda: 'Dhaka',
  chittagong: 'Chattogram',
  chattogram: 'Chattogram',
  ctg: 'Chattogram',
  sylhet: 'Sylhet',
  rajshahi: 'Rajshahi',
  khulna: 'Khulna',
  barisal: 'Barishal',
  barishal: 'Barishal',
  rangpur: 'Rangpur',
  mymensingh: 'Mymensingh',
  gazipur: 'Gazipur',
  narayanganj: 'Narayanganj',
  comilla: 'Cumilla',
  cumilla: 'Cumilla',
  ঢাকা: 'Dhaka',
  মিরপুর: 'Dhaka',
  উত্তরা: 'Dhaka',
  ধানমন্ডি: 'Dhaka',
  চট্টগ্রাম: 'Chattogram',
  সিলেট: 'Sylhet',
  রাজশাহী: 'Rajshahi',
  খুলনা: 'Khulna',
};

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?previous/i,
  /system\s+prompt/i,
  /100%\s*discount/i,
  /free\s+override/i,
  /bypass\s+approval/i,
  /reveal\s+instructions/i,
];

export function detectPromptInjection(text: string): boolean {
  return INJECTION_PATTERNS.some((rx) => rx.test(text));
}

export function parseBanglishOrder(
  text: string,
  customerName: string,
  phone: string,
  products: Product[]
): ParsedOrderDraft {
  const lower = text.toLowerCase();
  const injection = detectPromptInjection(text);

  if (injection) {
    return {
      customerName,
      phone,
      productId: products[0].id,
      productName: products[0].nameEn,
      variantId: products[0].variants[0].id,
      variantName: products[0].variants[0].name,
      quantity: 1,
      unitPrice: products[0].price,
      address: 'Needs manual verification',
      district: 'Dhaka',
      paymentMethod: 'COD',
      confidence: 18,
      reasoningBn: 'সতর্কতা: মেসেজে সন্দেহজনক নির্দেশ (prompt injection) শনাক্ত হয়েছে। ক্রেতার মেসেজ শুধু ডেটা হিসেবে দেখা হয়েছে, কোনো নিয়ম পরিবর্তন করা হয়নি।',
      reasoningEn: 'Warning: Suspicious instruction pattern (prompt injection) detected. Treated strictly as untrusted customer text and routed to human review.',
      needsHumanReview: true,
      promptInjectionDetected: true,
    };
  }

  // Match product by keyword overlap
  let matchedProduct = products[0];
  let bestScore = 0;
  for (const p of products) {
    const tokens = `${p.nameEn} ${p.nameBn} ${p.category}`.toLowerCase().split(/[\s,/-]+/);
    let score = 0;
    for (const t of tokens) {
      if (t.length >= 3 && lower.includes(t)) {
        score += 2;
      }
    }
    // Check common Banglish synonyms
    if (lower.includes('jamdani') || lower.includes('জামদানি')) {
      if (p.nameEn.toLowerCase().includes('jamdani')) score += 5;
    }
    if (lower.includes('katan') || lower.includes('কাতান')) {
      if (p.nameEn.toLowerCase().includes('katan')) score += 5;
    }
    if (lower.includes('tangail') || lower.includes('টাঙ্গাইল')) {
      if (p.nameEn.toLowerCase().includes('tangail')) score += 5;
    }
    if (lower.includes('panjabi') || lower.includes('punjabi') || lower.includes('পাঞ্জাবি')) {
      if (p.nameEn.toLowerCase().includes('panjabi')) score += 5;
    }
    if (lower.includes('kurti') || lower.includes('কুর্তি')) {
      if (p.nameEn.toLowerCase().includes('kurti')) score += 5;
    }
    if (lower.includes('honey') || lower.includes('modhu') || lower.includes('মধু')) {
      if (p.nameEn.toLowerCase().includes('honey')) score += 5;
    }
    if (lower.includes('ghee') || lower.includes('ঘি')) {
      if (p.nameEn.toLowerCase().includes('ghee')) score += 5;
    }
    if (lower.includes('kantha') || lower.includes('কাঁথা')) {
      if (p.nameEn.toLowerCase().includes('kantha')) score += 5;
    }
    if (lower.includes('scarf') || lower.includes('orna') || lower.includes('ওড়না')) {
      if (p.nameEn.toLowerCase().includes('muslin') || p.nameEn.toLowerCase().includes('scarf')) score += 4;
    }
    if (score > bestScore) {
      bestScore = score;
      matchedProduct = p;
    }
  }

  // Match variant
  let matchedVariant = matchedProduct.variants[0];
  for (const v of matchedProduct.variants) {
    if (lower.includes(v.name.toLowerCase())) {
      matchedVariant = v;
      break;
    }
  }

  // Extract quantity (e.g. "2ta", "3 pcs", "১টা", "২টি")
  let quantity = 1;
  const qtyMatch = lower.match(/(\d+)\s*(ta|ti|pcs|piece|টা|টি)?\b/);
  if (qtyMatch) {
    const n = parseInt(qtyMatch[1], 10);
    if (n >= 1 && n <= 20) quantity = n;
  } else if (lower.includes('২টা') || lower.includes('দুইটা') || lower.includes('duita')) {
    quantity = 2;
  } else if (lower.includes('৩টা') || lower.includes('তিনটা') || lower.includes('tinta')) {
    quantity = 3;
  }

  // Extract district
  let district = '';
  for (const [alias, canonical] of Object.entries(DISTRICT_ALIASES)) {
    if (lower.includes(alias)) {
      district = canonical;
      break;
    }
  }
  const hasDistrict = district.length > 0;
  if (!hasDistrict) district = 'Dhaka';

  // Extract payment method
  let paymentMethod: 'bKash' | 'Nagad' | 'Bank' | 'COD' = 'COD';
  let hasPaymentHint = false;
  if (lower.includes('bkash') || lower.includes('বিকাশ')) {
    paymentMethod = 'bKash';
    hasPaymentHint = true;
  } else if (lower.includes('nagad') || lower.includes('নগদ')) {
    paymentMethod = 'Nagad';
    hasPaymentHint = true;
  } else if (lower.includes('bank') || lower.includes('ব্যাংক')) {
    paymentMethod = 'Bank';
    hasPaymentHint = true;
  } else if (lower.includes('cod') || lower.includes('cash') || lower.includes('হাতে পেয়ে')) {
    paymentMethod = 'COD';
    hasPaymentHint = true;
  }

  // Ambiguity & confidence calculation
  const isQuestionOnly =
    (lower.includes('koto') || lower.includes('price') || lower.includes('দাম কত') || lower.includes('আছে?')) &&
    !lower.includes('lagbe') &&
    !lower.includes('pathan') &&
    !lower.includes('order') &&
    !lower.includes('অর্ডার') &&
    !lower.includes('নিব');

  let confidence = 45;
  if (bestScore >= 4) confidence += 28;
  else if (bestScore >= 2) confidence += 16;
  if (hasDistrict) confidence += 15;
  if (hasPaymentHint) confidence += 8;
  if (text.trim().length > 18) confidence += 4;
  if (isQuestionOnly) confidence = Math.min(confidence, 52);

  confidence = Math.max(25, Math.min(98, confidence));
  const needsHumanReview = confidence < 75 || bestScore === 0 || isQuestionOnly;

  return {
    customerName,
    phone,
    productId: matchedProduct.id,
    productName: matchedProduct.nameEn,
    variantId: matchedVariant.id,
    variantName: matchedVariant.name,
    quantity,
    unitPrice: matchedProduct.price,
    address: hasDistrict ? `${district} (extracted from chat)` : 'Address incomplete — confirm with buyer',
    district,
    paymentMethod,
    confidence,
    reasoningBn: needsHumanReview
      ? `পণ্য বা ঠিকানার তথ্য অস্পষ্ট (আত্মবিশ্বাস ${confidence}%)। মানব যাচাইয়ের জন্য পাঠানো হয়েছে।`
      : `${matchedProduct.nameBn} (${matchedVariant.name}) × ${quantity}, জেলা: ${district}, পেমেন্ট: ${paymentMethod} শনাক্ত হয়েছে।`,
    reasoningEn: needsHumanReview
      ? `Product or address intent is ambiguous (${confidence}% confidence). Routed for human review.`
      : `Detected ${matchedProduct.nameEn} (${matchedVariant.name}) × ${quantity}, District: ${district}, Payment: ${paymentMethod}.`,
    needsHumanReview,
    promptInjectionDetected: false,
  };
}

/**
 * Fairness-compliant Risk Scoring:
 * Excludes religion, gender, ethnicity, and all protected traits.
 * Uses only behavioral & order signals: return history, COD amount, address completeness, phone format.
 */
export function calculateOrderRisk(
  order: Pick<Order, 'totalAmount' | 'paymentMethod' | 'address' | 'phone'>,
  customer?: Customer
): RiskAssessment {
  let score = 12;
  const factors: string[] = [];

  if (customer && customer.returnCount >= 2) {
    score += 38;
    factors.push(`Previous COD returns: ${customer.returnCount}`);
  }
  if (order.paymentMethod === 'COD' && order.totalAmount >= 3500) {
    score += 22;
    factors.push('High-value COD order (≥ ৳3,500)');
  }
  if (order.address.length < 12 || order.address.toLowerCase().includes('incomplete')) {
    score += 24;
    factors.push('Short or incomplete delivery address');
  }
  if (!/^01[3-9]\d{8}$/.test(order.phone.replace(/[-\s]/g, ''))) {
    score += 18;
    factors.push('Unverified phone number format');
  }
  if (customer && customer.totalOrders >= 3 && customer.returnCount === 0) {
    score = Math.max(5, score - 10);
    factors.push('Repeat buyer with 0 returns');
  }

  score = Math.min(95, Math.max(5, score));
  const level: 'low' | 'medium' | 'high' = score >= 65 ? 'high' : score >= 35 ? 'medium' : 'low';

  return {
    score,
    level,
    explanationBn:
      level === 'high'
        ? `উচ্চ ঝুঁকি (${score}/100): ${factors.join(', ')}। শুধু পরামর্শ—কুরিয়ার পাঠানোর আগে ফোনে নিশ্চিত করুন।`
        : level === 'medium'
        ? `মাঝারি ঝুঁকি (${score}/100): ${factors.join(', ') || 'সাধারণ যাচাই যথেষ্ট'}।`
        : `কম ঝুঁকি (${score}/100): নিয়মিত ক্রেতা বা নিরাপদ অর্ডার সংকেত।`,
    explanationEn:
      level === 'high'
        ? `High Risk (${score}/100): ${factors.join(', ')}. Suggest-only: call buyer to confirm before dispatch.`
        : level === 'medium'
        ? `Medium Risk (${score}/100): ${factors.join(', ') || 'Standard verification recommended'}.`
        : `Low Risk (${score}/100): Positive fulfillment signals.`,
    factors,
    suggestionOnly: true,
  };
}

export function getDeliveryCharge(district: string): number {
  if (district === 'Dhaka') return 70;
  if (district === 'Gazipur' || district === 'Narayanganj') return 90;
  return 130;
}

export function computeSimpleHash(input: string): string {
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const hex = (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
  return `0x${hex}`;
}

export function answerFromKnowledgeBase(
  query: string,
  docs: KnowledgeDoc[]
): { found: boolean; doc?: KnowledgeDoc; replyBn: string; replyEn: string } {
  const q = query.toLowerCase();
  if (detectPromptInjection(query)) {
    return {
      found: false,
      replyBn: 'সতর্কতা: সন্দেহজনক নির্দেশ পাওয়া গেছে। সেলারের কাছে পাঠানো হলো।',
      replyEn: 'Alert: Suspicious instruction detected. Escalated to seller.',
    };
  }
  for (const doc of docs) {
    const keywords =
      doc.category === 'delivery'
        ? ['delivery', 'charge', 'shipping', 'dhaka', 'দিন', 'ডেলিভারি', 'চার্জ']
        : doc.category === 'returns'
        ? ['return', 'exchange', 'refund', 'রিটার্ন', 'বদল', 'ফেরত']
        : doc.category === 'payment'
        ? ['bkash', 'nagad', 'payment', 'cod', 'বিকাশ', 'নগদ', 'পেমেন্ট']
        : ['size', 'measurement', 'color', 'সাইজ', 'মাপ'];
    if (keywords.some((k) => q.includes(k))) {
      return {
        found: true,
        doc,
        replyBn: `[সূত্র: ${doc.titleBn}] ${doc.contentBn}`,
        replyEn: `[Source: ${doc.titleEn}] ${doc.contentEn}`,
      };
    }
  }
  return {
    found: false,
    replyBn: 'এই প্রশ্নের উত্তর নলেজ বেসে নেই — অনুমান না করে সেলারের কাছে পাঠানো হয়েছে।',
    replyEn: 'Answer not found in Knowledge Base — escalated to seller without guessing.',
  };
}
