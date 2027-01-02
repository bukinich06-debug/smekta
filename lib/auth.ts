import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { dbClient } from '@/data/shared/dbClient';

export const auth = betterAuth({
  database: prismaAdapter(dbClient, {
    provider: 'postgresql',
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  user: {
    additionalFields: {
      role: {
        type: 'string',
        required: true,
        defaultValue: 'CLIENT',
        input: true,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          if (user.role !== 'ADMIN' && user.role !== 'CLIENT')
            return { data: { ...user, role: 'CLIENT' } };
        },
      },
      update: {
        before: async (data) => {
          const { role: _ignored, ...rest } = data;
          return { data: rest };
        },
      },
    },
  },
  advanced: {
    useSecureCookies: process.env.NODE_ENV === 'production',
    database: {
      generateId: 'serial',
    },
  },
  rateLimit: {
    enabled: true,
    storage: 'database',
    window: 60,
    max: 10,
    // Paths are matched after basePath (`/api/auth`) is stripped — see better-auth
    // `normalizePathname(req.url, basePath)` in `api/rate-limiter`.
    customRules: {
      '/sign-in/email': {
        window: 60,
        max: 5,
      },
      '/sign-up/email': {
        window: 60,
        max: 3,
      },
    },
  },
  trustedOrigins: [process.env.BETTER_AUTH_URL || 'http://localhost:3000'],
  secret: process.env.BETTER_AUTH_SECRET!,
  baseURL: process.env.BETTER_AUTH_URL || 'http://localhost:3000',
});
