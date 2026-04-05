import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { registerSchema, loginSchema } from '../schemas/auth.schema';
import * as authService from '../services/auth.service';

/**
 * POST /api/auth/register
 * Creates a new user account.
 */
export const register = catchAsync(async (req: Request, res: Response) => {
  const data = registerSchema.parse(req.body);
  const result = await authService.register(data);

  res.status(201).json({
    status: 'success',
    message: 'Account created successfully.',
    data: result,
  });
});

/**
 * POST /api/auth/login
 * Authenticates a user and returns a JWT.
 */
export const login = catchAsync(async (req: Request, res: Response) => {
  const data = loginSchema.parse(req.body);
  const result = await authService.login(data);

  res.status(200).json({
    status: 'success',
    message: 'Login successful.',
    data: result,
  });
});

/**
 * GET /api/auth/me
 * Returns the currently authenticated user's profile.
 */
export const getMe = catchAsync(async (req: Request, res: Response) => {
  res.status(200).json({
    status: 'success',
    data: {
      user: req.user,
    },
  });
});
