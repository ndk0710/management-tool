'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Input,
  Select,
  DatePicker,
  Button,
  Loading,
  Error as ErrorComponent,
} from '@/components/ui';
import type {
  Project,
  ProjectStatus,
  Organization,
  ReleaseTiming,
  TechTag,
  Phase,
  FocusArea,
  CreateProjectInput,
  UpdateProjectInput,
} from '@/types';

interface ProjectFormProps {
  project?: Project;
  mode: 'create' | 'edit';
}

const statusOptions = [
  { value: 'in_progress', label: '進行中' },
  { value: 'completed', label: '完了' },
  { value: 'closed', label: '終了' },
];

const phaseOptions = [
  { value: 'planning', label: '企画構想' },
  { value: 'poc', label: 'PoC' },
  { value: 'mvp', label: 'MVP' },
  { value: 'development', label: 'システム開発' },
];

const organizationOptions = [
  { value: 'X5', label: 'X5' },
  { value: 'X7', label: 'X7' },
  { value: 'X9', label: 'X9' },
];

const releaseTimingOptions = [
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
  { value: '', label: '選択なし' },
  { value: 'surrogate_model', label: 'サロゲートモデル' },
  { value: 'generative_ai', label: '生成AI' },
  { value: 'mathematical_optimization', label: '数理最適化' },
  { value: 'physical_ai', label: 'フィジカルAI' },
];

const focusAreaOptions = [
  { value: '', label: '選択なし' },
  { value: 'C200', label: 'C200' },
  { value: 'D200', label: 'D200' },
  { value: 'S900', label: 'S900' },
  { value: 'x0_standard_service', label: 'X0標準サービス' },
];

export function ProjectForm({ project, mode }: ProjectFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState(project?.name || '');
  const [organization, setOrganization] = useState<Organization>(project?.organization || 'X5');
  const [status, setStatus] = useState<ProjectStatus>(project?.status || 'in_progress');
  const [phase, setPhase] = useState<Phase>(project?.phase || 'planning');
  const [assignee, setAssignee] = useState(project?.assignee || '');
  const [dueDate, setDueDate] = useState(project?.dueDate || '');
  const [releaseTiming, setReleaseTiming] = useState<ReleaseTiming>(project?.releaseTiming || '26FQ1');
  const [techTags, setTechTags] = useState<TechTag | ''>(project?.techTags || '');
  const [focusArea, setFocusArea] = useState<FocusArea | ''>(project?.focusArea || '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      if (mode === 'create') {
        const input: CreateProjectInput = {
          name,
          organization,
          status,
          phase,
          assignee,
          dueDate: dueDate || undefined,
          releaseTiming,
          techTags: techTags || undefined,
          focusArea: focusArea || undefined,
        };

        const response = await fetch('/api/projects', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || '案件の作成に失敗しました');
        }

        const { project: newProject } = await response.json();
        router.push(`/projects/${newProject.id}/economic-value`);
      } else {
        const input: UpdateProjectInput = {
          name,
          organization,
          status,
          phase,
          assignee,
          dueDate: dueDate || undefined,
          releaseTiming,
          techTags: techTags || undefined,
          focusArea: focusArea || undefined,
        };

        const response = await fetch(`/api/projects/${project!.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || '案件の更新に失敗しました');
        }

        router.push(`/projects/${project!.id}`);
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '予期しないエラーが発生しました');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && <ErrorComponent message={error} />}

      <Input
        label="案件名"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="案件名を入力"
        required
      />

      <Select
        label="組織"
        value={organization}
        onChange={(e) => setOrganization(e.target.value as Organization)}
        options={organizationOptions}
        required
      />

      <Select
        label="ステータス"
        value={status}
        onChange={(e) => setStatus(e.target.value as ProjectStatus)}
        options={statusOptions}
        required
      />

      <Select
        label="フェーズ"
        value={phase}
        onChange={(e) => setPhase(e.target.value as Phase)}
        options={phaseOptions}
        required
      />

      <Input
        label="主担当"
        value={assignee}
        onChange={(e) => setAssignee(e.target.value)}
        placeholder="主担当名を入力"
        required
      />

      <DatePicker label="期日" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />

      <Select
        label="リリース時期"
        value={releaseTiming}
        onChange={(e) => setReleaseTiming(e.target.value as ReleaseTiming)}
        options={releaseTimingOptions}
        required
      />

      <Select
        label="重点技術タグ"
        value={techTags}
        onChange={(e) => setTechTags(e.target.value as TechTag | '')}
        options={techTagOptions}
      />

      <Select
        label="重点領域"
        value={focusArea}
        onChange={(e) => setFocusArea(e.target.value as FocusArea | '')}
        options={focusAreaOptions}
      />

      <div className="flex items-center gap-4 pt-4">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <Loading size="sm" /> : mode === 'create' ? '作成' : '更新'}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.back()}
          disabled={isSubmitting}
        >
          キャンセル
        </Button>
      </div>
    </form>
  );
}
