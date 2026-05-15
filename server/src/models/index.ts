import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import jwt from 'jwt-simple'

// 连接数据库
const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/creative_studio'
  try {
    await mongoose.connect(uri)
    console.log('✅ MongoDB connected')
  } catch (error) {
    console.error('❌ MongoDB connection error:', error)
    process.exit(1)
  }
}

// 用户Schema
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  nickname: { type: String, default: '新用户' },
  avatar: { type: String, default: '' },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  subscription: {
    planId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan' },
    status: { type: String, enum: ['active', 'expired', 'cancelled'], default: 'active' },
    startDate: Date,
    endDate: Date,
    dailyUsage: { type: Number, default: 0 },
    lastUsageDate: Date
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
})

// 内容Schema
const contentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['title', 'body', 'script', 'tags'], required: true },
  platform: { type: String, enum: ['xiaohongshu', 'douyin', 'bilibili', 'wechat_video', 'all'] },
  input: {
    topic: String,
    keywords: [String],
    style: String,
    length: String,
    title: String
  },
  output: {
    content: String,
    alternatives: [String],
    tags: [String],
    meta: mongoose.Schema.Types.Mixed
  },
  usage: {
    aiModel: String,
    tokens: Number,
    latency: Number
  },
  status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'completed' },
  error: String,
  createdAt: { type: Date, default: Date.now }
})

// 订阅计划Schema
const planSchema = new mongoose.Schema({
  name: String,
  code: { type: String, enum: ['free', 'basic', 'pro', 'team', 'enterprise'], unique: true },
  description: String,
  price: {
    monthly: Number,
    yearly: Number,
    yearlyDiscount: Number
  },
  limits: {
    dailyGenerations: Number,
    monthlyGenerations: Number,
    maxContentLength: Number,
    concurrentJobs: Number
  },
  features: {
    platforms: [String],
    aiModels: [String],
    prioritySupport: Boolean,
    apiAccess: Boolean,
    customBranding: Boolean,
    teamMembers: Number
  },
  isActive: { type: Boolean, default: true },
  sortOrder: Number,
  createdAt: { type: Date, default: Date.now }
})

// 用量记录Schema
const usageSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  date: String, // YYYY-MM-DD格式
  hourlyUsage: { type: Map, of: Number, default: {} },
  totalTokens: { type: Number, default: 0 },
  totalGeneration: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
})

// 模型
export const User = mongoose.model('User', userSchema)
export const Content = mongoose.model('Content', contentSchema)
export const Plan = mongoose.model('Plan', planSchema)
export const Usage = mongoose.model('Usage', usageSchema)

// 默认订阅计划
const defaultPlans = [
  {
    name: '免费版',
    code: 'free',
    description: '适合尝鲜体验',
    price: { monthly: 0, yearly: 0, yearlyDiscount: 1 },
    limits: { dailyGenerations: 5, monthlyGenerations: 100, maxContentLength: 1000, concurrentJobs: 1 },
    features: { platforms: ['xiaohongshu'], aiModels: ['gpt-3.5'], prioritySupport: false, apiAccess: false },
    sortOrder: 1
  },
  {
    name: '基础版',
    code: 'basic',
    description: '适合个人创作者',
    price: { monthly: 99, yearly: 990, yearlyDiscount: 0.83 },
    limits: { dailyGenerations: 50, monthlyGenerations: 1000, maxContentLength: 5000, concurrentJobs: 3 },
    features: { platforms: ['xiaohongshu', 'douyin', 'bilibili'], aiModels: ['gpt-4'], prioritySupport: false, apiAccess: false },
    sortOrder: 2
  },
  {
    name: '专业版',
    code: 'pro',
    description: '适合重度创作者',
    price: { monthly: 299, yearly: 2990, yearlyDiscount: 0.83 },
    limits: { dailyGenerations: 200, monthlyGenerations: 5000, maxContentLength: 10000, concurrentJobs: 5 },
    features: { platforms: ['xiaohongshu', 'douyin', 'bilibili', 'wechat_video'], aiModels: ['gpt-4', 'claude-3'], prioritySupport: true, apiAccess: false },
    sortOrder: 3
  },
  {
    name: '团队版',
    code: 'team',
    description: '适合团队/机构',
    price: { monthly: 799, yearly: 7990, yearlyDiscount: 0.83 },
    limits: { dailyGenerations: 500, monthlyGenerations: 20000, maxContentLength: 20000, concurrentJobs: 10 },
    features: { platforms: ['xiaohongshu', 'douyin', 'bilibili', 'wechat_video'], aiModels: ['gpt-4', 'claude-3'], prioritySupport: true, apiAccess: true, teamMembers: 5 },
    sortOrder: 4
  },
  {
    name: '企业版',
    code: 'enterprise',
    description: '适合企业客户',
    price: { monthly: 2999, yearly: 29990, yearlyDiscount: 0.83 },
    limits: { dailyGenerations: -1, monthlyGenerations: -1, maxContentLength: -1, concurrentJobs: 50 },
    features: { platforms: ['xiaohongshu', 'douyin', 'bilibili', 'wechat_video'], aiModels: ['gpt-4', 'claude-3'], prioritySupport: true, apiAccess: true, customBranding: true },
    sortOrder: 5
  }
]

// 初始化默认计划
export const initDefaultPlans = async () => {
  for (const planData of defaultPlans) {
    const existing = await Plan.findOne({ code: planData.code })
    if (!existing) {
      await Plan.create(planData)
      console.log(`✅ Created plan: ${planData.name}`)
    }
  }
}

export { connectDB }