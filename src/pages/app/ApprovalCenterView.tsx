import React from 'react';
import { CheckSquare } from 'lucide-react';
import { useKyron } from '../../context/KyronContext';
import { ApprovalCard } from '../../components/ApprovalCard';

export const ApprovalCenterView: React.FC = () => {
  const { t, approvals, handleApprovalItem } = useKyron();
  const pendingCount = approvals.filter((a) => a.status === 'pending').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#17231C]">
            <CheckSquare className="h-6 w-6 text-[#0E5A3B]" />
            {t('অনুমোদন কেন্দ্র (Approval Center)', 'Approval Center')}
          </h1>
          <p className="text-sm text-[#52635A]">
            {t(
              'অর্ডার, রিপ্লাই, পোস্ট, বাল্ক মেসেজ ও রিফান্ডের সব AI প্রস্তাবনা এক জায়গায়',
              'Single human-in-the-loop queue for orders, replies, posts, bulk messages & refunds'
            )}
          </p>
        </div>
        <span className="rounded-full bg-[#D96B27] px-3 py-1 text-sm font-bold text-white">
          {t(`অপেক্ষমাণ: ${pendingCount}`, `Pending: ${pendingCount}`)}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {approvals.map((item) => (
          <ApprovalCard
            key={item.id}
            title={t(item.titleBn, item.titleEn)}
            agentName={item.agentName}
            understanding={t(item.understandingBn, item.understandingEn)}
            confidence={item.confidence}
            reasoning={t(item.reasoningBn, item.reasoningEn)}
            status={item.status}
            extraBadge={item.type.toUpperCase()}
            onApprove={() => handleApprovalItem(item.id, 'approved')}
            onReject={() => handleApprovalItem(item.id, 'rejected')}
          />
        ))}
      </div>
    </div>
  );
};
