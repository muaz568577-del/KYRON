import React, { useState } from 'react';
import { Sparkles, Calendar, Send } from 'lucide-react';
import { useKyron } from '../../context/KyronContext';
import { SocialPost } from '../../types/kyron';

export const PostStudioView: React.FC = () => {
  const { t, products, posts, generatePostDraft, approvePublishPost } = useKyron();
  const [selectedProd, setSelectedProd] = useState(products[0].id);
  const [tone, setTone] = useState<SocialPost['tone']>('festive');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#17231C]">
            <Sparkles className="h-6 w-6 text-[#D96B27]" />
            {t('AI পোস্ট স্টুডিও', 'AI Post Studio')}
          </h1>
          <p className="text-sm text-[#52635A]">
            {t(
              'সব ড্রাফট "AI Draft" লেবেলসহ তৈরি হয় — আপনার অনুমোদন ছাড়া কোনো পোস্ট পাবলিশ হয় না।',
              'Every post is labelled "AI Draft" until approved — never auto-posted.'
            )}
          </p>
        </div>
        <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900">
          SIMULATED FACEBOOK PUBLISH
        </span>
      </div>

      {/* Generator */}
      <div className="rounded-2xl border border-[#E2DDD5] bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-[#0E5A3B]">
          {t('নতুন দ্বিভাষিক পোস্ট ড্রাফট তৈরি করুন', 'Generate Bilingual Post Draft')}
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select
            value={selectedProd}
            onChange={(e) => setSelectedProd(e.target.value)}
            className="rounded-xl border border-[#E2DDD5] bg-[#FAF8F5] px-3 py-2 text-sm"
            aria-label="Product"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {t(p.nameBn, p.nameEn)} (৳{p.price})
              </option>
            ))}
          </select>
          <select
            value={tone}
            onChange={(e) => setTone(e.target.value as SocialPost['tone'])}
            className="rounded-xl border border-[#E2DDD5] bg-[#FAF8F5] px-3 py-2 text-sm"
            aria-label="Tone"
          >
            <option value="friendly">{t('বন্ধুত্বপূর্ণ (Friendly)', 'Friendly')}</option>
            <option value="festive">{t('উৎসবমুখর (Festive)', 'Festive')}</option>
            <option value="premium">{t('প্রিমিয়াম (Premium)', 'Premium')}</option>
          </select>
          <button
            type="button"
            onClick={() => generatePostDraft(selectedProd, tone)}
            className="touch-target inline-flex items-center justify-center gap-2 rounded-xl bg-[#D96B27] px-4 py-2 text-sm font-bold text-white hover:bg-[#B95417]"
          >
            <Sparkles className="h-4 w-4" />
            {t('AI ড্রাফট বানান', 'Draft Post')}
          </button>
        </div>
      </div>

      {/* Posts List */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {posts.map((post) => (
          <div key={post.id} className="rounded-2xl border border-[#E2DDD5] bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-[#E8F3EE] px-2.5 py-1 text-xs font-bold uppercase text-[#0E5A3B]">
                {post.status === 'ai_draft' ? 'AI DRAFT' : 'PUBLISHED (SIMULATED)'} • {post.tone}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-[#52635A]">
                <Calendar className="h-3.5 w-3.5" />
                {post.scheduledFor}
              </span>
            </div>
            <p className="mt-3 text-sm font-medium text-[#17231C]">{post.captionBn}</p>
            <p className="mt-2 border-t border-[#E2DDD5] pt-2 text-xs text-[#52635A]">{post.captionEn}</p>
            <div className="mt-2 flex flex-wrap gap-1">
              {post.hashtags.map((h) => (
                <span key={h} className="rounded bg-[#FAF8F5] px-2 py-0.5 text-xs font-semibold text-[#0E5A3B]">
                  {h}
                </span>
              ))}
            </div>
            {post.status === 'ai_draft' && (
              <button
                type="button"
                onClick={() => approvePublishPost(post.id)}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0E5A3B] px-4 py-2 text-sm font-bold text-white"
              >
                <Send className="h-4 w-4" />
                {t('অনুমোদন ও পাবলিশ (Simulated)', 'Approve & Publish (Simulated)')}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
