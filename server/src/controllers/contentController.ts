import { Request, Response } from 'express'
import { Content, User, Usage } from '../models'

// 平台Prompt映射
const platformPrompts: Record<string, string> = {
  xiaohongshu: '小红书风格：种草属性强，喜欢分享实用经验和生活方式，emoji丰富',
  douyin: '抖音风格：短视频向，喜欢炫酷、有趣、节奏快的内容',
  bilibili: 'B站风格：年轻化、专业向，喜欢有梗、有干货的内容',
  wechat_video: '视频号风格：中老年人群为主，内容要接地气、易理解',
  all: '通用风格：适合所有平台'
}

const stylePrompts: Record<string, string> = {
  professional: '专业严谨，用数据和事实说话',
  humorous: '幽默风趣，善用段子增加趣味性',
  emotional: '情感充沛，容易引发共鸣',
  casual: '轻松随意，像朋友聊天一样'
}

// 生成内容
export const generate = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { type, platform, input } = req.body

    // 简单模拟AI生成（实际项目中需要调用OpenAI API）
    let content = ''
    const alternatives: string[] = []

    if (type === 'title') {
      const topic = input.topic || ''
      const keywords = (input.keywords || []).join('、')
      const style = stylePrompts[input.style] || stylePrompts.professional

      content = `📚 ${topic}的5个高效学习方法｜亲测有效！`
      alternatives = [
        `🔥 ${topic}指南｜学会这些就够了`,
        `💡 ${topic}攻略｜新手必看收藏`,
        `✨ ${topic}秘籍｜学霸都在用`
      ]
    } else if (type === 'body') {
      const topic = input.topic || input.title || ''
      const platformStyle = platformPrompts[platform] || platformPrompts.all

      content = `${platformStyle}\n\n今天分享关于"${topic}"的经验：\n\n1️⃣ 第一点：打牢基础\n循序渐进，不要急于求成\n\n2️⃣ 第二点：实践出真知\n光学不练假把式\n\n3️⃣ 第三点：坚持每天进步\n每天进步一点点\n\n你们还有什么问题？评论区告诉我👇`
    } else if (type === 'script') {
      const topic = input.topic || ''

      content = `【开场钩子 0-5秒】\n你们有没有遇到过这种情况：${topic}\n\n【主体内容 5-50秒】\n今天我来教你三招...\n\n【结尾引导 50-60秒】\n觉得有用的话，记得点赞+收藏！\n我们下期再见👋`
    } else if (type === 'tags') {
      const keywords = input.keywords || []
      content = keywords.map((k: string) => `#${k}`).join(' ')
    }

    // 保存内容记录
    const newContent = await Content.create({
      userId,
      type,
      platform,
      input,
      output: { content, alternatives },
      usage: { aiModel: 'gpt-4-turbo', tokens: 200, latency: 1500 },
      status: 'completed'
    })

    // 更新用量
    const today = new Date().toISOString().split('T')[0]
    await Usage.findOneAndUpdate(
      { userId, date: today },
      { $inc: { totalGeneration: 1, totalTokens: 200 } },
      { upsert: true }
    )

    // 更新用户当日使用次数
    const user = await User.findById(userId)
    if (user) {
      const lastDate = user.subscription?.lastUsageDate?.toISOString().split('T')[0]
      if (lastDate !== today) {
        await User.updateOne({ _id: userId }, { $set: { 'subscription.dailyUsage': 1, 'subscription.lastUsageDate': new Date() } })
      } else {
        await User.updateOne({ _id: userId }, { $inc: { 'subscription.dailyUsage': 1 } })
      }
    }

    res.json({
      success: true,
      data: {
        id: newContent._id,
        type,
        platform,
        output: { content, alternatives },
        usage: { tokens: 200, latency: 1500 }
      }
    })
  } catch (error: any) {
    res.status(500).json({ success: false, error: { message: error.message } })
  }
}

// 获取历史记录
export const getHistory = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { page = 1, limit = 20, type } = req.query

    const query: any = { userId }
    if (type) query.type = type

    const skip = (Number(page) - 1) * Number(limit)

    const [contents, total] = await Promise.all([
      Content.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).lean(),
      Content.countDocuments(query)
    ])

    res.json({
      success: true,
      data: {
        contents,
        pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) }
      }
    })
  } catch (error: any) {
    res.status(500).json({ success: false, error: { message: error.message } })
  }
}

// 删除记录
export const deleteContent = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { id } = req.params

    const result = await Content.deleteOne({ _id: id, userId })
    if (result.deletedCount === 0) {
      return res.status(404).json({ success: false, error: { message: '内容记录不存在' } })
    }

    res.json({ success: true, data: { success: true } })
  } catch (error: any) {
    res.status(500).json({ success: false, error: { message: error.message } })
  }
}

// 获取单条记录
export const getById = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { id } = req.params

    const content = await Content.findOne({ _id: id, userId })
    if (!content) {
      return res.status(404).json({ success: false, error: { message: '内容记录不存在' } })
    }

    res.json({ success: true, data: content })
  } catch (error: any) {
    res.status(500).json({ success: false, error: { message: error.message } })
  }
}