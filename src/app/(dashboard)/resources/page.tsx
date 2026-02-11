'use client';

import { useState, useMemo } from 'react';
import { Button, Loading, Error as ErrorComponent, Modal } from '@/components/ui';
import {
  ResourceTable,
  ResourceFilters,
  ResourceForm,
  getCurrentHalfYear,
  getHalfYearOptions,
} from '@/components/features/resources';
import { useResources } from '@/hooks/useResources';
import type { ResourceWithProject, ResourceRole, Phase, FocusArea } from '@/types';

export default function ResourcesPage() {
  // Filters（詳細テーブル用）
  const [roleFilter, setRoleFilter] = useState<ResourceRole | ''>('');
  const [focusAreaFilter, setFocusAreaFilter] = useState<FocusArea | ''>('');
  const [phaseFilter, setPhaseFilter] = useState<Phase | ''>('');

  // Sort
  const [sortColumn, setSortColumn] = useState('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Half year selection
  const [selectedHalfYear, setSelectedHalfYear] = useState(getCurrentHalfYear());

  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingResource, setEditingResource] = useState<ResourceWithProject | null>(null);
  const [deletingResource, setDeletingResource] = useState<ResourceWithProject | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Fetch all resources（フィルタなしで全件取得）
  const { resources: allResources, isLoading, error, refetch } = useResources({
    sortField: sortColumn,
    sortDirection,
  });

  // 詳細テーブル用にクライアントサイドでフィルタリング
  const filteredResources = useMemo(() => {
    return allResources.filter((resource) => {
      if (roleFilter && resource.role !== roleFilter) return false;
      if (focusAreaFilter && resource.focusArea !== focusAreaFilter) return false;
      if (phaseFilter && resource.phase !== phaseFilter) return false;
      return true;
    });
  }, [allResources, roleFilter, focusAreaFilter, phaseFilter]);

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const handleCreate = async (data: { assignee: string; role: ResourceRole; projectId: string }) => {
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/resources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'リソースの作成に失敗しました');
      }

      setIsCreateModalOpen(false);
      refetch();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = async (data: { assignee: string; role: ResourceRole; projectId: string }) => {
    if (!editingResource) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/resources/${editingResource.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'リソースの更新に失敗しました');
      }

      setEditingResource(null);
      refetch();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingResource) return;

    setIsSubmitting(true);
    setDeleteError(null);

    try {
      const response = await fetch(`/api/resources/${deletingResource.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'リソースの削除に失敗しました');
      }

      setDeletingResource(null);
      refetch();
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : '削除に失敗しました');
    } finally {
      setIsSubmitting(false);
    }
  };

  const halfYearOptions = getHalfYearOptions();

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <h1 className="text-2xl font-bold text-gray-900">リソース詳細</h1>
        <Button onClick={() => setIsCreateModalOpen(true)}>新規作成</Button>
      </div>

      {/* 半期選択 */}
      <div className="flex items-center gap-4 mb-4 flex-shrink-0">
        <label className="text-sm font-medium text-gray-700">表示期間:</label>
        <select
          value={`${selectedHalfYear.year}-${selectedHalfYear.isFirstHalf ? '1' : '2'}`}
          onChange={(e) => {
            const [year, half] = e.target.value.split('-');
            setSelectedHalfYear({ year: parseInt(year, 10), isFirstHalf: half === '1' });
          }}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {halfYearOptions.map((opt) => (
            <option key={`${opt.year}-${opt.isFirstHalf ? '1' : '2'}`} value={`${opt.year}-${opt.isFirstHalf ? '1' : '2'}`}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loading size="lg" />
        </div>
      ) : error ? (
        <ErrorComponent message={error} />
      ) : (
        <div className="flex-1 min-h-0 bg-white rounded-lg border border-gray-200 p-4 flex flex-col">
          {/* フィルタ */}
          <div className="flex-shrink-0">
            <ResourceFilters
              role={roleFilter}
              onRoleChange={setRoleFilter}
              focusArea={focusAreaFilter}
              onFocusAreaChange={setFocusAreaFilter}
              phase={phaseFilter}
              onPhaseChange={setPhaseFilter}
            />
          </div>

          {/* テーブル */}
          <div className="flex-1 overflow-auto min-h-0">
            <ResourceTable
              resources={filteredResources}
              sortColumn={sortColumn}
              sortDirection={sortDirection}
              onSort={handleSort}
              onEdit={setEditingResource}
              onDelete={setDeletingResource}
              onRefresh={refetch}
              selectedHalfYear={selectedHalfYear}
            />
          </div>
        </div>
      )}

      {/* 新規作成モーダル */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="リソース作成"
      >
        <ResourceForm
          onSubmit={handleCreate}
          onCancel={() => setIsCreateModalOpen(false)}
          isSubmitting={isSubmitting}
        />
      </Modal>

      {/* 編集モーダル */}
      <Modal
        isOpen={!!editingResource}
        onClose={() => setEditingResource(null)}
        title="リソース編集"
      >
        {editingResource && (
          <ResourceForm
            resource={editingResource}
            onSubmit={handleEdit}
            onCancel={() => setEditingResource(null)}
            isSubmitting={isSubmitting}
          />
        )}
      </Modal>

      {/* 削除確認モーダル */}
      <Modal
        isOpen={!!deletingResource}
        onClose={() => setDeletingResource(null)}
        title="リソース削除"
      >
        <div className="space-y-4">
          <p className="text-gray-700">
            「{deletingResource?.assignee}」（{deletingResource?.projectName}）を削除しますか？
            <br />
            この操作は取り消せません。
          </p>
          {deleteError && <ErrorComponent message={deleteError} />}
          <div className="flex justify-end gap-3">
            <Button
              variant="secondary"
              onClick={() => setDeletingResource(null)}
              disabled={isSubmitting}
            >
              キャンセル
            </Button>
            <Button variant="danger" onClick={handleDelete} disabled={isSubmitting}>
              {isSubmitting ? <Loading size="sm" /> : '削除'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
