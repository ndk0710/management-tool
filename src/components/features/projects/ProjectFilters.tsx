'use client';

import { Select, Button } from '@/components/ui';
import type { ProjectStatus, Organization, ReleaseTiming, TechTag, Phase, FocusArea } from '@/types';

interface ProjectFiltersProps {
  status: ProjectStatus | '';
  organization: Organization | '';
  phase: Phase | '';
  assignee: string;
  releaseTiming: ReleaseTiming | '';
  techTags: TechTag | '';
  focusArea: FocusArea | '';
  showIncomplete: boolean;
  onStatusChange: (status: ProjectStatus | '') => void;
  onOrganizationChange: (organization: Organization | '') => void;
  onPhaseChange: (phase: Phase | '') => void;
  onAssigneeChange: (assignee: string) => void;
  onReleaseTimingChange: (releaseTiming: ReleaseTiming | '') => void;
  onTechTagsChange: (techTags: TechTag | '') => void;
  onFocusAreaChange: (focusArea: FocusArea | '') => void;
  onShowIncompleteChange: (showIncomplete: boolean) => void;
  onReset: () => void;
}

const statusOptions = [
  { value: '', label: 'すべて' },
  { value: 'in_progress', label: '進行中' },
  { value: 'completed', label: '完了' },
  { value: 'closed', label: '終了' },
];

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

const releaseTimingOptions = [
  { value: '', label: 'すべて' },
  { value: '26FQ1', label: '26FQ1' },
  { value: '26FQ2', label: '26FQ2' },
  { value: '26FQ3', label: '26FQ3' },
  { value: '26FQ4', label: '26FQ4' },
  { value: '27FQ1', label: '27FQ1' },
  { value: '27FQ2', label: '27FQ2' },
  { value: '27FQ3', label: '27FQ3' },
  { value: '27FQ4', label: '27FQ4' },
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

export function ProjectFilters({
  status,
  organization,
  phase,
  assignee,
  releaseTiming,
  techTags,
  focusArea,
  showIncomplete,
  onStatusChange,
  onOrganizationChange,
  onPhaseChange,
  onAssigneeChange,
  onReleaseTimingChange,
  onTechTagsChange,
  onFocusAreaChange,
  onShowIncompleteChange,
  onReset,
}: ProjectFiltersProps) {
  const hasFilters =
    status !== '' ||
    organization !== '' ||
    phase !== '' ||
    assignee !== '' ||
    releaseTiming !== '' ||
    techTags !== '' ||
    focusArea !== '';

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
            label="ステータス"
            value={status}
            onChange={(e) => onStatusChange(e.target.value as ProjectStatus | '')}
            options={statusOptions}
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

        <div className="w-48">
          <label className="block text-sm font-medium text-gray-700 mb-1">主担当</label>
          <input
            type="text"
            value={assignee}
            onChange={(e) => onAssigneeChange(e.target.value)}
            placeholder="主担当で検索"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="w-32">
          <Select
            label="リリース時期"
            value={releaseTiming}
            onChange={(e) => onReleaseTimingChange(e.target.value as ReleaseTiming | '')}
            options={releaseTimingOptions}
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
              checked={showIncomplete}
              onChange={(e) => onShowIncompleteChange(e.target.checked)}
              className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">作成中の案件を表示</span>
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
