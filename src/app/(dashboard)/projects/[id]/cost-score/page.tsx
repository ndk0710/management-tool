'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Loading, Error as ErrorComponent } from '@/components/ui';
import { CostScoreForm } from '@/components/features/projects';
import { useProject } from '@/hooks/useProjects';

export default function CostScorePage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { project, isLoading, error, refetch } = useProject(id);

  const handleSuccess = async () => {
    refetch();
    router.push(`/projects/${id}`);
  };

  const handleCancel = () => {
    router.push(`/projects/${id}`);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loading size="lg" />
      </div>
    );
  }

  if (error) {
    return <ErrorComponent message={error} />;
  }

  if (!project) {
    return <ErrorComponent message="案件が見つかりません" />;
  }

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Link href={`/projects/${id}`} className="text-gray-500 hover:text-gray-700">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">コスト算出</h1>
          <p className="text-sm text-gray-500">{project.name}</p>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <CostScoreForm
          projectId={id}
          initialDetails={project.costScoreDetails}
          onSuccess={handleSuccess}
          onCancel={handleCancel}
        />
      </div>
    </div>
  );
}
