# Creative Studio - AI内容创作SaaS平台

一个基于AI技术的内容创作平台，支持小红书、抖音、B站等多个平台的内容生成。

## 项目简介

本项目是一个AI辅助内容创作的SaaS工具，帮助用户快速生成高质量的社交媒体内容。支持多种内容类型（标题、正文、视频脚本、标签），并提供灵活的订阅方案。

## 技术栈

### 前端
- Vue 3 + TypeScript
- Vite
- Element Plus
- Pinia
- Vue Router

### 后端
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication

## 功能特性

- 用户注册/登录
- AI内容创作（标题、正文、脚本、标签）
- 多平台内容适配（小红书、抖音、B站、视频号等）
- 创作历史管理
- 订阅方案管理
- 使用量统计

## 快速开始

### 前端
```bash
cd client
npm install
npm run dev
```

### 后端
```bash
cd server
npm install
npm run dev
```

## 项目结构

```
creative-studio/
├── client/          # 前端应用
│   ├── src/
│   │   ├── api/     # API调用
│   │   ├── components/
│   │   ├── router/  # 路由配置
│   │   ├── stores/  # Pinia状态管理
│   │   └── views/   # 页面组件
│   └── vite.config.ts
├── server/          # 后端服务
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   └── routes/
│   └── package.json
└── README.md
```

## License

MIT