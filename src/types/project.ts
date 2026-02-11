export type ProjectStatus = 'in_progress' | 'completed' | 'closed';

export type Organization = 'X5' | 'X7' | 'X9';

export type ReleaseTiming =
  | '26FQ1'
  | '26FQ2'
  | '26FQ3'
  | '26FQ4'
  | '27FQ1'
  | '27FQ2'
  | '27FQ3'
  | '27FQ4';

export type TechTag =
  | 'surrogate_model'
  | 'generative_ai'
  | 'mathematical_optimization'
  | 'physical_ai';

export type Phase = 'planning' | 'poc' | 'mvp' | 'development';

export type FocusArea = 'C200' | 'D200' | 'S900' | 'x0_standard_service';

// 経済価値算出の選択肢定義
export type ProjectScale = '1-10' | '11-30' | '31-100' | '100+';
export type TargetScope = 'partial_region' | 'single_region' | 'multiple_regions';
export type TimeReductionRate = '50+' | '25-50' | 'under25';
export type ProductScale = '1000+' | '100-1000' | '10-100';

// 経済価値算出の入力モード
export type EconomicValueMode = 'calculation' | 'direct';

// 経済価値算出の内訳
export interface EconomicValueDetails {
  mode: EconomicValueMode;
  // 計算モードの場合の各項目（万円）
  salesResult?: number;           // 1. 売上成果
  costReduction?: number;         // 2. コスト削減
  salesGrowth?: number;           // 3. 営業成果増加
  salesTimeReduction?: number;    // 4. 営業時間削減
  customerExperience?: {          // 5. 顧客体験向上
    projectScale: ProjectScale;
    value: number;
  };
  salesQuality?: {                // 6. 営業活動の質向上
    targetScope: TargetScope;
    value: number;
  };
  mistakeReduction?: number;      // 7. ミス・クレーム削減
  leadTimeReduction?: {           // 8. リードタイム削減
    timeReductionRate: TimeReductionRate;
    productScale: ProductScale;
    value: number;
  };
  managementQuality?: {           // 9. マネジメント・組織の意思決定の質向上
    projectScale: ProjectScale;
    value: number;
  };
  // 直接入力モードの場合（万円）
  directValue?: number;           // 10. その他（該当しない場合）
}

// 月別人月データ（キー: YYYY/MM形式、値: 人月）
export type MonthlyManMonths = Record<string, number>;

// ロール別の月別人月
export interface RoleManMonths {
  engineer: MonthlyManMonths;
  pm: MonthlyManMonths;
  total: MonthlyManMonths;
}

// フェーズ別・ロール別の月別人月
export interface ManMonths {
  planning?: RoleManMonths;
  poc?: RoleManMonths;
  mvp?: RoleManMonths;
  development?: RoleManMonths;
}

// コスト算出（リスクスコア）の内訳
export interface CostScoreDetails {
  // カテゴリ① 価値・要件の不確実性（Why/What）
  valueUncertainty: {
    kpiUndefined: boolean;              // KPI・評価方法が未確定
    asIsNotVisualized: boolean;         // 業務現状（As-Is）の可視化不足
    useCaseNotPrioritized: boolean;     // ユースケース選定・順位付け未了
  };
  // カテゴリ② 技術・データの不確実性（How）
  technicalUncertainty: {
    implementationUndefined: boolean;   // 実現方式未定
    dataLocationUndefined: boolean;     // データ所在・取得未確定
    dataQualityRiskUnclear: boolean;    // データ品質リスク未整理
    lackOfSimilarCases: boolean;        // 類似事例・既存技術不足
    systemConfigUnclear: boolean;       // システム構成・I/F論点未整理
  };
  // カテゴリ③ 推進体制・責任所在の負荷（Who）
  organizationalLoad: {
    ownerNotSet: boolean;               // オーナー未設定
    promoterShortage: boolean;          // 推進役不足
    operationFailure: boolean;          // 運営不全
    acceptanceResponsibilityAbsent: boolean; // 合意/受入れの責任不在
    responsibilityUndefined: boolean;   // 分担未定義
  };
  // 各カテゴリのスコア（0〜2点）
  categoryScores: {
    valueUncertainty: number;
    technicalUncertainty: number;
    organizationalLoad: number;
  };
}

export interface Project {
  id: string;
  name: string;
  organization: Organization;
  status: ProjectStatus;
  phase: Phase;
  assignee: string;
  dueDate?: string;
  releaseTiming: ReleaseTiming;
  techTags?: TechTag;
  focusArea?: FocusArea;
  economicValue: number;
  economicValueDetails?: EconomicValueDetails;
  costScore?: number;
  costScoreDetails?: CostScoreDetails;
  manMonths?: ManMonths;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectInput {
  name: string;
  organization: Organization;
  status: ProjectStatus;
  phase: Phase;
  assignee: string;
  dueDate?: string;
  releaseTiming: ReleaseTiming;
  techTags?: TechTag;
  focusArea?: FocusArea;
}

export interface UpdateProjectInput {
  name?: string;
  organization?: Organization;
  status?: ProjectStatus;
  phase?: Phase;
  assignee?: string;
  dueDate?: string;
  releaseTiming?: ReleaseTiming;
  techTags?: TechTag;
  focusArea?: FocusArea;
  economicValue?: number;
  economicValueDetails?: EconomicValueDetails;
  costScore?: number;
  costScoreDetails?: CostScoreDetails;
  manMonths?: ManMonths;
}
