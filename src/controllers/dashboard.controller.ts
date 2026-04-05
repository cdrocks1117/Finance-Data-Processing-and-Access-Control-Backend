import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import * as dashboardService from '../services/dashboard.service';

/**
 * GET /api/dashboard/summary
 * Returns overall financial summary (total income, expenses, net balance, category breakdown).
 * Accessible by all authenticated users.
 */
export const getSummary = catchAsync(async (req: Request, res: Response) => {
  const summary = await dashboardService.getFinancialSummary();
  res.status(200).json({
    status: 'success',
    data: { summary },
  });
});

/**
 * GET /api/dashboard/recent-activity
 * Returns the 10 most recent financial records.
 * Accessible by all authenticated users.
 */
export const getRecentActivity = catchAsync(async (req: Request, res: Response) => {
  const activity = await dashboardService.getRecentActivity();
  res.status(200).json({
    status: 'success',
    results: activity.length,
    data: { activity },
  });
});

/**
 * GET /api/dashboard/trends
 * Returns monthly income vs expense trends for the past 12 months.
 * Accessible by all authenticated users.
 */
export const getMonthlyTrends = catchAsync(async (req: Request, res: Response) => {
  const trends = await dashboardService.getMonthlyTrends();
  res.status(200).json({
    status: 'success',
    data: { trends },
  });
});
