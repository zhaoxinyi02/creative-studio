import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import authRoutes from './routes/auth'
import contentRoutes from './routes/content'
import userRoutes from './routes/user'
import subscriptionRoutes from './routes/subscription'
import { errorHandler } from './middleware/errorHandler'
import { authMiddleware } from './middleware/auth'

// 加载环境变量
dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000

// 中间件
app.use(cors())
app.use(express.json())

// 公开路由
app.use('/api/auth', authRoutes)
app.use('/api/subscription', subscriptionRoutes)

// 受保护的路由
app.use('/api/content', authMiddleware, contentRoutes)
app.use('/api/user', authMiddleware, userRoutes)

// 错误处理中间件
app.use(errorHandler)

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`)
})

export default app