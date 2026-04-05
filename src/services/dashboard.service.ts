import prisma from '../lib/prisma';

/**
 * Computes an overall financial summary:
 * - Total income
 * - Total expenses
 * - Net balance
 * - Per-category breakdown for income and expense
 */
export const getFinancialSummary = async () => {
  const records = await prisma.financialRecord.findMany({
    where: { isDeleted: false },
    select: { amount: true, type: true, category: true },
  });

  let totalIncome = 0;
  let totalExpenses = 0;
  const categoryTotals: Record<string, { income: number; expense: number }> = {};

  for (const record of records) {
    const cat = record.category.toLowerCase();

    if (!categoryTotals[cat]) {
      categoryTotals[cat] = { income: 0, expense: 0 };
    }

    if (record.type === 'INCOME') {
      totalIncome += record.amount;
      categoryTotals[cat]!.income += record.amount;
    } else {
      totalExpenses += record.amount;
      categoryTotals[cat]!.expense += record.amount;
    }
  }

  return {
    totalIncome: Math.round(totalIncome * 100) / 100,
    totalExpenses: Math.round(totalExpenses * 100) / 100,
    netBalance: Math.round((totalIncome - totalExpenses) * 100) / 100,
    categoryBreakdown: categoryTotals,
  };
};

/**
 * Returns the 10 most recent non-deleted financial records.
 */
export const getRecentActivity = async () => {
  return prisma.financialRecord.findMany({
    where: { isDeleted: false },
    orderBy: { date: 'desc' },
    take: 10,
    include: {
      createdBy: {
        select: { id: true, name: true, email: true },
      },
    },
  });
};

/**
 * Returns monthly totals for income and expenses for the past 12 months.
 * Used to power trend charts on the dashboard.
 */
export const getMonthlyTrends = async () => {
  const records = await prisma.financialRecord.findMany({
    where: {
      isDeleted: false,
      date: {
        gte: new Date(new Date().setFullYear(new Date().getFullYear() - 1)),
      },
    },
    select: { amount: true, type: true, date: true },
    orderBy: { date: 'asc' },
  });

  const monthlyData: Record<string, { income: number; expense: number }> = {};

  for (const record of records) {
    const monthKey = `${record.date.getFullYear()}-${String(record.date.getMonth() + 1).padStart(2, '0')}`;

    if (!monthlyData[monthKey]) {
      monthlyData[monthKey] = { income: 0, expense: 0 };
    }

    if (record.type === 'INCOME') {
      monthlyData[monthKey]!.income += record.amount;
    } else {
      monthlyData[monthKey]!.expense += record.amount;
    }
  }

  // Convert to sorted array
  return Object.entries(monthlyData)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, totals]) => ({
      month,
      income: Math.round(totals.income * 100) / 100,
      expense: Math.round(totals.expense * 100) / 100,
    }));
};
