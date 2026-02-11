'use client';

import { useMemo, useState } from 'react';
import type { ResourceWithProject, ResourceRole, FocusArea } from '@/types';

const roleLabels: Record<ResourceRole | '', string> = {
  '': '全て',
  engineer: 'エンジニア',
  pm: 'PM',
};

const focusAreaLabels: Record<FocusArea | '', string> = {
  '': '未設定',
  C200: 'C200',
  D200: 'D200',
  S900: 'S900',
  x0_standard_service: 'X0標準サービス',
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
  focusArea: FocusArea | '';
  manMonths: Record<string, number>;
}

interface ResourceManMonthTableProps {
  resources: ResourceWithProject[];
  selectedHalfYear: { year: number; isFirstHalf: boolean };
  fitContent?: boolean; // trueの場合、コンテンツに合わせた高さにする
}

export function ResourceManMonthTable({
  resources,
  selectedHalfYear,
  fitContent = false,
}: ResourceManMonthTableProps) {
  const [roleFilter, setRoleFilter] = useState<ResourceRole | ''>('');
  const [sortColumn, setSortColumn] = useState<string>('focusArea');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const months = getHalfYearMonths(selectedHalfYear.year, selectedHalfYear.isFirstHalf);

  // 重点領域単位で集計
  const summaryData = useMemo(() => {
    // ロールでフィルタ
    const filteredResources = roleFilter
      ? resources.filter((r) => r.role === roleFilter)
      : resources;

    // 重点領域単位で集計
    const aggregated = new Map<FocusArea | '', SummaryRow>();

    // 全ての重点領域を初期化（未設定含む）
    const allFocusAreas: (FocusArea | '')[] = ['C200', 'D200', 'S900', 'x0_standard_service', ''];
    allFocusAreas.forEach((focusArea) => {
      const manMonths: Record<string, number> = {};
      months.forEach((month) => {
        manMonths[month] = 0;
      });
      aggregated.set(focusArea, { focusArea, manMonths });
    });

    filteredResources.forEach((resource) => {
      const focusArea = (resource.focusArea as FocusArea) || '';
      const existing = aggregated.get(focusArea);
      if (existing) {
        months.forEach((month) => {
          const days = resource.workDays[month] || 0;
          existing.manMonths[month] = (existing.manMonths[month] || 0) + days;
        });
      }
    });

    // 稼働日を人月換算（÷20）
    aggregated.forEach((row) => {
      months.forEach((month) => {
        row.manMonths[month] = row.manMonths[month] / 20;
      });
    });

    // ソート
    const rows = Array.from(aggregated.values());
    rows.sort((a, b) => {
      let aVal: string | number;
      let bVal: string | number;

      if (sortColumn === 'focusArea') {
        aVal = focusAreaLabels[a.focusArea];
        bVal = focusAreaLabels[b.focusArea];
      } else {
        // 月カラム
        aVal = a.manMonths[sortColumn] || 0;
        bVal = b.manMonths[sortColumn] || 0;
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

  const formatManMonth = (value: number) => {
    if (value === 0) return '-';
    return value.toFixed(1);
  };

  return (
    <div className={`${fitContent ? '' : 'h-full'} bg-white rounded-lg border border-gray-200 p-4 flex flex-col`}>
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <h2 className="text-lg font-semibold text-gray-900">人月集計（重点領域別）</h2>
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

      <div className={fitContent ? '' : 'flex-1 overflow-auto min-h-0'}>
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th
                className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('focusArea')}
              >
                重点領域 {renderSortIcon('focusArea')}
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
                <td colSpan={7} className="px-4 py-6 text-center text-gray-500">
                  データがありません
                </td>
              </tr>
            ) : (
              summaryData.map((row) => (
                <tr key={row.focusArea || 'unset'} className="hover:bg-gray-50">
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                    {focusAreaLabels[row.focusArea]}
                  </td>
                  {months.map((month) => (
                    <td
                      key={month}
                      className="px-2 py-3 text-center text-sm text-gray-900"
                    >
                      {formatManMonth(row.manMonths[month])}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
