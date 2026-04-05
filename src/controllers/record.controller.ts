import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { createRecordSchema, updateRecordSchema, recordFilterSchema } from '../schemas/record.schema';
import * as recordService from '../services/record.service';

/**
 * POST /api/records
 * Creates a new financial record. Admin only.
 */
export const createRecord = catchAsync(async (req: Request, res: Response) => {
  const data = createRecordSchema.parse(req.body);
  const record = await recordService.createRecord(data, req.user!.id);
  res.status(201).json({
    status: 'success',
    message: 'Financial record created successfully.',
    data: { record },
  });
});

/**
 * GET /api/records
 * Lists records with optional filters. Admin and Analyst only.
 */
export const getRecords = catchAsync(async (req: Request, res: Response) => {
  const filters = recordFilterSchema.parse(req.query);
  const result = await recordService.getRecords(filters);
  res.status(200).json({
    status: 'success',
    data: result,
  });
});

/**
 * GET /api/records/:id
 * Gets a single record by ID. Admin and Analyst only.
 */
export const getRecordById = catchAsync(async (req: Request, res: Response) => {
  const record = await recordService.getRecordById(req.params['id'] as string);
  res.status(200).json({
    status: 'success',
    data: { record },
  });
});

/**
 * PUT /api/records/:id
 * Updates a financial record. Admin only.
 */
export const updateRecord = catchAsync(async (req: Request, res: Response) => {
  const data = updateRecordSchema.parse(req.body);
  const record = await recordService.updateRecord(req.params['id'] as string, data);
  res.status(200).json({
    status: 'success',
    message: 'Financial record updated successfully.',
    data: { record },
  });
});

/**
 * DELETE /api/records/:id
 * Soft-deletes a financial record. Admin only.
 */
export const deleteRecord = catchAsync(async (req: Request, res: Response) => {
  await recordService.deleteRecord(req.params['id'] as string);
  res.status(200).json({
    status: 'success',
    message: 'Financial record deleted successfully.',
  });
});
