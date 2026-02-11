'use client';

import { useState } from 'react';
import { Button, Loading } from '@/components/ui';
import type { CostScoreDetails } from '@/types';

// カテゴリ① 価値・要件の不確実性（Why/What）
const VALUE_UNCERTAINTY_ITEMS = [
  { key: 'kpiUndefined', label: 'KPI・評価方法が未確定' },
  { key: 'asIsNotVisualized', label: '業務現状（As-Is）の可視化不足' },
  { key: 'useCaseNotPrioritized', label: 'ユースケース選定・順位付け未了' },
] as const;

// カテゴリ② 技術・データの不確実性（How）
const TECHNICAL_UNCERTAINTY_ITEMS = [
  { key: 'implementationUndefined', label: '実現方式未定（ルール/最適化/ML等の方向が決まっていない）' },
  { key: 'dataLocationUndefined', label: 'データ所在・取得未確定' },
  { key: 'dataQualityRiskUnclear', label: 'データ品質リスク未整理（欠損/粒度/定義揺れ）' },
  { key: 'lackOfSimilarCases', label: '類似事例・既存技術不足（新規性が高く試行錯誤が前提）' },
  { key: 'systemConfigUnclear', label: 'システム構成・I/F論点未整理' },
] as const;

// カテゴリ③ 推進体制・責任所在の負荷（Who）
const ORGANIZATIONAL_LOAD_ITEMS = [
  { key: 'ownerNotSet', label: 'オーナー未設定（最終意思決定者が不明/意思決定に必要な項目が不明）' },
  { key: 'promoterShortage', label: '推進役不足（PM/実務リードが不在/DX主管部門が兼務過多）' },
  { key: 'operationFailure', label: '運営不全（宿題・調整・会議がDX主管部門で回らない）' },
  {
    key: 'acceptanceResponsibilityAbsent',
    label: '合意/受入れの責任不在（現場調整・要件合意・受入れテストがユーザー部門に置けない）',
  },
  { key: 'responsibilityUndefined', label: '分担未定義（RACI/体制図なしで境界が曖昧）' },
] as const;

// カテゴリ別スコア算出: 0~1個=0点, 2個=1点, 3個以上=2点
function calculateCategoryScore(checkCount: number): number {
  if (checkCount <= 1) return 0;
  if (checkCount === 2) return 1;
  return 2;
}

interface CostScoreFormProps {
  projectId: string;
  initialDetails?: CostScoreDetails | null;
  onSuccess: (totalScore: number) => void;
  onCancel: () => void;
}

export function CostScoreForm({ projectId, initialDetails, onSuccess, onCancel }: CostScoreFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // カテゴリ①のチェック状態
  const [valueUncertainty, setValueUncertainty] = useState({
    kpiUndefined: initialDetails?.valueUncertainty?.kpiUndefined || false,
    asIsNotVisualized: initialDetails?.valueUncertainty?.asIsNotVisualized || false,
    useCaseNotPrioritized: initialDetails?.valueUncertainty?.useCaseNotPrioritized || false,
  });

  // カテゴリ②のチェック状態
  const [technicalUncertainty, setTechnicalUncertainty] = useState({
    implementationUndefined: initialDetails?.technicalUncertainty?.implementationUndefined || false,
    dataLocationUndefined: initialDetails?.technicalUncertainty?.dataLocationUndefined || false,
    dataQualityRiskUnclear: initialDetails?.technicalUncertainty?.dataQualityRiskUnclear || false,
    lackOfSimilarCases: initialDetails?.technicalUncertainty?.lackOfSimilarCases || false,
    systemConfigUnclear: initialDetails?.technicalUncertainty?.systemConfigUnclear || false,
  });

  // カテゴリ③のチェック状態
  const [organizationalLoad, setOrganizationalLoad] = useState({
    ownerNotSet: initialDetails?.organizationalLoad?.ownerNotSet || false,
    promoterShortage: initialDetails?.organizationalLoad?.promoterShortage || false,
    operationFailure: initialDetails?.organizationalLoad?.operationFailure || false,
    acceptanceResponsibilityAbsent: initialDetails?.organizationalLoad?.acceptanceResponsibilityAbsent || false,
    responsibilityUndefined: initialDetails?.organizationalLoad?.responsibilityUndefined || false,
  });

  // チェック数をカウント
  const countChecked = (items: Record<string, boolean>): number => {
    return Object.values(items).filter(Boolean).length;
  };

  // 各カテゴリのスコア
  const valueScore = calculateCategoryScore(countChecked(valueUncertainty));
  const techScore = calculateCategoryScore(countChecked(technicalUncertainty));
  const orgScore = calculateCategoryScore(countChecked(organizationalLoad));
  const totalScore = valueScore + techScore + orgScore;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`/api/projects/${projectId}/cost-score`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          valueUncertainty,
          technicalUncertainty,
          organizationalLoad,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'コスト算出の保存に失敗しました');
      }

      const data = await response.json();
      onSuccess(data.costScore);
    } catch (err) {
      setError(err instanceof Error ? err.message : '予期しないエラーが発生しました');
    } finally {
      setIsSubmitting(false);
    }
  };

  // チェックボックスの変更ハンドラ
  const handleValueChange = (key: keyof typeof valueUncertainty) => {
    setValueUncertainty((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleTechChange = (key: keyof typeof technicalUncertainty) => {
    setTechnicalUncertainty((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleOrgChange = (key: keyof typeof organizationalLoad) => {
    setOrganizationalLoad((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* 説明 */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <p className="text-sm text-gray-600">
          各カテゴリのチェック項目に該当するものを選択してください。
          <br />
          <span className="text-xs text-gray-500">
            スコア算出: 該当0〜1個=0点、2個=1点、3個以上=2点（各カテゴリ）
          </span>
        </p>
      </div>

      {/* カテゴリ① 価値・要件の不確実性 */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <div className="bg-blue-50 px-4 py-3 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="font-medium text-gray-900">① 価値・要件の不確実性（Why/What）</h3>
            <span className="text-sm font-medium text-blue-600">
              {countChecked(valueUncertainty)}個選択 → {valueScore}点
            </span>
          </div>
          <p className="text-xs text-gray-600 mt-1">
            「何のために/何をやるか」が固まっていないほど難易度↑
          </p>
        </div>
        <div className="p-4 space-y-3">
          {VALUE_UNCERTAINTY_ITEMS.map((item) => (
            <label key={item.key} className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={valueUncertainty[item.key]}
                onChange={() => handleValueChange(item.key)}
                className="mt-1 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">{item.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* カテゴリ② 技術・データの不確実性 */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <div className="bg-green-50 px-4 py-3 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="font-medium text-gray-900">② 技術・データの不確実性（How）</h3>
            <span className="text-sm font-medium text-green-600">
              {countChecked(technicalUncertainty)}個選択 → {techScore}点
            </span>
          </div>
          <p className="text-xs text-gray-600 mt-1">
            「どう作るか/どのように検証するか」見えていないほど難易度↑
          </p>
        </div>
        <div className="p-4 space-y-3">
          {TECHNICAL_UNCERTAINTY_ITEMS.map((item) => (
            <label key={item.key} className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={technicalUncertainty[item.key]}
                onChange={() => handleTechChange(item.key)}
                className="mt-1 h-4 w-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
              />
              <span className="text-sm text-gray-700">{item.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* カテゴリ③ 推進体制・責任所在の負荷 */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <div className="bg-orange-50 px-4 py-3 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="font-medium text-gray-900">③ 推進体制・責任所在の負荷（Who）</h3>
            <span className="text-sm font-medium text-orange-600">
              {countChecked(organizationalLoad)}個選択 → {orgScore}点
            </span>
          </div>
          <p className="text-xs text-gray-600 mt-1">
            「依頼部門がドライブできない/こちらが推進を担う」ほど難易度↑
          </p>
        </div>
        <div className="p-4 space-y-3">
          {ORGANIZATIONAL_LOAD_ITEMS.map((item) => (
            <label key={item.key} className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={organizationalLoad[item.key]}
                onChange={() => handleOrgChange(item.key)}
                className="mt-1 h-4 w-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
              />
              <span className="text-sm text-gray-700">{item.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* 合計スコア表示 */}
      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
        <div className="flex justify-between items-center">
          <span className="text-lg font-medium text-gray-700">コスト算出（合計スコア）</span>
          <span className="text-2xl font-bold text-blue-600">{totalScore} 点</span>
        </div>
        <div className="mt-2 text-sm text-gray-500">
          内訳: ①{valueScore}点 + ②{techScore}点 + ③{orgScore}点
        </div>
      </div>

      {/* エラー表示 */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{error}</div>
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
