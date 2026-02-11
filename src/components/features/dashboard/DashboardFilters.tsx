'use client';

import { Select, Button } from '@/components/ui';
import type { Organization, TechTag, Phase, FocusArea } from '@/types';

interface DashboardFiltersProps {
  organization: Organization | '';
  phase: Phase | '';
  techTags: TechTag | '';
  focusArea: FocusArea | '';
  showMedians: boolean;
  onOrganizationChange: (organization: Organization | '') => void;
  onPhaseChange: (phase: Phase | '') => void;
  onTechTagsChange: (techTags: TechTag | '') => void;
  onFocusAreaChange: (focusArea: FocusArea | '') => void;
  onShowMediansChange: (showMedians: boolean) => void;
  onReset: () => void;
}

const phaseOptions = [
  { value: '', label: 'すべて' },
  { value: 'planning', label: '企画構想' },
  { value: 'poc', label: 'PoC' },
  { value: 'mvp', label: 'MVP' },
  { value: 'development', label: 'システム開発' },
];

const organizationOptions = [
  { value: '', label: 'すべて' },
  { value: 'X5', label: 'X5' },
  { value: 'X7', label: 'X7' },
  { value: 'X9', label: 'X9' },
];

const techTagOptions = [
  { value: '', label: 'すべて' },
  { value: 'surrogate_model', label: 'サロゲートモデル' },
  { value: 'generative_ai', label: '生成AI' },
  { value: 'mathematical_optimization', label: '数理最適化' },
  { value: 'physical_ai', label: 'フィジカルAI' },
];

const focusAreaOptions = [
  { value: '', label: 'すべて' },
  { value: 'C200', label: 'C200' },
  { value: 'D200', label: 'D200' },
  { value: 'S900', label: 'S900' },
  { value: 'x0_standard_service', label: 'X0標準サービス' },
];

export function DashboardFilters({
  organization,
  phase,
  techTags,
  focusArea,
  showMedians,
  onOrganizationChange,
  onPhaseChange,
  onTechTagsChange,
  onFocusAreaChange,
  onShowMediansChange,
  onReset,
}: DashboardFiltersProps) {
  const hasFilters =
    organization !== '' || phase !== '' || techTags !== '' || focusArea !== '';

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
      <div className="flex flex-wrap items-end gap-4">
        <div className="w-32">
          <Select
            label="組織"
            value={organization}
            onChange={(e) => onOrganizationChange(e.target.value as Organization | '')}
            options={organizationOptions}
          />
        </div>

        <div className="w-40">
          <Select
            label="フェーズ"
            value={phase}
            onChange={(e) => onPhaseChange(e.target.value as Phase | '')}
            options={phaseOptions}
          />
        </div>

        <div className="w-40">
          <Select
            label="重点技術タグ"
            value={techTags}
            onChange={(e) => onTechTagsChange(e.target.value as TechTag | '')}
            options={techTagOptions}
          />
        </div>

        <div className="w-40">
          <Select
            label="重点領域"
            value={focusArea}
            onChange={(e) => onFocusAreaChange(e.target.value as FocusArea | '')}
            options={focusAreaOptions}
          />
        </div>

        <div className="flex items-center ml-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showMedians}
              onChange={(e) => onShowMediansChange(e.target.checked)}
              className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">中央値を表示</span>
          </label>
        </div>

        {hasFilters && (
          <Button variant="secondary" size="sm" onClick={onReset}>
            リセット
          </Button>
        )}
      </div>
    </div>
  );
}
