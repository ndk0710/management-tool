import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import {
  getResourceById,
  updateResource,
  updateWorkDays,
  deleteResource,
  recalculateProjectManMonths,
} from '@/lib/repositories/resourceRepository';
import type { ResourceRole, UpdateResourceInput } from '@/types';

const VALID_ROLES: ResourceRole[] = ['engineer', 'pm'];

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/resources/:id - リソース詳細取得
export async function GET(request: NextRequest, { params }: RouteParams) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  try {
    const resource = await getResourceById(id);

    if (!resource) {
      return NextResponse.json({ error: 'リソースが見つかりません' }, { status: 404 });
    }

    return NextResponse.json({ resource });
  } catch (error) {
    console.error('Failed to fetch resource:', error);
    return NextResponse.json({ error: 'Failed to fetch resource' }, { status: 500 });
  }
}

// PUT /api/resources/:id - リソース更新
export async function PUT(request: NextRequest, { params }: RouteParams) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  try {
    const body = await request.json();

    // Check if this is a workDays update
    if (body.month !== undefined && body.days !== undefined) {
      // Validate month format (YYYY/MM)
      if (!/^\d{4}\/\d{2}$/.test(body.month)) {
        return NextResponse.json(
          { error: '月は YYYY/MM 形式で指定してください' },
          { status: 400 }
        );
      }

      // Validate days
      if (typeof body.days !== 'number' || body.days < 0 || body.days > 31) {
        return NextResponse.json({ error: '稼働日数は0〜31の範囲で指定してください' }, { status: 400 });
      }

      const resource = await updateWorkDays(id, body.month, body.days);

      if (!resource) {
        return NextResponse.json({ error: 'リソースが見つかりません' }, { status: 404 });
      }

      // Recalculate project's man-months
      await recalculateProjectManMonths(resource.projectId);

      return NextResponse.json({ resource });
    }

    // Regular resource update
    // Get current resource to check if projectId is changing
    const currentResource = await getResourceById(id);
    if (!currentResource) {
      return NextResponse.json({ error: 'リソースが見つかりません' }, { status: 404 });
    }

    const input: UpdateResourceInput = {};

    if (body.assignee !== undefined) {
      if (typeof body.assignee !== 'string' || body.assignee.trim() === '') {
        return NextResponse.json({ error: '担当者名は空にできません' }, { status: 400 });
      }
      input.assignee = body.assignee.trim();
    }

    if (body.role !== undefined) {
      if (!VALID_ROLES.includes(body.role)) {
        return NextResponse.json({ error: '有効なロールを指定してください' }, { status: 400 });
      }
      input.role = body.role;
    }

    if (body.projectId !== undefined) {
      if (typeof body.projectId !== 'string') {
        return NextResponse.json({ error: '有効な案件を指定してください' }, { status: 400 });
      }
      input.projectId = body.projectId;
    }

    if (body.workDays !== undefined) {
      input.workDays = body.workDays;
    }

    const resource = await updateResource(id, input);

    if (!resource) {
      return NextResponse.json({ error: 'リソースの更新に失敗しました' }, { status: 500 });
    }

    // Recalculate project's man-months
    // If projectId changed, recalculate for both old and new project
    if (input.projectId && input.projectId !== currentResource.projectId) {
      await recalculateProjectManMonths(currentResource.projectId);
      await recalculateProjectManMonths(input.projectId);
    } else {
      await recalculateProjectManMonths(resource.projectId);
    }

    return NextResponse.json({ resource });
  } catch (error) {
    console.error('Failed to update resource:', error);
    return NextResponse.json({ error: 'Failed to update resource' }, { status: 500 });
  }
}

// DELETE /api/resources/:id - リソース削除
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  try {
    // Get resource before deletion to know which project to recalculate
    const resource = await getResourceById(id);
    if (!resource) {
      return NextResponse.json({ error: 'リソースが見つかりません' }, { status: 404 });
    }

    const deleted = await deleteResource(id);

    if (!deleted) {
      return NextResponse.json({ error: 'リソースの削除に失敗しました' }, { status: 500 });
    }

    // Recalculate project's man-months
    await recalculateProjectManMonths(resource.projectId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete resource:', error);
    return NextResponse.json({ error: 'Failed to delete resource' }, { status: 500 });
  }
}
