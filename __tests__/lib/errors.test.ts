import { describe, it, expect } from 'vitest';
import { AppError, handleError } from '@/lib/errors';
import { ZodError, z } from 'zod';
import { Prisma } from '@prisma/client';

describe('AppError', () => {
  it('should create an error with status code and message', () => {
    const error = new AppError(404, 'Not found');
    expect(error.statusCode).toBe(404);
    expect(error.message).toBe('Not found');
    expect(error.name).toBe('AppError');
  });

  it('should include details if provided', () => {
    const details = { field: 'email', issue: 'invalid format' };
    const error = new AppError(400, 'Validation failed', details);
    expect(error.details).toEqual(details);
  });
});

describe('handleError', () => {
  it('should handle ZodError and return 400', () => {
    const schema = z.object({ email: z.string().email() });
    try {
      schema.parse({ email: 'invalid' });
    } catch (error) {
      const response = handleError(error);
      expect(response.status).toBe(400);
      const body = response.json();
      // Body is a Promise in the actual implementation but for testing we check the structure
    }
  });

  it('should handle AppError and return custom status code', () => {
    const error = new AppError(403, 'Forbidden');
    const response = handleError(error);
    expect(response.status).toBe(403);
  });

  it('should handle Prisma P2025 error as 404', () => {
    const error = new Prisma.PrismaClientKnownRequestError(
      'Record not found',
      {
        code: 'P2025',
        clientVersion: '5.0.0',
      }
    );
    const response = handleError(error);
    expect(response.status).toBe(404);
  });

  it('should handle Prisma P2002 error as 409', () => {
    const error = new Prisma.PrismaClientKnownRequestError(
      'Unique constraint failed',
      {
        code: 'P2002',
        clientVersion: '5.0.0',
      }
    );
    const response = handleError(error);
    expect(response.status).toBe(409);
  });

  it('should handle unknown errors as 500', () => {
    const error = new Error('Something went wrong');
    const response = handleError(error);
    expect(response.status).toBe(500);
  });
});
