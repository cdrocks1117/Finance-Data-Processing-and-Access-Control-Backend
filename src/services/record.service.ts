import prisma from '../lib/prisma';
import { AppError } from '../utils/AppError';
import type { CreateRecordInput, UpdateRecordInput, RecordFilterInput } from '../schemas/record.schema';

/**
 * Creates a new financial record linked to the creating user.
 */
export const createRecord = async (data: CreateRecordInput, userId: string) => {
  return prisma.financialRecord.create({
    data: {
      amount: data.amount,
      type: data.type,
      category: data.category,
      date: new Date(data.date),
      notes: data.notes,
      createdById: userId,
    },
  });
};

/**
 * Retrieves a paginated list of non-deleted financial records,
 * supporting filters by date range, category, and type.
 */
export const getRecords = async (filters: RecordFilterInput) => {
  const { startDate, endDate, category, type, page, limit } = filters;

  const where: Record<string, unknown> = {
    isDeleted: false,
  };

  if (startDate || endDate) {
    const dateFilter: { gte?: Date; lte?: Date } = {};
    if (startDate) dateFilter.gte = new Date(startDate);
    if (endDate) dateFilter.lte = new Date(endDate);
    where['date'] = dateFilter;
  }

  if (category) {
    where['category'] = { equals: category, mode: 'insensitive' };
  }

  if (type) {
    where['type'] = type;
  }

  const skip = (page - 1) * limit;

  const [records, total] = await Promise.all([
    prisma.financialRecord.findMany({
      where,
      include: {
        createdBy: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { date: 'desc' },
      skip,
      take: limit,
    }),
    prisma.financialRecord.count({ where }),
  ]);

  return {
    records,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Retrieves a single record by ID. Throws 404 if not found or soft-deleted.
 */
export const getRecordById = async (id: string) => {
  const record = await prisma.financialRecord.findFirst({
    where: { id, isDeleted: false },
    include: {
      createdBy: {
        select: { id: true, name: true, email: true },
      },
    },
  });

  if (!record) {
    throw new AppError('Financial record not found.', 404);
  }

  return record;
};

/**
 * Updates an existing record. Only provided fields are updated (partial update).
 */
export const updateRecord = async (id: string, data: UpdateRecordInput) => {
  const record = await prisma.financialRecord.findFirst({
    where: { id, isDeleted: false },
  });

  if (!record) {
    throw new AppError('Financial record not found.', 404);
  }

  return prisma.financialRecord.update({
    where: { id },
    data: {
      ...(data.amount !== undefined && { amount: data.amount }),
      ...(data.type !== undefined && { type: data.type }),
      ...(data.category !== undefined && { category: data.category }),
      ...(data.date !== undefined && { date: new Date(data.date) }),
      ...(data.notes !== undefined && { notes: data.notes }),
    },
  });
};

/**
 * Soft-deletes a record by setting isDeleted = true.
 * The record is retained in the database for audit purposes.
 */
export const deleteRecord = async (id: string) => {
  const record = await prisma.financialRecord.findFirst({
    where: { id, isDeleted: false },
  });

  if (!record) {
    throw new AppError('Financial record not found.', 404);
  }

  await prisma.financialRecord.update({
    where: { id },
    data: { isDeleted: true },
  });
};
