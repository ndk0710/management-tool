import Link from 'next/link';
import { ProjectForm } from '@/components/features/projects';

export default function NewProjectPage() {
  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Link href="/projects" className="text-gray-500 hover:text-gray-700">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">新規案件作成</h1>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6 max-w-2xl">
        <ProjectForm mode="create" />
      </div>
    </div>
  );
}
