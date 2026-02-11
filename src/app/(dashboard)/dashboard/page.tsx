'use client';

import { useState } from 'react';
import { Loading, Error as ErrorComponent } from '@/components/ui';
import { ProjectScatterChart, DashboardFilters } from '@/components/features/dashboard';
import { useProjects } from '@/hooks/useProjects';
import type { Organization, TechTag, Phase, FocusArea } from '@/types';

export default function DashboardPage() {
  const [organization, setOrganization] = useState<Organization | ''>('');
  const [phase, setPhase] = useState<Phase | ''>('');
  const [techTags, setTechTags] = useState<TechTag | ''>('');
  const [focusArea, setFocusArea] = useState<FocusArea | ''>('');
  const [showMedians, setShowMedians] = useState(true);

  const { projects, isLoading, error } = useProjects({
    organization,
    phase,
    techTags,
    focusArea,
    onlyComplete: true,
  });

  const handleResetFilters = () => {
    setOrganization('');
    setPhase('');
    setTechTags('');
    setFocusArea('');
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">ダッシュボード</h1>
      </div>

      <DashboardFilters
        organization={organization}
        phase={phase}
        techTags={techTags}
        focusArea={focusArea}
        showMedians={showMedians}
        onOrganizationChange={setOrganization}
        onPhaseChange={setPhase}
        onTechTagsChange={setTechTags}
        onFocusAreaChange={setFocusArea}
        onShowMediansChange={setShowMedians}
        onReset={handleResetFilters}
      />

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">
          コスト × 経済価値
        </h2>
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loading size="lg" />
          </div>
        ) : error ? (
          <ErrorComponent message={error} />
        ) : projects.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            表示するデータがありません
          </div>
        ) : (
          <ProjectScatterChart projects={projects} showMedians={showMedians} />
        )}
      </div>

      <div className="mt-4 text-sm text-gray-500">
        <p>
          ※ 横軸：コスト（0〜6点）、縦軸：経済価値（万円/年）
        </p>
        <p>
          ※ 点をクリックすると案件詳細画面に遷移します
        </p>
      </div>
    </div>
  );
}
