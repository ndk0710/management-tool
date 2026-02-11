'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button, StatusBadge, Loading, Error as ErrorComponent, Modal } from '@/components/ui';
import { FileList, FileUpload } from '@/components/features/files';
import { useProject } from '@/hooks/useProjects';
import { useFiles } from '@/hooks/useFiles';
import type { TechTag, Phase, FocusArea, RoleManMonths } from '@/types';

const techTagLabels: Record<TechTag, string> = {
  surrogate_model: 'サロゲートモデル',
  generative_ai: '生成AI',
  mathematical_optimization: '数理最適化',
  physical_ai: 'フィジカルAI',
};

const phaseLabels: Record<Phase, string> = {
  planning: '企画構想',
  poc: 'PoC',
  mvp: 'MVP',
  development: 'システム開発',
};

const focusAreaLabels: Record<FocusArea, string> = {
  C200: 'C200',
  D200: 'D200',
  S900: 'S900',
  x0_standard_service: 'X0標準サービス',
};

function formatDate(dateString?: string): string {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleString('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// 人月データから月のリストをソート済みで取得
function getSortedMonths(roleManMonths: RoleManMonths | undefined): string[] {
  if (!roleManMonths) return [];
  const months = Object.keys(roleManMonths.total || {});
  return months.sort((a, b) => a.localeCompare(b));
}

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { project, isLoading, error } = useProject(id);
  const { files, isLoading: isFilesLoading, refetch: refetchFiles, deleteFile } = useFiles(id);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleDelete = async () => {
    setIsDeleting(true);
    setDeleteError(null);

    try {
      const response = await fetch(`/api/projects/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || '案件の削除に失敗しました');
      }

      router.push('/projects');
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : '予期しないエラーが発生しました');
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loading size="lg" />
      </div>
    );
  }

  if (error) {
    return <ErrorComponent message={error} />;
  }

  if (!project) {
    return <ErrorComponent message="案件が見つかりません" />;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link href="/projects" className="text-gray-500 hover:text-gray-700">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
          <StatusBadge status={project.status} />
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/projects/${id}/economic-value`}>
            <Button variant="secondary">経済価値算出</Button>
          </Link>
          <Link href={`/projects/${id}/cost-score`}>
            <Button variant="secondary">コスト算出</Button>
          </Link>
          <Link href={`/projects/${id}/edit`}>
            <Button variant="secondary">編集</Button>
          </Link>
          <Button variant="danger" onClick={() => setIsDeleteModalOpen(true)}>
            削除
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <dl className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <dt className="text-sm font-medium text-gray-500">案件名</dt>
            <dd className="mt-1 text-lg text-gray-900">{project.name}</dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-gray-500">組織</dt>
            <dd className="mt-1 text-lg text-gray-900">{project.organization || '-'}</dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-gray-500">ステータス</dt>
            <dd className="mt-1">
              <StatusBadge status={project.status} />
            </dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-gray-500">フェーズ</dt>
            <dd className="mt-1 text-lg text-gray-900">
              {project.phase ? phaseLabels[project.phase] : '-'}
            </dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-gray-500">主担当</dt>
            <dd className="mt-1 text-lg text-gray-900">{project.assignee}</dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-gray-500">期日</dt>
            <dd className="mt-1 text-lg text-gray-900">{formatDate(project.dueDate)}</dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-gray-500">リリース時期</dt>
            <dd className="mt-1 text-lg text-gray-900">{project.releaseTiming || '-'}</dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-gray-500">重点技術タグ</dt>
            <dd className="mt-1 text-lg text-gray-900">
              {project.techTags ? techTagLabels[project.techTags] : '-'}
            </dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-gray-500">重点領域</dt>
            <dd className="mt-1 text-lg text-gray-900">
              {project.focusArea ? focusAreaLabels[project.focusArea] : '-'}
            </dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-gray-500">経済価値算出</dt>
            <dd className="mt-1 text-lg text-gray-900">
              {project.economicValue !== undefined
                ? `${project.economicValue.toLocaleString('ja-JP')} 万円/年`
                : '-'}
            </dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-gray-500">コスト算出</dt>
            <dd className="mt-1 text-lg text-gray-900">
              {project.costScore !== undefined ? `${project.costScore} 点` : '-'}
            </dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-gray-500">作成日時</dt>
            <dd className="mt-1 text-gray-900">{formatDateTime(project.createdAt)}</dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-gray-500">更新日時</dt>
            <dd className="mt-1 text-gray-900">{formatDateTime(project.updatedAt)}</dd>
          </div>
        </dl>
      </div>

      {/* 人月セクション */}
      {project.manMonths && project.phase && project.manMonths[project.phase] && (
        <div className="bg-white rounded-lg border border-gray-200 p-6 mt-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            人月（{phaseLabels[project.phase]}フェーズ）
          </h2>
          {(() => {
            const roleManMonths = project.manMonths[project.phase];
            const months = getSortedMonths(roleManMonths);
            if (months.length === 0) {
              return <p className="text-gray-500">人月データがありません</p>;
            }
            return (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        ロール
                      </th>
                      {months.map((month) => (
                        <th
                          key={month}
                          className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          {month}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    <tr>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">エンジニア</td>
                      {months.map((month) => (
                        <td key={month} className="px-4 py-3 text-sm text-gray-900 text-center">
                          {roleManMonths?.engineer[month]?.toFixed(1) || '-'}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">PM</td>
                      {months.map((month) => (
                        <td key={month} className="px-4 py-3 text-sm text-gray-900 text-center">
                          {roleManMonths?.pm[month]?.toFixed(1) || '-'}
                        </td>
                      ))}
                    </tr>
                    <tr className="bg-gray-50">
                      <td className="px-4 py-3 text-sm font-semibold text-gray-900">合計</td>
                      {months.map((month) => (
                        <td key={month} className="px-4 py-3 text-sm font-semibold text-gray-900 text-center">
                          {roleManMonths?.total[month]?.toFixed(1) || '-'}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            );
          })()}
        </div>
      )}

      {/* ファイル管理セクション */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mt-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">ファイル</h2>
        <div className="space-y-6">
          <FileUpload projectId={id} onUploadComplete={refetchFiles} />
          <FileList
            files={files}
            isLoading={isFilesLoading}
            onDelete={deleteFile}
            onRefresh={refetchFiles}
          />
        </div>
      </div>

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="案件を削除"
      >
        <div className="space-y-4">
          <p className="text-gray-700">
            案件「{project.name}」を削除しますか？この操作は取り消せません。
          </p>
          {deleteError && <ErrorComponent message={deleteError} />}
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => setIsDeleteModalOpen(false)}
              disabled={isDeleting}
            >
              キャンセル
            </Button>
            <Button variant="danger" onClick={handleDelete} disabled={isDeleting}>
              {isDeleting ? <Loading size="sm" /> : '削除'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
