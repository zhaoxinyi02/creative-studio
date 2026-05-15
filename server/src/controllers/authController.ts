import { Request, Response, NextFunction } from 'express'
import { User, initDefaultPlans } from '../models'
import bcrypt from 'bcryptjs'
import jwt from 'jwt-simple'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d'

// 生成Token
const generateToken = (userId: string) => {
  return jwt.encode({ userId, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 }, JWT_SECRET)
}

// 注册
export const register = async (req: Request, res: Response) => {
  try {
    const { email, password, nickname } = req.body

    // 检查邮箱是否已存在
    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(400).json({ success: false, error: { code: 'EMAIL_EXISTS', message: '该邮箱已被注册' } })
    }

    // 获取免费计划
    await initDefaultPlans()
    const freePlan = await User.findOne({ code: 'free' }).model('Plan').findOne({ code: 'free' })

    // 创建用户
    const passwordHash = await bcrypt.hash(password, 10)
    const user = await User.create({
      email,
      passwordHash,
      nickname: nickname || '新用户',
      subscription: {
        planId: freePlan?._id,
        status: 'active',
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        dailyUsage: 0,
        lastUsageDate: new Date()
      }
    })

    const token = generateToken(user._id.toString())

    res.status(201).json({
      success: true,
      data: {
        user: {
          id: user._id,
          email: user.email,
          nickname: user.nickname,
          avatar: user.avatar,
          subscription: {
            plan: 'free',
            dailyUsage: 0
          }
        },
        token,
        expiresIn: JWT_EXPIRES_IN
      }
    })
  } catch (error: any) {
    res.status(500).json({ success: false, error: { message: error.message } })
  }
}

// 登录
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body

    // 查找用户
    const user = await User.findOne({ email })
    if (!user) {
      return res.status(401).json({ success: false, error: { code: 'INVALID_CREDENTIALS', message: '邮箱或密码错误' } })
    }

    // 验证密码
    const isValid = await bcrypt.compare(password, user.passwordHash)
    if (!isValid) {
      return res.status(401).json({ success: false, error: { code: 'INVALID_CREDENTIALS', message: '邮箱或密码错误' } })
    }

    const token = generateToken(user._id.toString())

    res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          email: user.email,
          nickname: user.nickname,
          avatar: user.avatar,
          subscription: {
            plan: 'free',
            dailyUsage: user.subscription?.dailyUsage || 0
          }
        },
        token,
        expiresIn: JWT_EXPIRES_IN
      }
    })
  } catch (error: any) {
    res.status(500).json({ success: false, error: { message: error.message } })
  }
}

// 获取当前用户
export const me = async (req: Request, res: Response) => {
  try {
    const user = await User.findById((req as any).userId)
    if (!user) {
      return res.status(404).json({ success: false, error: { message: '用户不存在' } })
    }

    res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          email: user.email,
          nickname: user.nickname,
          avatar: user.avatar,
          subscription: {
            plan: 'free',
            dailyUsage: user.subscription?.dailyUsage || 0
          }
        }
      }
    })
  } catch (error: any) {
    res.status(500).json({ success: false, error: { message: error.message } })
  }
}

// 登出
export const logout = async (req: Request, res: Response) => {
  res.json({ success: true, data: { message: '已退出登录' } })
}

// 刷新Token
export const refresh = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const token = generateToken(userId)
    res.json({ success: true, data: { token, expiresIn: JWT_EXPIRES_IN } })
  } catch (error: any) {
    res.status(500).json({ success: false, error: { message: error.message } })
  }
}