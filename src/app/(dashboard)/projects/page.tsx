'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button, Loading, Error as ErrorComponent } from '@/components/ui';
import { ProjectFilters, ProjectTable } from '@/components/features/projects';
import { useProjects } from '@/hooks/useProjects';
import type { ProjectStatus, Organization, ReleaseTiming, TechTag, Phase, FocusArea } from '@/types';

export default function ProjectsPage() {
  const [status, setStatus] = useState<ProjectStatus | ''>('');
  const [organization, setOrganization] = useState<Organization | ''>('');
  const [phase, setPhase] = useState<Phase | ''>('');
  const [assignee, setAssignee] = useState('');
  const [releaseTiming, setReleaseTiming] = useState<ReleaseTiming | ''>('');
  const [techTags, setTechTags] = useState<TechTag | ''>('');
  const [focusArea, setFocusArea] = useState<FocusArea | ''>('');
  const [showIncomplete, setShowIncomplete] = useState(false);
  const [sortField, setSortField] = useState('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const { projects, isLoading, error } = useProjects({
    status,
    organization,
    phase,
    assignee,
    releaseTiming,
    techTags,
    focusArea,
    onlyComplete: !showIncomplete,
    sortField,
    sortDirection,
  });

  const handleSort = (column: string) => {
    if (sortField === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(column);
      setSortDirection('asc');
    }
  };

  const handleResetFilters = () => {
    setStatus('');
    setOrganization('');
    setPhase('');
    setAssignee('');
    setReleaseTiming('');
    setTechTags('');
    setFocusArea('');
    setShowIncomplete(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">案件一覧</h1>
        <Link href="/projects/new">
          <Button>新規作成</Button>
        </Link>
      </div>

      <ProjectFilters
        status={status}
        organization={organization}
        phase={phase}
        assignee={assignee}
        releaseTiming={releaseTiming}
        techTags={techTags}
        focusArea={focusArea}
        showIncomplete={showIncomplete}
        onStatusChange={setStatus}
        onOrganizationChange={setOrganization}
        onPhaseChange={setPhase}
        onAssigneeChange={setAssignee}
        onReleaseTimingChange={setReleaseTiming}
        onTechTagsChange={setTechTags}
        onFocusAreaChange={setFocusArea}
        onShowIncompleteChange={setShowIncomplete}
        onReset={handleResetFilters}
      />

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loading size="lg" />
        </div>
      ) : error ? (
        <ErrorComponent message={error} />
      ) : (
        <ProjectTable
          projects={projects}
          sortColumn={sortField}
          sortDirection={sortDirection}
          onSort={handleSort}
        />
      )}
    </div>
  );
}
