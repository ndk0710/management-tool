import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getProjectById, updateProject, deleteProject } from '@/lib/repositories/projectRepository';
import type { UpdateProjectInput, Organization, ReleaseTiming, TechTag, Phase, FocusArea } from '@/types';

const VALID_ORGANIZATIONS: Organization[] = ['X5', 'X7', 'X9'];
const VALID_PHASES: Phase[] = ['planning', 'poc', 'mvp', 'development'];
const VALID_RELEASE_TIMINGS: ReleaseTiming[] = [
  '26FQ1', '26FQ2', '26FQ3', '26FQ4',
  '27FQ1', '27FQ2', '27FQ3', '27FQ4',
];
const VALID_TECH_TAGS: TechTag[] = [
  'surrogate_model', 'generative_ai', 'mathematical_optimization', 'physical_ai',
];
const VALID_FOCUS_AREAS: FocusArea[] = [
  'C200', 'D200', 'S900', 'x0_standard_service',
];

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/projects/:id - 案件詳細取得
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

    return NextResponse.json({ project });
  } catch (error) {
    console.error('Failed to fetch project:', error);
    return NextResponse.json({ error: 'Failed to fetch project' }, { status: 500 });
  }
}

// PUT /api/projects/:id - 案件更新
export async function PUT(request: NextRequest, { params }: RouteParams) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  try {
    const body = await request.json();

    // Validate fields if provided
    if (body.name !== undefined && (typeof body.name !== 'string' || body.name.trim() === '')) {
      return NextResponse.json({ error: '案件名は空にできません' }, { status: 400 });
    }

    if (
      body.status !== undefined &&
      !['in_progress', 'completed', 'closed'].includes(body.status)
    ) {
      return NextResponse.json({ error: '有効なステータスを指定してください' }, { status: 400 });
    }

    if (
      body.assignee !== undefined &&
      (typeof body.assignee !== 'string' || body.assignee.trim() === '')
    ) {
      return NextResponse.json({ error: '主担当は空にできません' }, { status: 400 });
    }

    if (
      body.organization !== undefined &&
      !VALID_ORGANIZATIONS.includes(body.organization)
    ) {
      return NextResponse.json({ error: '有効な組織を指定してください' }, { status: 400 });
    }

    if (
      body.phase !== undefined &&
      !VALID_PHASES.includes(body.phase)
    ) {
      return NextResponse.json({ error: '有効なフェーズを指定してください' }, { status: 400 });
    }

    if (
      body.releaseTiming !== undefined &&
      !VALID_RELEASE_TIMINGS.includes(body.releaseTiming)
    ) {
      return NextResponse.json({ error: '有効なリリース時期を指定してください' }, { status: 400 });
    }

    if (
      body.economicValue !== undefined &&
      (typeof body.economicValue !== 'number' || body.economicValue < 0)
    ) {
      return NextResponse.json({ error: '経済価値は0以上の数値を指定してください' }, { status: 400 });
    }

    if (
      body.techTags !== undefined &&
      body.techTags !== null &&
      !VALID_TECH_TAGS.includes(body.techTags)
    ) {
      return NextResponse.json({ error: '有効な重点技術タグを指定してください' }, { status: 400 });
    }

    if (
      body.focusArea !== undefined &&
      body.focusArea !== null &&
      !VALID_FOCUS_AREAS.includes(body.focusArea)
    ) {
      return NextResponse.json({ error: '有効な重点領域を指定してください' }, { status: 400 });
    }

    const input: UpdateProjectInput = {};
    if (body.name !== undefined) input.name = body.name.trim();
    if (body.organization !== undefined) input.organization = body.organization;
    if (body.status !== undefined) input.status = body.status;
    if (body.phase !== undefined) input.phase = body.phase;
    if (body.assignee !== undefined) input.assignee = body.assignee.trim();
    if (body.dueDate !== undefined) input.dueDate = body.dueDate || undefined;
    if (body.releaseTiming !== undefined) input.releaseTiming = body.releaseTiming;
    if (body.techTags !== undefined) input.techTags = body.techTags || undefined;
    if (body.focusArea !== undefined) input.focusArea = body.focusArea || undefined;
    if (body.economicValue !== undefined) input.economicValue = body.economicValue;

    if (Object.keys(input).length === 0) {
      return NextResponse.json({ error: '更新するフィールドがありません' }, { status: 400 });
    }

    const project = await updateProject(id, input);

    if (!project) {
      return NextResponse.json({ error: '案件が見つかりません' }, { status: 404 });
    }

    return NextResponse.json({ project });
  } catch (error) {
    console.error('Failed to update project:', error);
    return NextResponse.json({ error: 'Failed to update project' }, { status: 500 });
  }
}

// DELETE /api/projects/:id - 案件削除
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  try {
    const deleted = await deleteProject(id);

    if (!deleted) {
      return NextResponse.json({ error: '案件が見つかりません' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete project:', error);
    return NextResponse.json({ error: 'Failed to delete project' }, { status: 500 });
  }
}
