import { NextRequest, NextResponse } from 'next/server';
import { getProjectById, updateProject } from '@/lib/repositories/projectRepository';
import type { CostScoreDetails } from '@/types';

// カテゴリ別スコア算出: 0~1個=0点, 2個=1点, 3個以上=2点
function calculateCategoryScore(checkCount: number): number {
  if (checkCount <= 1) return 0;
  if (checkCount === 2) return 1;
  return 2;
}

// チェック項目の数をカウント
function countChecked(items: Record<string, boolean>): number {
  return Object.values(items).filter(Boolean).length;
}

// 合計スコアを算出
function calculateTotalScore(details: CostScoreDetails): number {
  return (
    details.categoryScores.valueUncertainty +
    details.categoryScores.technicalUncertainty +
    details.categoryScores.organizationalLoad
  );
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const project = await getProjectById(id);

    if (!project) {
      return NextResponse.json({ error: '案件が見つかりません' }, { status: 404 });
    }

    return NextResponse.json({
      costScore: project.costScore,
      costScoreDetails: project.costScoreDetails,
    });
  } catch (error) {
    console.error('Error fetching cost score:', error);
    return NextResponse.json({ error: 'コスト算出の取得に失敗しました' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // 案件の存在確認
    const project = await getProjectById(id);
    if (!project) {
      return NextResponse.json({ error: '案件が見つかりません' }, { status: 404 });
    }

    // リクエストボディのバリデーション
    const { valueUncertainty, technicalUncertainty, organizationalLoad } = body;

    if (!valueUncertainty || !technicalUncertainty || !organizationalLoad) {
      return NextResponse.json(
        { error: '全てのカテゴリのデータが必要です' },
        { status: 400 }
      );
    }

    // 各カテゴリのチェック数をカウントしてスコア算出
    const valueCount = countChecked(valueUncertainty);
    const techCount = countChecked(technicalUncertainty);
    const orgCount = countChecked(organizationalLoad);

    const categoryScores = {
      valueUncertainty: calculateCategoryScore(valueCount),
      technicalUncertainty: calculateCategoryScore(techCount),
      organizationalLoad: calculateCategoryScore(orgCount),
    };

    const costScoreDetails: CostScoreDetails = {
      valueUncertainty,
      technicalUncertainty,
      organizationalLoad,
      categoryScores,
    };

    const totalScore = calculateTotalScore(costScoreDetails);

    // 更新
    const updatedProject = await updateProject(id, {
      costScore: totalScore,
      costScoreDetails,
    });

    if (!updatedProject) {
      return NextResponse.json({ error: '更新に失敗しました' }, { status: 500 });
    }

    return NextResponse.json({
      costScore: totalScore,
      costScoreDetails,
      categoryScores,
    });
  } catch (error) {
    console.error('Error updating cost score:', error);
    return NextResponse.json({ error: 'コスト算出の更新に失敗しました' }, { status: 500 });
  }
}
