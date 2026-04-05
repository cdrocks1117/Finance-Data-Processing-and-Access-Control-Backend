import { Request, Response, NextFunction } from 'express';
import { verifyToken, JwtPayload } from '../utils/jwt';
import { AppError } from '../utils/AppError';
import prisma from '../lib/prisma';

// Extend Express Request to include the authenticated user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: string;
        status: string;
      };
    }
  }
}

/**
 * Middleware to verify JWT and attach user to request.
 * Rejects inactive users even if their token is valid.
 */
export const protect = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new AppError('Authentication required. Please provide a Bearer token.', 401));
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return next(new AppError('Token is missing.', 401));
    }

    let decoded: JwtPayload;
    try {
      decoded = verifyToken(token);
    } catch {
      return next(new AppError('Invalid or expired token. Please log in again.', 401));
    }

    // Verify user still exists and is active
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true, role: true, status: true },
    });

    if (!user) {
      return next(new AppError('User associated with this token no longer exists.', 401));
    }

    if (user.status === 'INACTIVE') {
      return next(new AppError('Your account has been deactivated. Contact an administrator.', 403));
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};
