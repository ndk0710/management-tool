'use client';

import { useRouter } from 'next/navigation';
import { Table, StatusBadge } from '@/components/ui';
import type { Project, TechTag, Phase, FocusArea } from '@/types';

const techTagLabels: Record<TechTag, string> = {
  surrogate_model: 'サロゲートモデル',
  generative_ai: '生成AI',
  mathematical_optimization: '数理最適化',
  physical_ai: 'フィジカルAI',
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

function formatEconomicValue(value?: number): string {
  if (value === undefined || value === null) return '-';
  return value.toLocaleString('ja-JP') + ' 万円';
}

function formatCostScore(value?: number): string {
  if (value === undefined || value === null) return '-';
  return value + ' 点';
}

interface ProjectTableProps {
  projects: Project[];
  sortColumn: string;
  sortDirection: 'asc' | 'desc';
  onSort: (column: string) => void;
}

function formatDate(dateString?: string): string {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

export function ProjectTable({ projects, sortColumn, sortDirection, onSort }: ProjectTableProps) {
  const router = useRouter();

  const columns = [
    {
      key: 'name',
      header: '案件名',
      sortable: true,
      render: (project: Project) => (
        <span className="font-medium text-blue-600 hover:text-blue-800">{project.name}</span>
      ),
    },
    {
      key: 'phase',
      header: 'フェーズ',
      sortable: true,
      width: '120px',
      render: (project: Project) =>
        project.phase ? phaseLabels[project.phase] : '-',
    },
    {
      key: 'status',
      header: 'ステータス',
      sortable: true,
      width: '120px',
      render: (project: Project) => <StatusBadge status={project.status} />,
    },
    {
      key: 'focusArea',
      header: '重点領域',
      sortable: true,
      width: '140px',
      render: (project: Project) =>
        project.focusArea ? focusAreaLabels[project.focusArea] : '-',
    },
    {
      key: 'organization',
      header: '組織',
      sortable: true,
      width: '80px',
      render: (project: Project) => project.organization || '-',
    },
    {
      key: 'assignee',
      header: '主担当',
      sortable: true,
      width: '150px',
    },
    {
      key: 'releaseTiming',
      header: 'リリース時期',
      sortable: true,
      width: '120px',
      render: (project: Project) => project.releaseTiming || '-',
    },
    {
      key: 'techTags',
      header: '重点技術タグ',
      sortable: true,
      width: '150px',
      render: (project: Project) =>
        project.techTags ? techTagLabels[project.techTags] : '-',
    },
    {
      key: 'economicValue',
      header: '経済価値',
      sortable: true,
      width: '130px',
      render: (project: Project) => formatEconomicValue(project.economicValue),
    },
    {
      key: 'costScore',
      header: 'コスト',
      sortable: true,
      width: '100px',
      render: (project: Project) => formatCostScore(project.costScore),
    },
    {
      key: 'dueDate',
      header: '期日',
      sortable: true,
      width: '120px',
      render: (project: Project) => formatDate(project.dueDate),
    },
    {
      key: 'createdAt',
      header: '作成日',
      sortable: true,
      width: '120px',
      render: (project: Project) => formatDate(project.createdAt),
    },
  ];

  return (
    <Table
      columns={columns}
      data={projects}
      keyExtractor={(project) => project.id}
      onRowClick={(project) => router.push(`/projects/${project.id}`)}
      sortColumn={sortColumn}
      sortDirection={sortDirection}
      onSort={onSort}
      emptyMessage="案件がありません"
    />
  );
}
