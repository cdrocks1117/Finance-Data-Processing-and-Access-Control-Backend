import prisma from '../lib/prisma';
import { AppError } from '../utils/AppError';
import type { UpdateRoleInput, UpdateStatusInput } from '../schemas/user.schema';

/**
 * Returns a paginated list of all users (passwords excluded).
 */
export const getAllUsers = async () => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: { createdAt: 'desc' },
  });
  return users;
};

/**
 * Returns a single user by ID.
 */
export const getUserById = async (id: string) => {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  return user;
};

/**
 * Updates the role of a specific user.
 */
export const updateUserRole = async (id: string, data: UpdateRoleInput) => {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  return prisma.user.update({
    where: { id },
    data: { role: data.role },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
    },
  });
};

/**
 * Updates the active/inactive status of a specific user.
 */
export const updateUserStatus = async (id: string, data: UpdateStatusInput) => {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  return prisma.user.update({
    where: { id },
    data: { status: data.status },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
    },
  });
};
