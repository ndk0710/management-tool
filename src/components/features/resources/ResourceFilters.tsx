'use client';

import { Select } from '@/components/ui';
import type { ResourceRole, Phase, FocusArea } from '@/types';

const roleOptions = [
  { value: '', label: 'すべて' },
  { value: 'engineer', label: 'エンジニア' },
  { value: 'pm', label: 'PM' },
];

const phaseOptions = [
  { value: '', label: 'すべて' },
  { value: 'planning', label: '企画構想' },
  { value: 'poc', label: 'PoC' },
  { value: 'mvp', label: 'MVP' },
  { value: 'development', label: 'システム開発' },
];

const focusAreaOptions = [
  { value: '', label: 'すべて' },
  { value: 'C200', label: 'C200' },
  { value: 'D200', label: 'D200' },
  { value: 'S900', label: 'S900' },
  { value: 'x0_standard_service', label: 'X0標準サービス' },
];

interface ResourceFiltersProps {
  role: ResourceRole | '';
  onRoleChange: (value: ResourceRole | '') => void;
  focusArea: FocusArea | '';
  onFocusAreaChange: (value: FocusArea | '') => void;
  phase: Phase | '';
  onPhaseChange: (value: Phase | '') => void;
}

export function ResourceFilters({
  role,
  onRoleChange,
  focusArea,
  onFocusAreaChange,
  phase,
  onPhaseChange,
}: ResourceFiltersProps) {
  return (
    <div className="flex flex-wrap items-end gap-4 mb-6">
      <div className="w-32">
        <Select
          label="ロール"
          value={role}
          onChange={(e) => onRoleChange(e.target.value as ResourceRole | '')}
          options={roleOptions}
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

      <div className="w-36">
        <Select
          label="フェーズ"
          value={phase}
          onChange={(e) => onPhaseChange(e.target.value as Phase | '')}
          options={phaseOptions}
        />
      </div>
    </div>
  );
}
