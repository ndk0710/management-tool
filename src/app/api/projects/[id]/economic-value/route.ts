import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getProjectById, updateProject } from '@/lib/repositories/projectRepository';
import type {
  EconomicValueDetails,
  EconomicValueMode,
  ProjectScale,
  TargetScope,
  TimeReductionRate,
  ProductScale,
} from '@/types';

const VALID_MODES: EconomicValueMode[] = ['calculation', 'direct'];
const VALID_PROJECT_SCALES: ProjectScale[] = ['1-10', '11-30', '31-100', '100+'];
const VALID_TARGET_SCOPES: TargetScope[] = ['partial_region', 'single_region', 'multiple_regions'];
const VALID_TIME_REDUCTION_RATES: TimeReductionRate[] = ['50+', '25-50', 'under25'];
const VALID_PRODUCT_SCALES: ProductScale[] = ['1000+', '100-1000', '10-100'];

interface RouteParams {
  params: Promise<{ id: string }>;
}

// 経済価値の合計を計算
function calculateTotalEconomicValue(details: EconomicValueDetails): number {
  if (details.mode === 'direct') {
    return details.directValue || 0;
  }

  let total = 0;

  // 1. 売上成果
  if (details.salesResult !== undefined) {
    total += details.salesResult;
  }

  // 2. コスト削減
  if (details.costReduction !== undefined) {
    total += details.costReduction;
  }

  // 3. 営業成果増加
  if (details.salesGrowth !== undefined) {
    total += details.salesGrowth;
  }

  // 4. 営業時間削減
  if (details.salesTimeReduction !== undefined) {
    total += details.salesTimeReduction;
  }

  // 5. 顧客体験向上
  if (details.customerExperience?.value !== undefined) {
    total += details.customerExperience.value;
  }

  // 6. 営業活動の質向上
  if (details.salesQuality?.value !== undefined) {
    total += details.salesQuality.value;
  }

  // 7. ミス・クレーム削減
  if (details.mistakeReduction !== undefined) {
    total += details.mistakeReduction;
  }

  // 8. リードタイム削減
  if (details.leadTimeReduction?.value !== undefined) {
    total += details.leadTimeReduction.value;
  }

  // 9. マネジメント・組織の意思決定の質向上
  if (details.managementQuality?.value !== undefined) {
    total += details.managementQuality.value;
  }

  return total;
}

// バリデーション関数
function validateEconomicValueDetails(body: unknown): { valid: boolean; error?: string; details?: EconomicValueDetails } {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: '経済価値詳細が必要です' };
  }

  const data = body as Record<string, unknown>;

  // モードのバリデーション
  if (!data.mode || !VALID_MODES.includes(data.mode as EconomicValueMode)) {
    return { valid: false, error: '有効なモード（calculation または direct）を指定してください' };
  }

  const mode = data.mode as EconomicValueMode;

  if (mode === 'direct') {
    // 直接入力モードの場合
    if (data.directValue === undefined || typeof data.directValue !== 'number' || data.directValue < 0) {
      return { valid: false, error: '直接入力モードでは、0以上の数値を指定してください' };
    }

    return {
      valid: true,
      details: {
        mode: 'direct',
        directValue: data.directValue,
      },
    };
  }

  // 計算モードの場合
  const details: EconomicValueDetails = { mode: 'calculation' };

  // 1. 売上成果（オプション）
  if (data.salesResult !== undefined) {
    if (typeof data.salesResult !== 'number' || data.salesResult < 0) {
      return { valid: false, error: '売上成果は0以上の数値を指定してください' };
    }
    details.salesResult = data.salesResult;
  }

  // 2. コスト削減（オプション）
  if (data.costReduction !== undefined) {
    if (typeof data.costReduction !== 'number' || data.costReduction < 0) {
      return { valid: false, error: 'コスト削減は0以上の数値を指定してください' };
    }
    details.costReduction = data.costReduction;
  }

  // 3. 営業成果増加（オプション）
  if (data.salesGrowth !== undefined) {
    if (typeof data.salesGrowth !== 'number' || data.salesGrowth < 0) {
      return { valid: false, error: '営業成果増加は0以上の数値を指定してください' };
    }
    details.salesGrowth = data.salesGrowth;
  }

  // 4. 営業時間削減（オプション）
  if (data.salesTimeReduction !== undefined) {
    if (typeof data.salesTimeReduction !== 'number' || data.salesTimeReduction < 0) {
      return { valid: false, error: '営業時間削減は0以上の数値を指定してください' };
    }
    details.salesTimeReduction = data.salesTimeReduction;
  }

  // 5. 顧客体験向上（オプション）
  if (data.customerExperience !== undefined) {
    const ce = data.customerExperience as Record<string, unknown>;
    if (!ce.projectScale || !VALID_PROJECT_SCALES.includes(ce.projectScale as ProjectScale)) {
      return { valid: false, error: '顧客体験向上には有効なプロジェクト規模を指定してください' };
    }
    if (typeof ce.value !== 'number' || ce.value < 0) {
      return { valid: false, error: '顧客体験向上の値は0以上の数値を指定してください' };
    }
    details.customerExperience = {
      projectScale: ce.projectScale as ProjectScale,
      value: ce.value,
    };
  }

  // 6. 営業活動の質向上（オプション）
  if (data.salesQuality !== undefined) {
    const sq = data.salesQuality as Record<string, unknown>;
    if (!sq.targetScope || !VALID_TARGET_SCOPES.includes(sq.targetScope as TargetScope)) {
      return { valid: false, error: '営業活動の質向上には有効な対象範囲を指定してください' };
    }
    if (typeof sq.value !== 'number' || sq.value < 0) {
      return { valid: false, error: '営業活動の質向上の値は0以上の数値を指定してください' };
    }
    details.salesQuality = {
      targetScope: sq.targetScope as TargetScope,
      value: sq.value,
    };
  }

  // 7. ミス・クレーム削減（オプション）
  if (data.mistakeReduction !== undefined) {
    if (typeof data.mistakeReduction !== 'number' || data.mistakeReduction < 0) {
      return { valid: false, error: 'ミス・クレーム削減は0以上の数値を指定してください' };
    }
    details.mistakeReduction = data.mistakeReduction;
  }

  // 8. リードタイム削減（オプション）
  if (data.leadTimeReduction !== undefined) {
    const lt = data.leadTimeReduction as Record<string, unknown>;
    if (!lt.timeReductionRate || !VALID_TIME_REDUCTION_RATES.includes(lt.timeReductionRate as TimeReductionRate)) {
      return { valid: false, error: 'リードタイム削減には有効な時間削減率を指定してください' };
    }
    if (!lt.productScale || !VALID_PRODUCT_SCALES.includes(lt.productScale as ProductScale)) {
      return { valid: false, error: 'リードタイム削減には有効な商品規模を指定してください' };
    }
    if (typeof lt.value !== 'number' || lt.value < 0) {
      return { valid: false, error: 'リードタイム削減の値は0以上の数値を指定してください' };
    }
    details.leadTimeReduction = {
      timeReductionRate: lt.timeReductionRate as TimeReductionRate,
      productScale: lt.productScale as ProductScale,
      value: lt.value,
    };
  }

  // 9. マネジメント・組織の意思決定の質向上（オプション）
  if (data.managementQuality !== undefined) {
    const mq = data.managementQuality as Record<string, unknown>;
    if (!mq.projectScale || !VALID_PROJECT_SCALES.includes(mq.projectScale as ProjectScale)) {
      return { valid: false, error: 'マネジメント・組織の意思決定の質向上には有効なプロジェクト規模を指定してください' };
    }
    if (typeof mq.value !== 'number' || mq.value < 0) {
      return { valid: false, error: 'マネジメント・組織の意思決定の質向上の値は0以上の数値を指定してください' };
    }
    details.managementQuality = {
      projectScale: mq.projectScale as ProjectScale,
      value: mq.value,
    };
  }

  return { valid: true, details };
}

// PUT /api/projects/:id/economic-value - 経済価値算出の更新
export async function PUT(request: NextRequest, { params }: RouteParams) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  try {
    // 案件の存在確認
    const existingProject = await getProjectById(id);
    if (!existingProject) {
      return NextResponse.json({ error: '案件が見つかりません' }, { status: 404 });
    }

    const body = await request.json();

    // バリデーション
    const validation = validateEconomicValueDetails(body);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const details = validation.details!;
    const totalValue = calculateTotalEconomicValue(details);

    // プロジェクトを更新
    const project = await updateProject(id, {
      economicValue: totalValue,
      economicValueDetails: details,
    });

    if (!project) {
      return NextResponse.json({ error: '案件の更新に失敗しました' }, { status: 500 });
    }

    return NextResponse.json({ project, totalValue });
  } catch (error) {
    console.error('Failed to update economic value:', error);
    return NextResponse.json({ error: 'Failed to update economic value' }, { status: 500 });
  }
}

// GET /api/projects/:id/economic-value - 経済価値算出の取得
export async function GET(request: NextRequest, { params }: RouteParams) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  try {
    const project = await getProjectById(id);

    if (!project) {
      return NextResponse.json({ error: '案件が見つかりません' }, { status: 404 });
    }

    return NextResponse.json({
      economicValue: project.economicValue,
      economicValueDetails: project.economicValueDetails || null,
    });
  } catch (error) {
    console.error('Failed to fetch economic value:', error);
    return NextResponse.json({ error: 'Failed to fetch economic value' }, { status: 500 });
  }
}
