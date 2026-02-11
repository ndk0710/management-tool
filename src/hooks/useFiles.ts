'use client';

import { useState, useEffect, useCallback } from 'react';
import type { ProjectFile } from '@/types';

interface FileWithUrl extends ProjectFile {
  downloadUrl: string | null;
}

interface UseFilesResult {
  files: FileWithUrl[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
  deleteFile: (fileId: string) => Promise<void>;
}

export function useFiles(projectId: string): UseFilesResult {
  const [files, setFiles] = useState<FileWithUrl[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFiles = useCallback(async () => {
    if (!projectId) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/projects/${projectId}/files`);

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to fetch files');
      }

      const data = await response.json();
      setFiles(data.files);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch files');
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  const deleteFile = useCallback(async (fileId: string) => {
    const response = await fetch(`/api/projects/${projectId}/files/${fileId}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || 'Failed to delete file');
    }
  }, [projectId]);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  return {
    files,
    isLoading,
    error,
    refetch: fetchFiles,
    deleteFile,
  };
}
