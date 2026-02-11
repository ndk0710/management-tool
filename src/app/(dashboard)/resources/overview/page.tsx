'use client';

import { useState } from 'react';
import { Loading, Error as ErrorComponent } from '@/components/ui';
import {
  ResourceSummaryTable,
  ResourceManMonthTable,
  getCurrentHalfYear,
  getHalfYearOptions,
} from '@/components/features/resources';
import { useResources } from '@/hooks/useResources';

export default function ResourceOverviewPage() {
  // Half year selection（両テーブルで共有）
  const [selectedHalfYear, setSelectedHalfYear] = useState(getCurrentHalfYear());

  // Fetch all resources（フィルタなしで全件取得）
  const { resources: allResources, isLoading, error } = useResources({
    sortField: 'createdAt',
    sortDirection: 'desc',
  });

  const halfYearOptions = getHalfYearOptions();

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <h1 className="text-2xl font-bold text-gray-900">リソース概略</h1>
      </div>

      {/* 半期選択（両テーブルで共有） */}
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
        <div className="flex-1 flex flex-col gap-4 min-h-0">
          {/* 上段：人月集計テーブル（重点領域別）- 行数固定なのでコンテンツに合わせた高さ */}
          <div className="flex-shrink-0">
            <ResourceManMonthTable
              resources={allResources}
              selectedHalfYear={selectedHalfYear}
              fitContent
            />
          </div>

          {/* 下段：稼働日集計テーブル（担当者別）- 残りのスペースを使用 */}
          <div className="flex-1 min-h-0">
            <ResourceSummaryTable
              resources={allResources}
              selectedHalfYear={selectedHalfYear}
            />
          </div>
        </div>
      )}
    </div>
  );
}
