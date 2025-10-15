import NextAuth from 'next-auth';
import type { NextAuthConfig } from 'next-auth';
import type { User } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { sql } from '@vercel/postgres';
import bcrypt from 'bcryptjs';

interface DatabaseUser {
  id: number;
  email: string;
  name: string;
  password_hash: string;
}

const config = {
  pages: {
    signIn: '/login',
    error: '/auth/error',
    signOut: '/',
  },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email', placeholder: 'Enter your email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials: Record<string, unknown> | undefined): Promise<User | null> {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Missing required fields');
        }

        try {
          const email = credentials.email as string;
          const password = credentials.password as string;

          const { rows } = await sql<DatabaseUser>`
            SELECT id, email, name, password_hash
            FROM users
            WHERE email = ${email}
          `;

          const user = rows[0];

          if (!user || !user.password_hash) {
            throw new Error('User not found');
          }

          const isPasswordValid = await bcrypt.compare(
            password,
            user.password_hash
          );

          if (!isPasswordValid) {
            throw new Error('Invalid password');
          }

          return {
            id: user.id.toString(),
            email: user.email,
            name: user.name,
          };
        } catch (error) {
          console.error('Auth error:', error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.email = token.email as string;
        session.user.name = token.name as string;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;

const { auth: nextAuth, handlers } = NextAuth(config);

export { nextAuth as auth };
export const { GET, POST } = handlers;