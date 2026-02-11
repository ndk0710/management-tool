import type { NextAuthConfig } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import Cognito from 'next-auth/providers/cognito';
import type { CurrentUser, UserRole } from '@/types';

declare module 'next-auth' {
  interface Session {
    user: CurrentUser;
  }
}

const mockUsers: CurrentUser[] = [
  {
    id: 'user-001',
    email: 'admin@example.com',
    name: '管理者ユーザー',
    role: 'admin',
  },
  {
    id: 'user-002',
    email: 'user@example.com',
    name: '一般ユーザー',
    role: 'user',
  },
];

const providers: NextAuthConfig['providers'] = [];

if (process.env.NODE_ENV === 'development') {
  providers.push(
    Credentials({
      id: 'credentials',
      name: 'Email',
      credentials: {
        email: { label: 'メールアドレス', type: 'email' },
        password: { label: 'パスワード', type: 'password' },
      },
      async authorize(credentials) {
        const email = credentials?.email as string;
        const password = credentials?.password as string;

        if (!email || !password) {
          return null;
        }

        // ローカル開発用：パスワードは "password" 固定
        if (password !== 'password') {
          return null;
        }

        const user = mockUsers.find((u) => u.email === email);
        if (!user) {
          // 未登録ユーザーは一般ユーザーとして扱う
          return {
            id: `user-${Date.now()}`,
            email,
            name: email.split('@')[0],
            role: 'user' as UserRole,
          };
        }

        return user;
      },
    })
  );
} else {
  // 本番環境: Cognito OIDC
  providers.push(Cognito);
}

export const authConfig: NextAuthConfig = {
  providers,
  pages: {
    signIn: '/login',
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnDashboard =
        nextUrl.pathname.startsWith('/projects') || nextUrl.pathname.startsWith('/admin');
      const isOnLogin = nextUrl.pathname === '/login';

      if (isOnDashboard) {
        if (isLoggedIn) return true;
        return false; // Redirect to login
      }

      if (isOnLogin && isLoggedIn) {
        return Response.redirect(new URL('/projects', nextUrl));
      }

      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as CurrentUser).role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as UserRole;
      }
      return session;
    },
  },
  session: {
    strategy: 'jwt',
  },
};
