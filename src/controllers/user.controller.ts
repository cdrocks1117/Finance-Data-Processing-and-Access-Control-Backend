import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { updateRoleSchema, updateStatusSchema } from '../schemas/user.schema';
import * as userService from '../services/user.service';

/**
 * GET /api/users
 * Lists all users. Admin only.
 */
export const getAllUsers = catchAsync(async (req: Request, res: Response) => {
  const users = await userService.getAllUsers();
  res.status(200).json({
    status: 'success',
    results: users.length,
    data: { users },
  });
});

/**
 * GET /api/users/:id
 * Gets a specific user by ID. Admin only.
 */
export const getUserById = catchAsync(async (req: Request, res: Response) => {
  const user = await userService.getUserById(req.params['id'] as string);
  res.status(200).json({
    status: 'success',
    data: { user },
  });
});

/**
 * PUT /api/users/:id/role
 * Updates the role of a user. Admin only.
 */
export const updateUserRole = catchAsync(async (req: Request, res: Response) => {
  const data = updateRoleSchema.parse(req.body);
  const user = await userService.updateUserRole(req.params['id'] as string, data);
  res.status(200).json({
    status: 'success',
    message: `User role updated to ${data.role}.`,
    data: { user },
  });
});

/**
 * PUT /api/users/:id/status
 * Updates the active/inactive status of a user. Admin only.
 */
export const updateUserStatus = catchAsync(async (req: Request, res: Response) => {
  const data = updateStatusSchema.parse(req.body);
  const user = await userService.updateUserStatus(req.params['id'] as string, data);
  res.status(200).json({
    status: 'success',
    message: `User status updated to ${data.status}.`,
    data: { user },
  });
});
