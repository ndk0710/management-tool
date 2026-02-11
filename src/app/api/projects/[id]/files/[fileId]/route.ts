import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getProjectById } from '@/lib/repositories/projectRepository';
import { getFileById, deleteFile, getFileDownloadUrl } from '@/lib/repositories/fileRepository';

interface RouteParams {
  params: Promise<{ id: string; fileId: string }>;
}

// GET /api/projects/:id/files/:fileId - ファイル詳細取得（ダウンロードURL含む）
export async function GET(request: NextRequest, { params }: RouteParams) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id: projectId, fileId } = await params;

  try {
    // Verify project exists
    const project = await getProjectById(projectId);
    if (!project) {
      return NextResponse.json({ error: '案件が見つかりません' }, { status: 404 });
    }

    const file = await getFileById(fileId);
    if (!file) {
      return NextResponse.json({ error: 'ファイルが見つかりません' }, { status: 404 });
    }

    // Verify file belongs to the project
    if (file.projectId !== projectId) {
      return NextResponse.json({ error: 'ファイルが見つかりません' }, { status: 404 });
    }

    const downloadUrl = await getFileDownloadUrl(fileId);

    return NextResponse.json({
      file: {
        ...file,
        downloadUrl,
      },
    });
  } catch (error) {
    console.error('Failed to fetch file:', error);
    return NextResponse.json({ error: 'Failed to fetch file' }, { status: 500 });
  }
}

// DELETE /api/projects/:id/files/:fileId - ファイル削除
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id: projectId, fileId } = await params;

  try {
    // Verify project exists
    const project = await getProjectById(projectId);
    if (!project) {
      return NextResponse.json({ error: '案件が見つかりません' }, { status: 404 });
    }

    const file = await getFileById(fileId);
    if (!file) {
      return NextResponse.json({ error: 'ファイルが見つかりません' }, { status: 404 });
    }

    // Verify file belongs to the project
    if (file.projectId !== projectId) {
      return NextResponse.json({ error: 'ファイルが見つかりません' }, { status: 404 });
    }

    const deleted = await deleteFile(fileId);
    if (!deleted) {
      return NextResponse.json({ error: 'ファイルの削除に失敗しました' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete file:', error);
    return NextResponse.json({ error: 'Failed to delete file' }, { status: 500 });
  }
}
