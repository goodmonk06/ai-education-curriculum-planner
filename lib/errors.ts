import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { ApiResponse } from './types';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public details?: any
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function handleError(error: unknown): NextResponse<ApiResponse> {
  console.error('API Error:', error);

  // Zod validation error
  if (error instanceof ZodError) {
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: '入力データが不正です',
        details: error.errors,
      },
      { status: 400 }
    );
  }

  // Application error
  if (error instanceof AppError) {
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: error.message,
        details: error.details,
      },
      { status: error.statusCode }
    );
  }

  // Prisma errors
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: '重複するデータが存在します',
        },
        { status: 409 }
      );
    }
    if (error.code === 'P2025') {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: 'レコードが見つかりません',
        },
        { status: 404 }
      );
    }
  }

  // Unknown error
  return NextResponse.json<ApiResponse>(
    {
      success: false,
      error: '予期しないエラーが発生しました',
    },
    { status: 500 }
  );
}
