import { PrismaClient } from '@prisma/client';

// Singleton Prisma client to avoid creating multiple connections
const prisma = new PrismaClient({
  log: process.env['NODE_ENV'] === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

export default prisma;
