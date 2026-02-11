'use client';

import { useState, useEffect } from 'react';
import { Button, Loading } from '@/components/ui';
import type {
  EconomicValueDetails,
  EconomicValueMode,
  ProjectScale,
  TargetScope,
  TimeReductionRate,
  ProductScale,
} from '@/types';

// ルックアップテーブル（万円）- CLAUDE.mdの仕様に準拠
// 顧客体験向上（プロジェクト規模＝参加者数）
const CUSTOMER_EXPERIENCE_VALUES: Record<ProjectScale, number> = {
  '1-10': 1000,
  '11-30': 3000,
  '31-100': 5000,
  '100+': 7000,
};

// 営業活動の質向上（対象範囲）
const SALES_QUALITY_VALUES: Record<TargetScope, number> = {
  partial_region: 1000,
  single_region: 3000,
  multiple_regions: 5000,
};

// リードタイム削減（時間削減率 × 支援対象先商品規模）
const LEAD_TIME_VALUES: Record<TimeReductionRate, Record<ProductScale, number>> = {
  '50+': {
    '1000+': 10000,
    '100-1000': 5000,
    '10-100': 1000,
  },
  '25-50': {
    '1000+': 5000,
    '100-1000': 1000,
    '10-100': 100,
  },
  'under25': {
    '1000+': 1000,
    '100-1000': 500,
    '10-100': 100,
  },
};

// マネジメント・組織の意思決定の質向上（プロジェクト規模＝参加者数）
const MANAGEMENT_QUALITY_VALUES: Record<ProjectScale, number> = {
  '1-10': 1000,
  '11-30': 3000,
  '31-100': 5000,
  '100+': 7000,
};

// 直接入力モードの固定値（万円）
const DIRECT_VALUE_FIXED = 1000;

// 各項目の説明文
const ITEM_DESCRIPTIONS = {
  salesResult: '財務三表上の収益が向上すること',
  costReduction: '財務三票上の業務や運用にかかる費用を減らすこと',
  salesGrowth: '営業活動全体の効果が向上し、契約数や受注数など営業に関連する成果が増加すること',
  salesTimeReduction: '業務にかかる作業時間を短縮し、生産性や効率を改善すること',
  customerExperience: '顧客が商品やサービスを利用する際の満足度や利便性が向上すること',
  salesQuality: '営業担当者の提案力やコミュニケーションの高まり、成果に繋がる活動が増えること',
  mistakeReduction: '業務上の誤りや顧客からのクレーム件数を減らし、品質や信頼性を向上させること',
  leadTimeReduction: '製品開発やサービス提供までの期間を短縮し、市場投入までの時間を短くすること',
  managementQuality: '経営層や管理者がより正確で迅速な判断を下せるようになり、組織の運営効率や戦略実行力が向上すること',
};

// ラベル定義
const PROJECT_SCALE_LABELS: Record<ProjectScale, string> = {
  '1-10': '1〜10名',
  '11-30': '11〜30名',
  '31-100': '31〜100名',
  '100+': '100名〜',
};

const TARGET_SCOPE_LABELS: Record<TargetScope, string> = {
  partial_region: '1リージョンの一部',
  single_region: '1リージョン全体',
  multiple_regions: '複数リージョン全体',
};

const TIME_REDUCTION_RATE_LABELS: Record<TimeReductionRate, string> = {
  '50+': '50%〜',
  '25-50': '25%〜50%',
  'under25': '〜25%',
};

const PRODUCT_SCALE_LABELS: Record<ProductScale, string> = {
  '1000+': '1,000億〜',
  '100-1000': '100億〜',
  '10-100': '10億〜',
};

interface EconomicValueFormProps {
  projectId: string;
  initialDetails?: EconomicValueDetails | null;
  onSuccess: (totalValue: number) => void;
  onCancel: () => void;
}

export function EconomicValueForm({
  projectId,
  initialDetails,
  onSuccess,
  onCancel,
}: EconomicValueFormProps) {
  const [mode, setMode] = useState<EconomicValueMode>(initialDetails?.mode || 'calculation');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 直接入力項目
  const [salesResult, setSalesResult] = useState<string>(
    initialDetails?.salesResult?.toString() || ''
  );
  const [costReduction, setCostReduction] = useState<string>(
    initialDetails?.costReduction?.toString() || ''
  );
  const [salesGrowth, setSalesGrowth] = useState<string>(
    initialDetails?.salesGrowth?.toString() || ''
  );
  const [salesTimeReduction, setSalesTimeReduction] = useState<string>(
    initialDetails?.salesTimeReduction?.toString() || ''
  );
  const [mistakeReduction, setMistakeReduction] = useState<string>(
    initialDetails?.mistakeReduction?.toString() || ''
  );

  // 選択式項目
  const [customerExperienceScale, setCustomerExperienceScale] = useState<ProjectScale | ''>(
    initialDetails?.customerExperience?.projectScale || ''
  );
  const [salesQualityScope, setSalesQualityScope] = useState<TargetScope | ''>(
    initialDetails?.salesQuality?.targetScope || ''
  );
  const [leadTimeRate, setLeadTimeRate] = useState<TimeReductionRate | ''>(
    initialDetails?.leadTimeReduction?.timeReductionRate || ''
  );
  const [leadTimeProductScale, setLeadTimeProductScale] = useState<ProductScale | ''>(
    initialDetails?.leadTimeReduction?.productScale || ''
  );
  const [managementQualityScale, setManagementQualityScale] = useState<ProjectScale | ''>(
    initialDetails?.managementQuality?.projectScale || ''
  );

  // 合計値の計算
  const calculateTotal = (): number => {
    if (mode === 'direct') {
      return DIRECT_VALUE_FIXED;
    }

    let total = 0;

    // 直接入力項目
    total += parseFloat(salesResult) || 0;
    total += parseFloat(costReduction) || 0;
    total += parseFloat(salesGrowth) || 0;
    total += parseFloat(salesTimeReduction) || 0;
    total += parseFloat(mistakeReduction) || 0;

    // 選択式項目
    if (customerExperienceScale) {
      total += CUSTOMER_EXPERIENCE_VALUES[customerExperienceScale];
    }
    if (salesQualityScope) {
      total += SALES_QUALITY_VALUES[salesQualityScope];
    }
    if (leadTimeRate && leadTimeProductScale) {
      total += LEAD_TIME_VALUES[leadTimeRate][leadTimeProductScale];
    }
    if (managementQualityScale) {
      total += MANAGEMENT_QUALITY_VALUES[managementQualityScale];
    }

    return total;
  };

  const [totalValue, setTotalValue] = useState(calculateTotal());

  // 値が変更されたら合計を再計算
  useEffect(() => {
    setTotalValue(calculateTotal());
  }, [
    mode,
    salesResult,
    costReduction,
    salesGrowth,
    salesTimeReduction,
    mistakeReduction,
    customerExperienceScale,
    salesQualityScope,
    leadTimeRate,
    leadTimeProductScale,
    managementQualityScale,
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      let body: EconomicValueDetails;

      if (mode === 'direct') {
        body = {
          mode: 'direct',
          directValue: DIRECT_VALUE_FIXED,
        };
      } else {
        body = { mode: 'calculation' };

        // 直接入力項目
        if (salesResult) body.salesResult = parseFloat(salesResult);
        if (costReduction) body.costReduction = parseFloat(costReduction);
        if (salesGrowth) body.salesGrowth = parseFloat(salesGrowth);
        if (salesTimeReduction) body.salesTimeReduction = parseFloat(salesTimeReduction);
        if (mistakeReduction) body.mistakeReduction = parseFloat(mistakeReduction);

        // 選択式項目
        if (customerExperienceScale) {
          body.customerExperience = {
            projectScale: customerExperienceScale,
            value: CUSTOMER_EXPERIENCE_VALUES[customerExperienceScale],
          };
        }
        if (salesQualityScope) {
          body.salesQuality = {
            targetScope: salesQualityScope,
            value: SALES_QUALITY_VALUES[salesQualityScope],
          };
        }
        if (leadTimeRate && leadTimeProductScale) {
          body.leadTimeReduction = {
            timeReductionRate: leadTimeRate,
            productScale: leadTimeProductScale,
            value: LEAD_TIME_VALUES[leadTimeRate][leadTimeProductScale],
          };
        }
        if (managementQualityScale) {
          body.managementQuality = {
            projectScale: managementQualityScale,
            value: MANAGEMENT_QUALITY_VALUES[managementQualityScale],
          };
        }
      }

      const response = await fetch(`/api/projects/${projectId}/economic-value`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || '経済価値の保存に失敗しました');
      }

      const data = await response.json();
      onSuccess(data.totalValue);
    } catch (err) {
      setError(err instanceof Error ? err.message : '予期しないエラーが発生しました');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* モード選択 */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <label className="block text-sm font-medium text-gray-700 mb-3">入力モード</label>
        <div className="flex gap-4">
          <label className="inline-flex items-center">
            <input
              type="radio"
              name="mode"
              value="calculation"
              checked={mode === 'calculation'}
              onChange={() => setMode('calculation')}
              className="form-radio h-4 w-4 text-blue-600"
            />
            <span className="ml-2">計算モード（9項目の合計）</span>
          </label>
          <label className="inline-flex items-center">
            <input
              type="radio"
              name="mode"
              value="direct"
              checked={mode === 'direct'}
              onChange={() => setMode('direct')}
              className="form-radio h-4 w-4 text-blue-600"
            />
            <span className="ml-2">直接入力モード（その他）</span>
          </label>
        </div>
      </div>

      {mode === 'calculation' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 1. 売上成果 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                1. 売上成果（万円）
              </label>
              <p className="text-xs text-gray-500 mb-2">{ITEM_DESCRIPTIONS.salesResult}</p>
              <input
                type="number"
                min="0"
                value={salesResult}
                onChange={(e) => setSalesResult(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0"
              />
            </div>

            {/* 2. コスト削減 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                2. コスト削減（万円）
              </label>
              <p className="text-xs text-gray-500 mb-2">{ITEM_DESCRIPTIONS.costReduction}</p>
              <input
                type="number"
                min="0"
                value={costReduction}
                onChange={(e) => setCostReduction(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0"
              />
            </div>

            {/* 3. 営業成果増加 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                3. 営業成果増加（万円）
              </label>
              <p className="text-xs text-gray-500 mb-2">{ITEM_DESCRIPTIONS.salesGrowth}</p>
              <input
                type="number"
                min="0"
                value={salesGrowth}
                onChange={(e) => setSalesGrowth(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0"
              />
            </div>

            {/* 4. 業務時間削減 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                4. 業務時間削減（万円）
              </label>
              <p className="text-xs text-gray-500 mb-2">{ITEM_DESCRIPTIONS.salesTimeReduction}</p>
              <input
                type="number"
                min="0"
                value={salesTimeReduction}
                onChange={(e) => setSalesTimeReduction(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0"
              />
            </div>

            {/* 5. 顧客体験向上 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                5. 顧客体験向上
              </label>
              <p className="text-xs text-gray-500 mb-1">{ITEM_DESCRIPTIONS.customerExperience}</p>
              <span className="block text-xs text-gray-400 mb-2">参加者数</span>
              <select
                value={customerExperienceScale}
                onChange={(e) => setCustomerExperienceScale(e.target.value as ProjectScale | '')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">選択してください</option>
                {Object.entries(PROJECT_SCALE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}（{CUSTOMER_EXPERIENCE_VALUES[value as ProjectScale].toLocaleString()}万円）
                  </option>
                ))}
              </select>
            </div>

            {/* 6. 営業活動の質向上 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                6. 営業活動の質向上
              </label>
              <p className="text-xs text-gray-500 mb-1">{ITEM_DESCRIPTIONS.salesQuality}</p>
              <span className="block text-xs text-gray-400 mb-2">対象範囲</span>
              <select
                value={salesQualityScope}
                onChange={(e) => setSalesQualityScope(e.target.value as TargetScope | '')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">選択してください</option>
                {Object.entries(TARGET_SCOPE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}（{SALES_QUALITY_VALUES[value as TargetScope].toLocaleString()}万円）
                  </option>
                ))}
              </select>
            </div>

            {/* 7. ミス・クレーム削減 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                7. ミス・クレーム削減（万円）
              </label>
              <p className="text-xs text-gray-500 mb-2">{ITEM_DESCRIPTIONS.mistakeReduction}</p>
              <input
                type="number"
                min="0"
                value={mistakeReduction}
                onChange={(e) => setMistakeReduction(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0"
              />
            </div>

            {/* 8. リードタイム削減（2項目選択） */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                8. リードタイム削減
              </label>
              <p className="text-xs text-gray-500 mb-3">{ITEM_DESCRIPTIONS.leadTimeReduction}</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">時間削減率</label>
                  <select
                    value={leadTimeRate}
                    onChange={(e) => setLeadTimeRate(e.target.value as TimeReductionRate | '')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  >
                    <option value="">選択してください</option>
                    {Object.entries(TIME_REDUCTION_RATE_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">支援対象先商品</label>
                  <select
                    value={leadTimeProductScale}
                    onChange={(e) => setLeadTimeProductScale(e.target.value as ProductScale | '')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  >
                    <option value="">選択してください</option>
                    {Object.entries(PRODUCT_SCALE_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              {leadTimeRate && leadTimeProductScale && (
                <p className="mt-2 text-sm text-blue-600">
                  算出額: {LEAD_TIME_VALUES[leadTimeRate][leadTimeProductScale].toLocaleString()}万円
                </p>
              )}
            </div>

            {/* 9. マネジメント・組織の意思決定の質向上 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                9. マネジメント・組織の意思決定の質向上
              </label>
              <p className="text-xs text-gray-500 mb-1">{ITEM_DESCRIPTIONS.managementQuality}</p>
              <span className="block text-xs text-gray-400 mb-2">参加者数</span>
              <select
                value={managementQualityScale}
                onChange={(e) => setManagementQualityScale(e.target.value as ProjectScale | '')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">選択してください</option>
                {Object.entries(PROJECT_SCALE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}（{MANAGEMENT_QUALITY_VALUES[value as ProjectScale].toLocaleString()}万円）
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      ) : (
        /* 直接入力モード */
        <div className="bg-gray-50 p-4 rounded-lg">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            10. その他（該当しない場合）
          </label>
          <p className="text-lg text-gray-900">
            固定値: <span className="font-bold">{DIRECT_VALUE_FIXED.toLocaleString()}万円</span>
          </p>
          <p className="text-sm text-gray-500 mt-1">
            計算モードの項目が該当しない場合、一律で{DIRECT_VALUE_FIXED.toLocaleString()}万円が適用されます。
          </p>
        </div>
      )}

      {/* 合計表示 */}
      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
        <div className="flex justify-between items-center">
          <span className="text-lg font-medium text-gray-700">経済価値合計</span>
          <span className="text-2xl font-bold text-blue-600">
            {totalValue.toLocaleString('ja-JP')} 万円/年
          </span>
        </div>
      </div>

      {/* エラー表示 */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* ボタン */}
      <div className="flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          キャンセル
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <Loading size="sm" /> : '保存'}
        </Button>
      </div>
    </form>
  );
}
