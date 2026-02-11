import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import {
  getResources,
  createResource,
  getCompleteProjects,
  recalculateProjectManMonths,
  type ResourceFilter,
  type ResourceSort,
} from '@/lib/repositories/resourceRepository';
import type { ResourceRole, CreateResourceInput, Phase, FocusArea } from '@/types';

const VALID_ROLES: ResourceRole[] = ['engineer', 'pm'];
const VALID_PHASES: Phase[] = ['planning', 'poc', 'mvp', 'development'];
const VALID_FOCUS_AREAS: FocusArea[] = ['C200', 'D200', 'S900', 'x0_standard_service'];

// GET /api/resources - リソース一覧取得
export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const searchParams = request.nextUrl.searchParams;

  // Check if requesting complete projects list
  if (searchParams.get('completeProjects') === 'true') {
    try {
      const projects = await getCompleteProjects();
      return NextResponse.json({ projects });
    } catch (error) {
      console.error('Failed to fetch complete projects:', error);
      return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 });
    }
  }

  // Parse filter parameters
  const filter: ResourceFilter = {};

  const role = searchParams.get('role');
  if (role && VALID_ROLES.includes(role as ResourceRole)) {
    filter.role = role as ResourceRole;
  }

  const projectId = searchParams.get('projectId');
  if (projectId) {
    filter.projectId = projectId;
  }

  const assignee = searchParams.get('assignee');
  if (assignee) {
    filter.assignee = assignee;
  }

  const focusArea = searchParams.get('focusArea');
  if (focusArea && VALID_FOCUS_AREAS.includes(focusArea as FocusArea)) {
    filter.focusArea = focusArea as FocusArea;
  }

  const phase = searchParams.get('phase');
  if (phase && VALID_PHASES.includes(phase as Phase)) {
    filter.phase = phase as Phase;
  }

  // Parse sort parameters
  let sort: ResourceSort | undefined;
  const sortField = searchParams.get('sortField');
  const sortDirection = searchParams.get('sortDirection');
  if (
    sortField &&
    ['assignee', 'role', 'projectName', 'focusArea', 'phase', 'createdAt', 'updatedAt'].includes(
      sortField
    )
  ) {
    sort = {
      field: sortField as ResourceSort['field'],
      direction: sortDirection === 'asc' ? 'asc' : 'desc',
    };
  }

  // Parse pagination parameters
  const limit = parseInt(searchParams.get('limit') || '100', 10);
  const offset = parseInt(searchParams.get('offset') || '0', 10);

  try {
    const resources = await getResources({
      filter,
      sort,
      limit,
      offset,
    });

    return NextResponse.json({ resources });
  } catch (error) {
    console.error('Failed to fetch resources:', error);
    return NextResponse.json({ error: 'Failed to fetch resources' }, { status: 500 });
  }
}

// POST /api/resources - リソース作成
export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();

    // Validate required fields
    if (!body.assignee || typeof body.assignee !== 'string' || body.assignee.trim() === '') {
      return NextResponse.json({ error: '担当者名は必須です' }, { status: 400 });
    }

    if (!body.role || !VALID_ROLES.includes(body.role)) {
      return NextResponse.json({ error: '有効なロールを指定してください' }, { status: 400 });
    }

    if (!body.projectId || typeof body.projectId !== 'string') {
      return NextResponse.json({ error: '案件を選択してください' }, { status: 400 });
    }

    const input: CreateResourceInput = {
      assignee: body.assignee.trim(),
      role: body.role,
      projectId: body.projectId,
      workDays: body.workDays || {},
    };

    const resource = await createResource(input);

    // Recalculate project's man-months
    await recalculateProjectManMonths(input.projectId);

    return NextResponse.json({ resource }, { status: 201 });
  } catch (error) {
    console.error('Failed to create resource:', error);
    return NextResponse.json({ error: 'Failed to create resource' }, { status: 500 });
  }
}
