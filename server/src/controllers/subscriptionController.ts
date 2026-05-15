import { Request, Response } from 'express'
import { Plan, User } from '../models'

// 获取订阅计划列表
export const getPlans = async (req: Request, res: Response) => {
  try {
    const plans = await Plan.find({ isActive: true }).sort({ sortOrder: 1 }).lean()

    const formattedPlans = plans.map(plan => ({
      id: plan._id,
      name: plan.name,
      code: plan.code,
      description: plan.description,
      price: plan.price,
      limits: plan.limits,
      features: plan.features
    }))

    res.json({ success: true, data: formattedPlans })
  } catch (error: any) {
    res.status(500).json({ success: false, error: { message: error.message } })
  }
}

// 获取当前订阅
export const getCurrent = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const user = await User.findById(userId).populate('subscription.planId')

    if (!user) {
      return res.status(404).json({ success: false, error: { message: '用户不存在' } })
    }

    res.json({
      success: true,
      data: {
        plan: user.subscription?.planId,
        status: user.subscription?.status,
        startDate: user.subscription?.startDate,
        endDate: user.subscription?.endDate
      }
    })
  } catch (error: any) {
    res.status(500).json({ success: false, error: { message: error.message } })
  }
}

// 创建订阅（模拟）
export const create = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { planCode } = req.body

    const plan = await Plan.findOne({ code: planCode })
    if (!plan) {
      return res.status(404).json({ success: false, error: { message: '订阅计划不存在' } })
    }

    // 更新用户订阅
    await User.findByIdAndUpdate(userId, {
      'subscription.planId': plan._id,
      'subscription.status': 'active',
      'subscription.startDate': new Date(),
      'subscription.endDate': new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    })

    res.json({
      success: true,
      data: {
        message: '订阅创建成功',
        plan: {
          name: plan.name,
          code: plan.code,
          startDate: new Date(),
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        }
      }
    })
  } catch (error: any) {
    res.status(500).json({ success: false, error: { message: error.message } })
  }
}

// 取消订阅
export const cancel = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId

    await User.findByIdAndUpdate(userId, {
      'subscription.status': 'cancelled'
    })

    res.json({ success: true, data: { message: '订阅已取消' } })
  } catch (error: any) {
    res.status(500).json({ success: false, error: { message: error.message } })
  }
}