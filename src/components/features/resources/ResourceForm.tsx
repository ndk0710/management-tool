'use client';

import { useState, useEffect } from 'react';
import { Input, Select, Button, Loading, Error as ErrorComponent } from '@/components/ui';
import type { ResourceWithProject, ResourceRole } from '@/types';
import { useCompleteProjects } from '@/hooks/useResources';

const roleOptions = [
  { value: 'engineer', label: 'エンジニア' },
  { value: 'pm', label: 'PM' },
];

interface ResourceFormProps {
  resource?: ResourceWithProject;
  onSubmit: (data: { assignee: string; role: ResourceRole; projectId: string }) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
}

export function ResourceForm({ resource, onSubmit, onCancel, isSubmitting }: ResourceFormProps) {
  const { projects, isLoading: isLoadingProjects, error: projectsError } = useCompleteProjects();
  const [assignee, setAssignee] = useState(resource?.assignee || '');
  const [role, setRole] = useState<ResourceRole>(resource?.role || 'engineer');
  const [projectId, setProjectId] = useState(resource?.projectId || '');
  const [error, setError] = useState<string | null>(null);

  // 案件選択オプションを生成
  const projectOptions = [
    { value: '', label: '案件を選択' },
    ...projects.map((p) => ({ value: p.id, label: p.name })),
  ];

  // 既存リソースの場合、案件が削除されている可能性があるのでリストに追加
  useEffect(() => {
    if (resource && resource.projectId && !projects.find((p) => p.id === resource.projectId)) {
      // 案件がリストにない場合は現在の案件名を追加（編集時の表示用）
    }
  }, [resource, projects]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!assignee.trim()) {
      setError('担当者名を入力してください');
      return;
    }

    if (!projectId) {
      setError('案件を選択してください');
      return;
    }

    try {
      await onSubmit({ assignee: assignee.trim(), role, projectId });
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存に失敗しました');
    }
  };

  if (isLoadingProjects) {
    return (
      <div className="flex justify-center py-8">
        <Loading size="md" />
      </div>
    );
  }

  if (projectsError) {
    return <ErrorComponent message={projectsError} />;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <ErrorComponent message={error} />}

      <Input
        label="担当者名"
        value={assignee}
        onChange={(e) => setAssignee(e.target.value)}
        placeholder="担当者名を入力"
        required
      />

      <Select
        label="ロール"
        value={role}
        onChange={(e) => setRole(e.target.value as ResourceRole)}
        options={roleOptions}
        required
      />

      <Select
        label="案件"
        value={projectId}
        onChange={(e) => setProjectId(e.target.value)}
        options={projectOptions}
        required
      />

      {projectId && projects.find((p) => p.id === projectId) && (
        <p className="text-sm text-gray-500">
          ※ 重点領域・フェーズは選択した案件から自動設定されます
        </p>
      )}

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          キャンセル
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <Loading size="sm" /> : resource ? '更新' : '作成'}
        </Button>
      </div>
    </form>
  );
}
