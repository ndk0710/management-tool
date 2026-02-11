'use client';

import Link from 'next/link';
import { signOut } from 'next-auth/react';

interface HeaderProps {
  userName?: string;
  userRole?: 'admin' | 'user';
}

export function Header({ userName = 'ゲスト', userRole }: HeaderProps) {
  const handleLogout = async () => {
    await signOut({ callbackUrl: '/login' });
  };

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex-shrink-0 z-50">
      <div className="h-full px-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/projects" className="text-xl font-bold text-gray-900">
            案件管理システム
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center">
                <span className="text-sm font-medium text-gray-600">{userName.charAt(0)}</span>
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-gray-900">{userName}</p>
                {userRole && (
                  <p className="text-xs text-gray-500">
                    {userRole === 'admin' ? '管理者' : '一般ユーザー'}
                  </p>
                )}
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="text-sm text-gray-600 hover:text-gray-900 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              ログアウト
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
