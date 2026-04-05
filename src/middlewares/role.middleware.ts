import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';

/**
 * Factory function that returns middleware enforcing role-based access.
 * Usage: restrict('ADMIN', 'ANALYST')
 */
export const restrict = (...allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          `Access denied. This action requires one of the following roles: ${allowedRoles.join(', ')}.`,
          403
        )
      );
    }

    next();
  };
};
