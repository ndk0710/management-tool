'use client';

import { useState } from 'react';
import { Button, Loading, Modal } from '@/components/ui';
import type { ProjectFile } from '@/types';

interface FileWithUrl extends ProjectFile {
  downloadUrl: string | null;
}

interface FileListProps {
  files: FileWithUrl[];
  isLoading: boolean;
  onDelete: (fileId: string) => Promise<void>;
  onRefresh: () => void;
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleString('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getFileIcon(contentType: string): string {
  if (contentType.startsWith('image/')) return '🖼️';
  if (contentType.startsWith('video/')) return '🎬';
  if (contentType.startsWith('audio/')) return '🎵';
  if (contentType === 'application/pdf') return '📄';
  if (contentType.includes('spreadsheet') || contentType.includes('excel')) return '📊';
  if (contentType.includes('document') || contentType.includes('word')) return '📝';
  if (contentType.includes('presentation') || contentType.includes('powerpoint')) return '📽️';
  if (contentType.includes('zip') || contentType.includes('compressed')) return '📦';
  return '📎';
}

export function FileList({ files, isLoading, onDelete, onRefresh }: FileListProps) {
  const [deletingFile, setDeletingFile] = useState<FileWithUrl | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!deletingFile) return;
    setIsDeleting(true);
    try {
      await onDelete(deletingFile.id);
      setDeletingFile(null);
      onRefresh();
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDownload = (file: FileWithUrl) => {
    if (file.downloadUrl) {
      window.open(file.downloadUrl, '_blank');
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loading size="md" />
      </div>
    );
  }

  if (files.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        ファイルがありません
      </div>
    );
  }

  return (
    <>
      <div className="divide-y divide-gray-200">
        {files.map((file) => (
          <div
            key={file.id}
            className="flex items-center justify-between py-3 hover:bg-gray-50 px-2 rounded"
          >
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <span className="text-2xl flex-shrink-0">{getFileIcon(file.contentType)}</span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {file.fileName}
                </p>
                <p className="text-xs text-gray-500">
                  {formatFileSize(file.fileSize)} • {formatDate(file.createdAt)} • {file.uploadedBy}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0 ml-4">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleDownload(file)}
                disabled={!file.downloadUrl}
              >
                ダウンロード
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => setDeletingFile(file)}
              >
                削除
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={!!deletingFile}
        onClose={() => setDeletingFile(null)}
        title="ファイルを削除"
      >
        <div className="space-y-4">
          <p className="text-gray-700">
            「{deletingFile?.fileName}」を削除しますか？この操作は取り消せません。
          </p>
          <div className="flex justify-end gap-3">
            <Button
              variant="secondary"
              onClick={() => setDeletingFile(null)}
              disabled={isDeleting}
            >
              キャンセル
            </Button>
            <Button
              variant="danger"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? <Loading size="sm" /> : '削除'}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
