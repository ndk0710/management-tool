import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getProjectById } from '@/lib/repositories/projectRepository';
import { getFilesByProjectId, createFileUpload, getFileDownloadUrl } from '@/lib/repositories/fileRepository';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/projects/:id/files - ファイル一覧取得
export async function GET(request: NextRequest, { params }: RouteParams) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id: projectId } = await params;

  try {
    // Verify project exists
    const project = await getProjectById(projectId);
    if (!project) {
      return NextResponse.json({ error: '案件が見つかりません' }, { status: 404 });
    }

    const files = await getFilesByProjectId(projectId);

    // Add download URLs to each file
    const filesWithUrls = await Promise.all(
      files.map(async (file) => ({
        ...file,
        downloadUrl: await getFileDownloadUrl(file.id),
      }))
    );

    return NextResponse.json({ files: filesWithUrls });
  } catch (error) {
    console.error('Failed to fetch files:', error);
    return NextResponse.json({ error: 'Failed to fetch files' }, { status: 500 });
  }
}

// POST /api/projects/:id/files - ファイルアップロード用URLの取得
export async function POST(request: NextRequest, { params }: RouteParams) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id: projectId } = await params;

  try {
    // Verify project exists
    const project = await getProjectById(projectId);
    if (!project) {
      return NextResponse.json({ error: '案件が見つかりません' }, { status: 404 });
    }

    const body = await request.json();

    // Validate input
    if (!body.fileName || typeof body.fileName !== 'string') {
      return NextResponse.json({ error: 'ファイル名は必須です' }, { status: 400 });
    }

    if (!body.contentType || typeof body.contentType !== 'string') {
      return NextResponse.json({ error: 'Content-Typeは必須です' }, { status: 400 });
    }

    if (!body.fileSize || typeof body.fileSize !== 'number' || body.fileSize <= 0) {
      return NextResponse.json({ error: 'ファイルサイズは必須です' }, { status: 400 });
    }

    // Max file size: 100MB
    const MAX_FILE_SIZE = 100 * 1024 * 1024;
    if (body.fileSize > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'ファイルサイズは100MB以下にしてください' }, { status: 400 });
    }

    const result = await createFileUpload(
      projectId,
      {
        fileName: body.fileName,
        contentType: body.contentType,
        fileSize: body.fileSize,
      },
      session.user.email || session.user.name || 'unknown'
    );

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error('Failed to create file upload:', error);
    return NextResponse.json({ error: 'Failed to create file upload' }, { status: 500 });
  }
}
