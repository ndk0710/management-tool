import type { Resource, Phase, ManMonths, RoleManMonths, MonthlyManMonths } from '@/types';

/**
 * 案件に紐づくリソースから人月を計算する
 * @param resources 案件に紐づくリソース一覧
 * @param projectPhase 案件のフェーズ
 * @returns フェーズ別・ロール別の月別人月
 */
export function calculateManMonths(
  resources: Resource[],
  projectPhase: Phase
): ManMonths {
  // ロール別・月別に稼働日を集計
  const engineerDays: MonthlyManMonths = {};
  const pmDays: MonthlyManMonths = {};

  resources.forEach((resource) => {
    const targetDays = resource.role === 'engineer' ? engineerDays : pmDays;

    Object.entries(resource.workDays || {}).forEach(([month, days]) => {
      targetDays[month] = (targetDays[month] || 0) + days;
    });
  });

  // 稼働日を人月に換算（÷20、小数点以下1桁）
  const engineerManMonths: MonthlyManMonths = {};
  const pmManMonths: MonthlyManMonths = {};
  const totalManMonths: MonthlyManMonths = {};

  // 全ての月を集める
  const allMonths = new Set([...Object.keys(engineerDays), ...Object.keys(pmDays)]);

  allMonths.forEach((month) => {
    const engDays = engineerDays[month] || 0;
    const pmDaysVal = pmDays[month] || 0;
    const totalDays = engDays + pmDaysVal;

    // 小数点以下1桁に丸める
    engineerManMonths[month] = Math.round((engDays / 20) * 10) / 10;
    pmManMonths[month] = Math.round((pmDaysVal / 20) * 10) / 10;
    totalManMonths[month] = Math.round((totalDays / 20) * 10) / 10;
  });

  const roleManMonths: RoleManMonths = {
    engineer: engineerManMonths,
    pm: pmManMonths,
    total: totalManMonths,
  };

  // フェーズに対応する人月データを設定
  const manMonths: ManMonths = {};
  manMonths[projectPhase] = roleManMonths;

  return manMonths;
}

/**
 * 既存のManMonthsに新しいフェーズのデータをマージする
 * @param existing 既存のManMonths
 * @param newData 新しいManMonths
 * @returns マージされたManMonths
 */
export function mergeManMonths(
  existing: ManMonths | undefined,
  newData: ManMonths
): ManMonths {
  if (!existing) {
    return newData;
  }

  return {
    ...existing,
    ...newData,
  };
}

/**
 * 特定のフェーズの人月データを削除する
 * @param existing 既存のManMonths
 * @param phase 削除するフェーズ
 * @returns フェーズを削除したManMonths
 */
export function removePhaseManMonths(
  existing: ManMonths | undefined,
  phase: Phase
): ManMonths | undefined {
  if (!existing) {
    return undefined;
  }

  const result = { ...existing };
  delete result[phase];

  // 全てのフェーズが削除されたらundefinedを返す
  if (Object.keys(result).length === 0) {
    return undefined;
  }

  return result;
}
