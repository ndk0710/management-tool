'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Project, ProjectStatus, Organization, ReleaseTiming, TechTag, Phase, FocusArea } from '@/types';

interface UseProjectsOptions {
  status?: ProjectStatus | '';
  organization?: Organization | '';
  phase?: Phase | '';
  assignee?: string;
  releaseTiming?: ReleaseTiming | '';
  techTags?: TechTag | '';
  focusArea?: FocusArea | '';
  onlyComplete?: boolean;
  sortField?: string;
  sortDirection?: 'asc' | 'desc';
}

interface UseProjectsResult {
  projects: Project[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useProjects(options: UseProjectsOptions = {}): UseProjectsResult {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProjects = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();

      if (options.status) {
        params.append('status', options.status);
      }
      if (options.organization) {
        params.append('organization', options.organization);
      }
      if (options.phase) {
        params.append('phase', options.phase);
      }
      if (options.assignee) {
        params.append('assignee', options.assignee);
      }
      if (options.releaseTiming) {
        params.append('releaseTiming', options.releaseTiming);
      }
      if (options.techTags) {
        params.append('techTags', options.techTags);
      }
      if (options.focusArea) {
        params.append('focusArea', options.focusArea);
      }
      if (options.onlyComplete === false) {
        params.append('onlyComplete', 'false');
      }
      if (options.sortField) {
        params.append('sortField', options.sortField);
        params.append('sortDirection', options.sortDirection || 'desc');
      }

      const response = await fetch(`/api/projects?${params.toString()}`);

      if (!response.ok) {
        throw new Error('案件の取得に失敗しました');
      }

      const data = await response.json();
      setProjects(data.projects);
    } catch (err) {
      setError(err instanceof Error ? err.message : '予期しないエラーが発生しました');
    } finally {
      setIsLoading(false);
    }
  }, [
    options.status,
    options.organization,
    options.phase,
    options.assignee,
    options.releaseTiming,
    options.techTags,
    options.focusArea,
    options.onlyComplete,
    options.sortField,
    options.sortDirection,
  ]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  return { projects, isLoading, error, refetch: fetchProjects };
}

interface UseProjectResult {
  project: Project | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useProject(id: string): UseProjectResult {
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProject = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/projects/${id}`);

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('案件が見つかりません');
        }
        throw new Error('案件の取得に失敗しました');
      }

      const data = await response.json();
      setProject(data.project);
    } catch (err) {
      setError(err instanceof Error ? err.message : '予期しないエラーが発生しました');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  return { project, isLoading, error, refetch: fetchProject };
}
