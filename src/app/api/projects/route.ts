import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import {
  getProjects,
  createProject,
  type ProjectFilter,
  type ProjectSort,
} from '@/lib/repositories/projectRepository';
import type {
  ProjectStatus,
  CreateProjectInput,
  Organization,
  ReleaseTiming,
  TechTag,
  Phase,
  FocusArea,
} from '@/types';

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

// GET /api/projects - 案件一覧取得
export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const searchParams = request.nextUrl.searchParams;

  // Parse filter parameters
  const filter: ProjectFilter = {};
  const status = searchParams.get('status');
  if (status && ['in_progress', 'completed', 'closed'].includes(status)) {
    filter.status = status as ProjectStatus;
  }

  const assignee = searchParams.get('assignee');
  if (assignee) {
    filter.assignee = assignee;
  }

  const organization = searchParams.get('organization');
  if (organization && VALID_ORGANIZATIONS.includes(organization as Organization)) {
    filter.organization = organization as Organization;
  }

  const phase = searchParams.get('phase');
  if (phase && VALID_PHASES.includes(phase as Phase)) {
    filter.phase = phase as Phase;
  }

  const releaseTiming = searchParams.get('releaseTiming');
  if (releaseTiming && VALID_RELEASE_TIMINGS.includes(releaseTiming as ReleaseTiming)) {
    filter.releaseTiming = releaseTiming as ReleaseTiming;
  }

  const techTags = searchParams.get('techTags');
  if (techTags && VALID_TECH_TAGS.includes(techTags as TechTag)) {
    filter.techTags = techTags as TechTag;
  }

  const focusArea = searchParams.get('focusArea');
  if (focusArea && VALID_FOCUS_AREAS.includes(focusArea as FocusArea)) {
    filter.focusArea = focusArea as FocusArea;
  }

  // 完了案件のみ表示（デフォルトtrue、?onlyComplete=falseで未完了も含む）
  const onlyComplete = searchParams.get('onlyComplete');
  filter.onlyComplete = onlyComplete !== 'false';

  // Parse sort parameters
  let sort: ProjectSort | undefined;
  const sortField = searchParams.get('sortField');
  const sortDirection = searchParams.get('sortDirection');
  if (
    sortField &&
    ['name', 'organization', 'status', 'phase', 'assignee', 'dueDate', 'releaseTiming', 'techTags', 'focusArea', 'economicValue', 'costScore', 'createdAt', 'updatedAt'].includes(sortField)
  ) {
    sort = {
      field: sortField as keyof import('@/types').Project,
      direction: sortDirection === 'asc' ? 'asc' : 'desc',
    };
  }

  // Parse pagination parameters
  const limit = parseInt(searchParams.get('limit') || '50', 10);
  const offset = parseInt(searchParams.get('offset') || '0', 10);

  try {
    const projects = await getProjects({
      filter,
      sort,
      limit,
      offset,
    });

    return NextResponse.json({ projects });
  } catch (error) {
    console.error('Failed to fetch projects:', error);
    return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 });
  }
}

// POST /api/projects - 案件作成
export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();

    // Validate required fields
    if (!body.name || typeof body.name !== 'string' || body.name.trim() === '') {
      return NextResponse.json({ error: '案件名は必須です' }, { status: 400 });
    }

    if (!body.status || !['in_progress', 'completed', 'closed'].includes(body.status)) {
      return NextResponse.json({ error: '有効なステータスを指定してください' }, { status: 400 });
    }

    if (!body.assignee || typeof body.assignee !== 'string' || body.assignee.trim() === '') {
      return NextResponse.json({ error: '主担当は必須です' }, { status: 400 });
    }

    if (!body.organization || !VALID_ORGANIZATIONS.includes(body.organization)) {
      return NextResponse.json({ error: '有効な組織を指定してください' }, { status: 400 });
    }

    if (!body.phase || !VALID_PHASES.includes(body.phase)) {
      return NextResponse.json({ error: '有効なフェーズを指定してください' }, { status: 400 });
    }

    if (!body.releaseTiming || !VALID_RELEASE_TIMINGS.includes(body.releaseTiming)) {
      return NextResponse.json({ error: '有効なリリース時期を指定してください' }, { status: 400 });
    }

    if (body.techTags !== undefined && body.techTags !== null && !VALID_TECH_TAGS.includes(body.techTags)) {
      return NextResponse.json({ error: '有効な重点技術タグを指定してください' }, { status: 400 });
    }

    if (body.focusArea !== undefined && body.focusArea !== null && !VALID_FOCUS_AREAS.includes(body.focusArea)) {
      return NextResponse.json({ error: '有効な重点領域を指定してください' }, { status: 400 });
    }

    const input: CreateProjectInput = {
      name: body.name.trim(),
      organization: body.organization,
      status: body.status,
      phase: body.phase,
      assignee: body.assignee.trim(),
      dueDate: body.dueDate || undefined,
      releaseTiming: body.releaseTiming,
      techTags: body.techTags || undefined,
      focusArea: body.focusArea || undefined,
    };

    const project = await createProject(input);

    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    console.error('Failed to create project:', error);
    return NextResponse.json({ error: 'Failed to create project' }, { status: 500 });
  }
}
