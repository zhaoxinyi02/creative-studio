import { Request, Response } from 'express'
import { User, Usage, Plan } from '../models'

// 获取用户资料
export const getProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const user = await User.findById(userId).lean()

    if (!user) {
      return res.status(404).json({ success: false, error: { message: '用户不存在' } })
    }

    res.json({
      success: true,
      data: {
        id: user._id,
        email: user.email,
        nickname: user.nickname,
        avatar: user.avatar,
        createdAt: user.createdAt
      }
    })
  } catch (error: any) {
    res.status(500).json({ success: false, error: { message: error.message } })
  }
}

// 更新用户资料
export const updateProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { nickname, avatar } = req.body

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: { nickname, avatar, updatedAt: new Date() } },
      { new: true }
    )

    res.json({
      success: true,
      data: {
        id: user?._id,
        email: user?.email,
        nickname: user?.nickname,
        avatar: user?.avatar
      }
    })
  } catch (error: any) {
    res.status(500).json({ success: false, error: { message: error.message } })
  }
}

// 获取使用统计
export const getUsage = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const today = new Date().toISOString().split('T')[0]

    // 获取今日用量
    const todayUsage = await Usage.findOne({ userId, date: today })

    // 获取最近7天趋势
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    const weekUsage = await Usage.find({
      userId,
      date: { $gte: weekAgo.toISOString().split('T')[0], $lte: today }
    }).sort({ date: 1 })

    // 计算本月用量
    const monthStart = new Date(new Date().setDate(1)).toISOString().split('T')[0]
    const monthUsage = await Usage.aggregate([
      { $match: { userId, date: { $gte: monthStart } } },
      { $group: { _id: null, total: { $sum: '$totalGeneration' }, tokens: { $sum: '$totalTokens' } } }
    ])

    const limits = { daily: 50, monthly: 1000 }

    res.json({
      success: true,
      data: {
        today: todayUsage?.totalGeneration || 0,
        todayTokens: todayUsage?.totalTokens || 0,
        thisWeek: weekUsage.reduce((sum, u) => sum + u.totalGeneration, 0),
        thisMonth: monthUsage[0]?.total || 0,
        thisMonthTokens: monthUsage[0]?.tokens || 0,
        limits,
        remainingToday: limits.daily - (todayUsage?.totalGeneration || 0),
        remainingThisMonth: limits.monthly - (monthUsage[0]?.total || 0),
        dailyUsage: weekUsage.map(u => ({ date: u.date, count: u.totalGeneration }))
      }
    })
  } catch (error: any) {
    res.status(500).json({ success: false, error: { message: error.message } })
  }
}

// 修改密码
export const changePassword = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { oldPassword, newPassword } = req.body

    const user = await User.findById(userId)
    if (!user) {
      return res.status(404).json({ success: false, error: { message: '用户不存在' } })
    }

    const bcrypt = require('bcryptjs')
    const isValid = await bcrypt.compare(oldPassword, user.passwordHash)
    if (!isValid) {
      return res.status(401).json({ success: false, error: { message: '原密码错误' } })
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10)
    user.updatedAt = new Date()
    await user.save()

    res.json({ success: true, data: { message: '密码修改成功' } })
  } catch (error: any) {
    res.status(500).json({ success: false, error: { message: error.message } })
  }
}