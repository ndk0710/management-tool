'use client';

import { useMemo, useState } from 'react';
import type { ResourceWithProject, ResourceRole } from '@/types';

const roleLabels: Record<ResourceRole | '', string> = {
  '': '全て',
  engineer: 'エンジニア',
  pm: 'PM',
};

// 半期の月リストを取得
function getHalfYearMonths(year: number, isFirstHalf: boolean): string[] {
  if (isFirstHalf) {
    return [
      `${year}/04`,
      `${year}/05`,
      `${year}/06`,
      `${year}/07`,
      `${year}/08`,
      `${year}/09`,
    ];
  } else {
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

interface SummaryRow {
  assignee: string;
  workDays: Record<string, number>;
}

interface ResourceSummaryTableProps {
  resources: ResourceWithProject[];
  selectedHalfYear: { year: number; isFirstHalf: boolean };
}

export function ResourceSummaryTable({
  resources,
  selectedHalfYear,
}: ResourceSummaryTableProps) {
  const [roleFilter, setRoleFilter] = useState<ResourceRole | ''>('');
  const [sortColumn, setSortColumn] = useState<string>('assignee');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const months = getHalfYearMonths(selectedHalfYear.year, selectedHalfYear.isFirstHalf);

  // 担当者単位で集計
  const summaryData = useMemo(() => {
    // ロールでフィルタ
    const filteredResources = roleFilter
      ? resources.filter((r) => r.role === roleFilter)
      : resources;

    // 担当者単位で集計
    const aggregated = new Map<string, SummaryRow>();

    filteredResources.forEach((resource) => {
      const existing = aggregated.get(resource.assignee);
      if (existing) {
        // 既存の担当者の稼働日を合算
        months.forEach((month) => {
          const days = resource.workDays[month] || 0;
          existing.workDays[month] = (existing.workDays[month] || 0) + days;
        });
      } else {
        // 新しい担当者を追加
        const workDays: Record<string, number> = {};
        months.forEach((month) => {
          const days = resource.workDays[month] || 0;
          workDays[month] = days;
        });
        aggregated.set(resource.assignee, {
          assignee: resource.assignee,
          workDays,
        });
      }
    });

    // ソート
    const rows = Array.from(aggregated.values());
    rows.sort((a, b) => {
      let aVal: string | number;
      let bVal: string | number;

      if (sortColumn === 'assignee') {
        aVal = a.assignee;
        bVal = b.assignee;
      } else {
        // 月カラム
        aVal = a.workDays[sortColumn] || 0;
        bVal = b.workDays[sortColumn] || 0;
      }

      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return rows;
  }, [resources, roleFilter, months, sortColumn, sortDirection]);

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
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
    <div className="h-full bg-white rounded-lg border border-gray-200 p-4 flex flex-col">
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <h2 className="text-lg font-semibold text-gray-900">稼働日集計（担当者別）</h2>
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600">ロール:</label>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as ResourceRole | '')}
            className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">全て</option>
            <option value="engineer">エンジニア</option>
            <option value="pm">PM</option>
          </select>
        </div>
      </div>

      <div className="flex-1 overflow-auto min-h-0">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th
                className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('assignee')}
              >
                担当者 {renderSortIcon('assignee')}
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                ロール
              </th>
              {months.map((month) => (
                <th
                  key={month}
                  className="px-2 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 min-w-[60px]"
                  onClick={() => handleSort(month)}
                >
                  {formatMonth(month)} {renderSortIcon(month)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {summaryData.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-6 text-center text-gray-500">
                  データがありません
                </td>
              </tr>
            ) : (
              summaryData.map((row) => (
                <tr key={row.assignee} className="hover:bg-gray-50">
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                    {row.assignee}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                    {roleFilter ? roleLabels[roleFilter] : '-'}
                  </td>
                  {months.map((month) => {
                    const days = row.workDays[month] || 0;
                    return (
                      <td
                        key={month}
                        className={`px-2 py-3 text-center text-sm text-gray-900 ${
                          days > 20 ? 'bg-pink-100' : days > 15 ? 'bg-yellow-100' : ''
                        }`}
                      >
                        {days || '-'}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
