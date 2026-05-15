<template>
  <div class="profile-container">
    <div class="page-header">
      <h2>个人设置</h2>
      <p>管理您的个人信息和账户设置</p>
    </div>

    <el-row :gutter="24">
      <el-col :span="16">
        <el-card class="profile-card">
          <template #header>
            <div class="card-header">
              <span>基本信息</span>
            </div>
          </template>
          <el-form :model="profileForm" label-width="100px" ref="formRef">
            <el-form-item label="昵称">
              <el-input v-model="profileForm.nickname" placeholder="请输入昵称" />
            </el-form-item>
            <el-form-item label="邮箱">
              <el-input v-model="profileForm.email" placeholder="邮箱" disabled />
            </el-form-item>
            <el-form-item label="个人简介">
              <el-input
                v-model="profileForm.bio"
                type="textarea"
                :rows="3"
                placeholder="请输入个人简介"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="saving" @click="handleSaveProfile">保存修改</el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <el-card class="password-card" style="margin-top: 24px">
          <template #header>
            <div class="card-header">
              <span>修改密码</span>
            </div>
          </template>
          <el-form :model="passwordForm" :rules="passwordRules" label-width="100px" ref="passwordFormRef">
            <el-form-item label="原密码" prop="oldPassword">
              <el-input v-model="passwordForm.oldPassword" type="password" show-password />
            </el-form-item>
            <el-form-item label="新密码" prop="newPassword">
              <el-input v-model="passwordForm.newPassword" type="password" show-password />
            </el-form-item>
            <el-form-item label="确认密码" prop="confirmPassword">
              <el-input v-model="passwordForm.confirmPassword" type="password" show-password />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="changingPassword" @click="handleChangePassword">修改密码</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card class="usage-card">
          <template #header>
            <div class="card-header">
              <span>使用统计</span>
            </div>
          </template>
          <div class="usage-content">
            <div class="usage-item">
              <div class="usage-label">本月使用次数</div>
              <div class="usage-value">{{ userStore.usage?.monthly?.used || 0 }}</div>
              <div class="usage-limit">/ {{ userStore.usage?.monthly?.limit || 0 }} 次</div>
            </div>
            <el-progress
              :percentage="getUsagePercentage()"
              :color="getUsageColor()"
              style="margin: 16px 0"
            />
            <div class="usage-detail">
              <div class="detail-item">
                <span>免费额度</span>
                <span>{{ userStore.user?.plan?.name || '免费版' }}</span>
              </div>
              <div class="detail-item">
                <span>注册时间</span>
                <span>{{ formatDate(userStore.user?.createdAt) }}</span>
              </div>
              <div class="detail-item">
                <span>最后活跃</span>
                <span>{{ formatDate(userStore.user?.lastActiveAt) }}</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useUserStore } from '../stores/user'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'

const userStore = useUserStore()
const formRef = ref<FormInstance>()
const passwordFormRef = ref<FormInstance>()
const saving = ref(false)
const changingPassword = ref(false)

const profileForm = reactive({
  nickname: '',
  email: '',
  bio: ''
})

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const validateConfirmPassword = (rule: any, value: string, callback: any) => {
  if (value !== passwordForm.newPassword) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const passwordRules: FormRules = {
  oldPassword: [
    { required: true, message: '请输入原密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码至少6个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

onMounted(() => {
  if (userStore.user) {
    profileForm.nickname = userStore.user.nickname || ''
    profileForm.email = userStore.user.email || ''
    profileForm.bio = userStore.user.bio || ''
  }
  userStore.fetchUsage()
})

const getUsagePercentage = () => {
  const used = userStore.usage?.monthly?.used || 0
  const limit = userStore.usage?.monthly?.limit || 0
  return limit > 0 ? Math.round((used / limit) * 100) : 0
}

const getUsageColor = () => {
  const percentage = getUsagePercentage()
  if (percentage >= 90) return '#f56c6c'
  if (percentage >= 70) return '#e6a23c'
  return '#67c23a'
}

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

const handleSaveProfile = async () => {
  saving.value = true
  try {
    await userStore.updateUserProfile({
      nickname: profileForm.nickname,
      bio: profileForm.bio
    })
    ElMessage.success('保存成功')
  } catch (error: any) {
    ElMessage.error(error.response?.data?.error?.message || '保存失败')
  } finally {
    saving.value = false
  }
}

const handleChangePassword = async () => {
  if (!passwordFormRef.value) return

  await passwordFormRef.value.validate(async (valid) => {
    if (valid) {
      changingPassword.value = true
      try {
        await userStore.updatePassword(passwordForm.oldPassword, passwordForm.newPassword)
        ElMessage.success('密码修改成功')
        passwordForm.oldPassword = ''
        passwordForm.newPassword = ''
        passwordForm.confirmPassword = ''
      } catch (error: any) {
        ElMessage.error(error.response?.data?.error?.message || '密码修改失败')
      } finally {
        changingPassword.value = false
      }
    }
  })
}
</script>

<style scoped>
.profile-container {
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
  font-weight: 600;
}

.usage-content {
  padding: 8px 0;
}

.usage-item {
  text-align: center;
  padding: 16px 0;
}

.usage-label {
  color: #909399;
  font-size: 14px;
  margin-bottom: 8px;
}

.usage-value {
  font-size: 36px;
  font-weight: 600;
  color: #303133;
}

.usage-limit {
  color: #c0c4cc;
  font-size: 14px;
  margin-top: 4px;
}

.usage-detail {
  margin-top: 24px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid #ebeef5;
}

.detail-item:last-child {
  border-bottom: none;
}

.detail-item span:first-child {
  color: #606266;
}

.detail-item span:last-child {
  color: #303133;
}
</style>
