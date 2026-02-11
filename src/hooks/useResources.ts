'use client';

import { useState, useEffect, useCallback } from 'react';
import type { ResourceWithProject, ResourceRole, Phase, FocusArea } from '@/types';

interface UseResourcesOptions {
  role?: ResourceRole | '';
  focusArea?: FocusArea | '';
  phase?: Phase | '';
  assignee?: string;
  sortField?: string;
  sortDirection?: 'asc' | 'desc';
}

interface UseResourcesResult {
  resources: ResourceWithProject[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useResources(options: UseResourcesOptions = {}): UseResourcesResult {
  const [resources, setResources] = useState<ResourceWithProject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchResources = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();

      if (options.role) {
        params.append('role', options.role);
      }
      if (options.focusArea) {
        params.append('focusArea', options.focusArea);
      }
      if (options.phase) {
        params.append('phase', options.phase);
      }
      if (options.assignee) {
        params.append('assignee', options.assignee);
      }
      if (options.sortField) {
        params.append('sortField', options.sortField);
        params.append('sortDirection', options.sortDirection || 'desc');
      }

      const response = await fetch(`/api/resources?${params.toString()}`);

      if (!response.ok) {
        throw new Error('リソースの取得に失敗しました');
      }

      const data = await response.json();
      setResources(data.resources);
    } catch (err) {
      setError(err instanceof Error ? err.message : '予期しないエラーが発生しました');
    } finally {
      setIsLoading(false);
    }
  }, [options.role, options.focusArea, options.phase, options.assignee, options.sortField, options.sortDirection]);

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  return { resources, isLoading, error, refetch: fetchResources };
}

interface UseResourceResult {
  resource: ResourceWithProject | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useResource(id: string): UseResourceResult {
  const [resource, setResource] = useState<ResourceWithProject | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchResource = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/resources/${id}`);

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('リソースが見つかりません');
        }
        throw new Error('リソースの取得に失敗しました');
      }

      const data = await response.json();
      setResource(data.resource);
    } catch (err) {
      setError(err instanceof Error ? err.message : '予期しないエラーが発生しました');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchResource();
  }, [fetchResource]);

  return { resource, isLoading, error, refetch: fetchResource };
}

// 完了済み案件一覧取得（リソース作成用）
interface UseCompleteProjectsResult {
  projects: { id: string; name: string }[];
  isLoading: boolean;
  error: string | null;
}

export function useCompleteProjects(): UseCompleteProjectsResult {
  const [projects, setProjects] = useState<{ id: string; name: string }[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await fetch('/api/resources?completeProjects=true');

        if (!response.ok) {
          throw new Error('案件一覧の取得に失敗しました');
        }

        const data = await response.json();
        setProjects(data.projects);
      } catch (err) {
        setError(err instanceof Error ? err.message : '予期しないエラーが発生しました');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProjects();
  }, []);

  return { projects, isLoading, error };
}

// 稼働日更新
export async function updateWorkDays(
  resourceId: string,
  month: string,
  days: number
): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch(`/api/resources/${resourceId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ month, days }),
    });

    if (!response.ok) {
      const data = await response.json();
      return { success: false, error: data.error || '更新に失敗しました' };
    }

    return { success: true };
  } catch {
    return { success: false, error: '予期しないエラーが発生しました' };
  }
}
