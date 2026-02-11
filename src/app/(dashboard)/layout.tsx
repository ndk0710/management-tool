import { auth } from '@/lib/auth';
import { Header } from '@/components/ui/Header';
import { Sidebar } from '@/components/ui/Sidebar';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const user = session?.user;

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      <Header userName={user?.name || 'ゲスト'} userRole={user?.role} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar isAdmin={user?.role === 'admin'} />
        <main className="flex-1 overflow-hidden">
          <div className="h-full p-6 overflow-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
