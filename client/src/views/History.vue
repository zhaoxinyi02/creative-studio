<template>
  <div class="history-container">
    <div class="page-header">
      <h2>创作历史</h2>
      <p>查看和管理您的创作记录</p>
    </div>

    <el-card>
      <el-table :data="history" v-loading="loading" stripe>
        <el-table-column prop="createdAt" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column prop="type" label="内容类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getTypeTagType(row.type)">{{ getTypeLabel(row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="platform" label="平台" width="120">
          <template #default="{ row }">
            <el-tag>{{ getPlatformLabel(row.platform) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="input" label="创作主题" min-width="200">
          <template #default="{ row }">
            <span class="input-preview">{{ row.input }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="viewDetail(row)">查看</el-button>
            <el-button link type="danger" @click="deleteItem(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          :page-size="pageSize"
          :total="total"
          layout="total, prev, pager, next"
          @current-change="fetchHistory"
        />
      </div>
    </el-card>

    <el-dialog v-model="dialogVisible" title="内容详情" width="600px">
      <div class="detail-content">
        <div class="detail-item">
          <label>类型：</label>
          <el-tag>{{ getTypeLabel(detail.type) }}</el-tag>
        </div>
        <div class="detail-item">
          <label>平台：</label>
          <el-tag>{{ getPlatformLabel(detail.platform) }}</el-tag>
        </div>
        <div class="detail-item">
          <label>创作主题：</label>
          <p>{{ detail.input }}</p>
        </div>
        <div class="detail-item">
          <label>生成内容：</label>
          <div v-for="(item, index) in detail.alternatives" :key="index" class="content-item">
            <span class="content-index">{{ index + 1 }}</span>
            <span class="content-text">{{ item }}</span>
            <el-button text @click="copyContent(item)">
              <el-icon><DocumentCopy /></el-icon>
            </el-button>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getHistory, deleteContent } from '../api/content'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)
const history = ref<any[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const dialogVisible = ref(false)
const detail = ref<any>({})

onMounted(() => {
  fetchHistory()
})

const fetchHistory = async () => {
  loading.value = true
  try {
    const data = await getHistory(currentPage.value, pageSize.value)
    history.value = data.items
    total.value = data.total
  } catch (error) {
    ElMessage.error('获取历史记录失败')
  } finally {
    loading.value = false
  }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

const getTypeLabel = (type: string) => {
  const labels: Record<string, string> = {
    title: '标题',
    body: '正文',
    script: '脚本',
    tags: '标签'
  }
  return labels[type] || type
}

const getTypeTagType = (type: string) => {
  const types: Record<string, string> = {
    title: 'warning',
    body: 'success',
    script: 'primary',
    tags: 'info'
  }
  return types[type] || 'info'
}

const getPlatformLabel = (platform: string) => {
  const labels: Record<string, string> = {
    xiaohongshu: '小红书',
    douyin: '抖音',
    bilibili: 'B站',
    wechat_video: '视频号',
    weibo: '微博',
    wechat_official: '公众号'
  }
  return labels[platform] || platform
}

const viewDetail = (row: any) => {
  detail.value = row
  dialogVisible.value = true
}

const copyContent = (content: string) => {
  navigator.clipboard.writeText(content)
  ElMessage.success('已复制到剪贴板')
}

const deleteItem = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要删除这条记录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteContent(row._id)
    ElMessage.success('删除成功')
    fetchHistory()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}
</script>

<style scoped>
.history-container {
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

.input-preview {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: block;
  max-width: 300px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.detail-content {
  padding: 8px 0;
}

.detail-item {
  margin-bottom: 16px;
}

.detail-item label {
  color: #606266;
  font-size: 14px;
  margin-bottom: 8px;
  display: block;
}

.detail-item p {
  color: #303133;
  line-height: 1.6;
}

.content-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px;
  background-color: #f5f7fa;
  border-radius: 8px;
  margin-top: 8px;
}

.content-index {
  width: 20px;
  height: 20px;
  background-color: #409eff;
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  flex-shrink: 0;
}

.content-text {
  flex: 1;
  line-height: 1.6;
  color: #303133;
  white-space: pre-wrap;
}
</style>
