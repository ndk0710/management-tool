'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { ResourceWithProject, ResourceRole, Phase, FocusArea } from '@/types';
import { updateWorkDays } from '@/hooks/useResources';

const roleLabels: Record<ResourceRole, string> = {
  engineer: 'エンジニア',
  pm: 'PM',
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

// 半期の月リストを取得
function getHalfYearMonths(year: number, isFirstHalf: boolean): string[] {
  if (isFirstHalf) {
    // 上期: 4月〜9月
    return [
      `${year}/04`,
      `${year}/05`,
      `${year}/06`,
      `${year}/07`,
      `${year}/08`,
      `${year}/09`,
    ];
  } else {
    // 下期: 10月〜3月
    return [
      `${year}/10`,
      `${year}/11`,
      `${year}/12`,
      `${year + 1}/01`,
      `${year + 1}/02`,
      `${year + 1}/03`,
    ];
  }
}

// 現在の半期を取得
function getCurrentHalfYear(): { year: number; isFirstHalf: boolean } {
  const now = new Date();
  const month = now.getMonth() + 1; // 1-12
  const year = now.getFullYear();

  if (month >= 4 && month <= 9) {
    return { year, isFirstHalf: true };
  } else if (month >= 10) {
    return { year, isFirstHalf: false };
  } else {
    // 1-3月は前年の下期
    return { year: year - 1, isFirstHalf: false };
  }
}

// 半期のラベルを取得
function getHalfYearLabel(year: number, isFirstHalf: boolean): string {
  if (isFirstHalf) {
    return `${year}年度 上期 (4月〜9月)`;
  } else {
    return `${year}年度 下期 (10月〜3月)`;
  }
}

// 半期オプションリストを生成（過去3期分）
function getHalfYearOptions(): { year: number; isFirstHalf: boolean; label: string }[] {
  const current = getCurrentHalfYear();
  const options = [];

  let year = current.year;
  let isFirstHalf = current.isFirstHalf;

  for (let i = 0; i < 4; i++) {
    options.push({
      year,
      isFirstHalf,
      label: getHalfYearLabel(year, isFirstHalf),
    });

    // 前の半期に戻る
    if (isFirstHalf) {
      year--;
      isFirstHalf = false;
    } else {
      isFirstHalf = true;
    }
  }

  return options;
}

interface EditingCell {
  resourceId: string;
  month: string;
}

interface ResourceTableProps {
  resources: ResourceWithProject[];
  sortColumn: string;
  sortDirection: 'asc' | 'desc';
  onSort: (column: string) => void;
  onEdit: (resource: ResourceWithProject) => void;
  onDelete: (resource: ResourceWithProject) => void;
  onRefresh: () => void;
  selectedHalfYear: { year: number; isFirstHalf: boolean };
}

export function ResourceTable({
  resources,
  sortColumn,
  sortDirection,
  onSort,
  onEdit,
  onDelete,
  onRefresh,
  selectedHalfYear,
}: ResourceTableProps) {
  const router = useRouter();
  const [editingCell, setEditingCell] = useState<EditingCell | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);

  const months = getHalfYearMonths(selectedHalfYear.year, selectedHalfYear.isFirstHalf);

  const handleCellClick = (resourceId: string, month: string, currentValue: number | undefined) => {
    setEditingCell({ resourceId, month });
    setEditValue(currentValue?.toString() || '');
  };

  const handleCellBlur = async () => {
    if (!editingCell) return;

    const days = parseInt(editValue, 10);
    if (!isNaN(days) && days >= 0 && days <= 31) {
      setIsSaving(true);
      const result = await updateWorkDays(editingCell.resourceId, editingCell.month, days);
      if (result.success) {
        onRefresh();
      }
      setIsSaving(false);
    }

    setEditingCell(null);
    setEditValue('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleCellBlur();
    } else if (e.key === 'Escape') {
      setEditingCell(null);
      setEditValue('');
    }
  };

  const renderSortIcon = (column: string) => {
    if (sortColumn !== column) {
      return <span className="ml-1 text-gray-400">↕</span>;
    }
    return <span className="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>;
  };

  const formatMonth = (month: string) => {
    const [, m] = month.split('/');
    return `${parseInt(m, 10)}月`;
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th
              className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              onClick={() => onSort('assignee')}
            >
              担当者 {renderSortIcon('assignee')}
            </th>
            <th
              className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              onClick={() => onSort('role')}
            >
              ロール {renderSortIcon('role')}
            </th>
            <th
              className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              onClick={() => onSort('projectName')}
            >
              案件名 {renderSortIcon('projectName')}
            </th>
            <th
              className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              onClick={() => onSort('focusArea')}
            >
              重点領域 {renderSortIcon('focusArea')}
            </th>
            <th
              className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              onClick={() => onSort('phase')}
            >
              フェーズ {renderSortIcon('phase')}
            </th>
            {months.map((month) => (
              <th
                key={month}
                className="px-2 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[60px]"
              >
                {formatMonth(month)}
              </th>
            ))}
            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
              操作
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {resources.length === 0 ? (
            <tr>
              <td colSpan={11 + months.length} className="px-4 py-8 text-center text-gray-500">
                リソースがありません
              </td>
            </tr>
          ) : (
            resources.map((resource) => (
              <tr key={resource.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                  {resource.assignee}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                  {roleLabels[resource.role]}
                </td>
                <td
                  className="px-4 py-3 whitespace-nowrap text-sm text-blue-600 hover:text-blue-800 cursor-pointer"
                  onClick={() => router.push(`/projects/${resource.projectId}`)}
                >
                  {resource.projectName}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                  {resource.focusArea ? focusAreaLabels[resource.focusArea as FocusArea] : '-'}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                  {resource.phase ? phaseLabels[resource.phase as Phase] : '-'}
                </td>
                {months.map((month) => {
                  const isEditing =
                    editingCell?.resourceId === resource.id && editingCell?.month === month;
                  const value = resource.workDays[month];

                  return (
                    <td
                      key={month}
                      className="px-2 py-3 text-center text-sm"
                      onClick={() => !isEditing && handleCellClick(resource.id, month, value)}
                    >
                      {isEditing ? (
                        <input
                          type="number"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onBlur={handleCellBlur}
                          onKeyDown={handleKeyDown}
                          disabled={isSaving}
                          min="0"
                          max="31"
                          className="w-12 px-1 py-0.5 text-center border border-blue-400 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                          autoFocus
                        />
                      ) : (
                        <span
                          className={`cursor-pointer hover:bg-blue-50 px-2 py-1 rounded ${
                            value ? 'text-gray-900' : 'text-gray-400'
                          }`}
                        >
                          {value ?? '-'}
                        </span>
                      )}
                    </td>
                  );
                })}
                <td className="px-4 py-3 whitespace-nowrap text-sm text-center">
                  <button
                    onClick={() => onEdit(resource)}
                    className="text-blue-600 hover:text-blue-800 mr-3"
                  >
                    編集
                  </button>
                  <button
                    onClick={() => onDelete(resource)}
                    className="text-red-600 hover:text-red-800"
                  >
                    削除
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export { getCurrentHalfYear, getHalfYearOptions, getHalfYearLabel };
