<template>
  <div class="generate-container">
    <div class="page-header">
      <h2>AI内容创作</h2>
      <p>选择平台和内容类型，让AI帮您生成优质内容</p>
    </div>

    <el-row :gutter="24">
      <el-col :span="16">
        <el-card class="form-card">
          <template #header>
            <div class="card-header">
              <span>创作设置</span>
            </div>
          </template>
          <el-form :model="form" label-width="100px">
            <el-form-item label="创作类型">
              <el-select v-model="form.type" placeholder="请选择创作类型" size="large" style="width: 100%">
                <el-option label="帖子标题" value="title" />
                <el-option label="正文内容" value="body" />
                <el-option label="视频脚本" value="script" />
                <el-option label="标签推荐" value="tags" />
              </el-select>
            </el-form-item>
            <el-form-item label="目标平台">
              <el-select v-model="form.platform" placeholder="请选择目标平台" size="large" style="width: 100%">
                <el-option label="小红书" value="xiaohongshu" />
                <el-option label="抖音" value="douyin" />
                <el-option label="B站" value="bilibili" />
                <el-option label="视频号" value="wechat_video" />
                <el-option label="微博" value="weibo" />
                <el-option label="微信公众号" value="wechat_official" />
              </el-select>
            </el-form-item>
            <el-form-item label="创作主题">
              <el-input
                v-model="form.input"
                type="textarea"
                :rows="4"
                placeholder="请输入您的创作主题或关键词，例如：分享一款最近在用的护肤品，主打补水保湿功效..."
                size="large"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" size="large" :loading="loading" @click="handleGenerate" style="width: 100%">
                <el-icon v-if="!loading"><MagicStick /></el-icon>
                {{ loading ? 'AI创作中...' : '开始创作' }}
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="tips-card">
          <template #header>
            <div class="card-header">
              <span>使用提示</span>
            </div>
          </template>
          <div class="tips-content">
            <div class="tip-item">
              <el-icon color="#409eff"><InfoFilled /></el-icon>
              <div>
                <h4>内容类型说明</h4>
                <p>标题：吸引眼球的帖子标题</p>
                <p>正文：完整的帖子正文内容</p>
                <p>脚本：视频拍摄脚本和台词</p>
                <p>标签：热门标签推荐</p>
              </div>
            </div>
            <el-divider />
            <div class="tip-item">
              <el-icon color="#67c23a"><CircleCheckFilled /></el-icon>
              <div>
                <h4>创作技巧</h4>
                <p>主题描述越详细，生成内容越精准</p>
                <p>可以指定目标受众或内容风格</p>
                <p>使用数字和emoji增加吸引力</p>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card v-if="result" class="result-card" style="margin-top: 24px">
      <template #header>
        <div class="card-header">
          <span>创作结果</span>
          <el-tag type="success">{{ getTypeLabel(form.type) }}</el-tag>
        </div>
      </template>
      <div class="result-content">
        <div v-for="(item, index) in result.alternatives" :key="index" class="result-item">
          <div class="result-label">{{ index + 1 }}</div>
          <div class="result-text">{{ item }}</div>
          <el-button text @click="copyContent(item)">
            <el-icon><DocumentCopy /></el-icon>
          </el-button>
        </div>
      </div>
      <div class="result-footer">
        <el-button type="primary" @click="handleRegenerate">重新生成</el-button>
        <el-button @click="saveToHistory">保存到历史</el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { generateContent } from '../api/content'
import { useUserStore } from '../stores/user'
import { ElMessage } from 'element-plus'

const userStore = useUserStore()
const loading = ref(false)
const result = ref<any>(null)

const form = reactive({
  type: 'body',
  platform: 'xiaohongshu',
  input: ''
})

const getTypeLabel = (type: string) => {
  const labels: Record<string, string> = {
    title: '标题',
    body: '正文',
    script: '脚本',
    tags: '标签'
  }
  return labels[type] || type
}

const handleGenerate = async () => {
  if (!form.input.trim()) {
    ElMessage.warning('请输入创作主题')
    return
  }

  loading.value = true
  try {
    result.value = await generateContent(form)
    ElMessage.success('创作完成')
  } catch (error: any) {
    ElMessage.error(error.response?.data?.error?.message || '创作失败')
  } finally {
    loading.value = false
  }
}

const handleRegenerate = () => {
  handleGenerate()
}

const copyContent = (content: string) => {
  navigator.clipboard.writeText(content)
  ElMessage.success('已复制到剪贴板')
}

const saveToHistory = () => {
  ElMessage.success('已保存到历史记录')
}
</script>

<style scoped>
.generate-container {
  max-width: 1200px;
}

.page-header {
  margin-bottom: 24px;
}

.page-header h2 {
  font-size: 24px;
  color: #303133;
  margin-bottom: 8px;
}

.page-header p {
  color: #909399;
  font-size: 14px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.form-card,
.result-card {
  margin-bottom: 24px;
}

.tips-card {
  height: fit-content;
}

.tips-content {
  padding: 8px 0;
}

.tip-item {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.tip-item h4 {
  color: #303133;
  margin-bottom: 8px;
  font-size: 14px;
}

.tip-item p {
  color: #606266;
  font-size: 13px;
  line-height: 1.6;
  margin: 4px 0;
}

.result-content {
  padding: 16px 0;
}

.result-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  background-color: #f5f7fa;
  border-radius: 8px;
  margin-bottom: 12px;
}

.result-label {
  width: 24px;
  height: 24px;
  background-color: #409eff;
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  flex-shrink: 0;
}

.result-text {
  flex: 1;
  line-height: 1.6;
  color: #303133;
  white-space: pre-wrap;
}

.result-footer {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}
</style>
