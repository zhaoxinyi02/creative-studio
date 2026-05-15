import { Request, Response, NextFunction } from 'express'

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err)

  const statusCode = err.statusCode || 500
  const message = err.message || '服务器内部错误'

  res.status(statusCode).json({
    success: false,
    error: {
      code: err.code || 'INTERNAL_ERROR',
      message
    }
  })
}

export class AppError extends Error {
  statusCode: number
  code: string

  constructor(code: string, message: string, statusCode: number = 400) {
    super(message)
    this.code = code
    this.statusCode = statusCode
  }
}