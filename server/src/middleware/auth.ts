import { Request, Response, NextFunction } from 'express'
import jwt from 'jwt-simple'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: '请先登录' } })
    }

    const token = authHeader.substring(7)
    const decoded = jwt.decode(token, JWT_SECRET)

    if (!decoded || !decoded.userId) {
      return res.status(401).json({ success: false, error: { code: 'INVALID_TOKEN', message: '无效的Token' } })
    }

    // 检查Token是否过期
    if (decoded.exp && decoded.exp < Date.now()) {
      return res.status(401).json({ success: false, error: { code: 'TOKEN_EXPIRED', message: 'Token已过期' } })
    }

    (req as any).userId = decoded.userId
    next()
  } catch (error) {
    res.status(401).json({ success: false, error: { code: 'INVALID_TOKEN', message: '无效的Token' } })
  }
}