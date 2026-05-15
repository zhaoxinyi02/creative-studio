<template>
  <div class="subscription-container">
    <div class="page-header">
      <h2>订阅管理</h2>
      <p>选择适合您的订阅方案，解锁更多功能</p>
    </div>

    <div class="current-plan" v-if="userStore.currentPlan">
      <el-card>
        <div class="current-plan-content">
          <div class="current-info">
            <span class="label">当前方案</span>
            <span class="plan-name">{{ userStore.currentPlan.name }}</span>
          </div>
          <div class="current-info">
            <span class="label">到期时间</span>
            <span class="plan-date">{{ formatDate(userStore.currentPlan.expiresAt) }}</span>
          </div>
          <el-button type="danger" plain @click="handleCancel">取消订阅</el-button>
        </div>
      </el-card>
    </div>

    <div class="plans-grid">
      <el-card
        v-for="plan in plans"
        :key="plan._id"
        :class="['plan-card', { 'plan-card-featured': plan.featured }]"
        shadow="hover"
      >
        <div v-if="plan.featured" class="featured-tag">推荐</div>
        <div class="plan-header">
          <h3>{{ plan.name }}</h3>
          <div class="plan-price">
            <span class="currency">¥</span>
            <span class="amount">{{ plan.price }}</span>
            <span class="period">/{{ plan.period }}</span>
          </div>
        </div>
        <div class="plan-features">
          <div class="feature-item">
            <el-icon color="#67c23a"><CircleCheckFilled /></el-icon>
            <span>每月 {{ plan.features.monthlyLimit }} 次创作</span>
          </div>
          <div class="feature-item">
            <el-icon color="#67c23a"><CircleCheckFilled /></el-icon>
            <span>{{ plan.features.platforms.join('、') }}</span>
          </div>
          <div class="feature-item" v-if="plan.features.aiModel">
            <el-icon color="#67c23a"><CircleCheckFilled /></el-icon>
            <span>{{ plan.features.aiModel }}</span>
          </div>
          <div class="feature-item" v-if="plan.features.priority">
            <el-icon color="#67c23a"><CircleCheckFilled /></el-icon>
            <span>优先排队</span>
          </div>
          <div class="feature-item" v-if="plan.features.analytics">
            <el-icon color="#67c23a"><CircleCheckFilled /></el-icon>
            <span>数据分析</span>
          </div>
          <div class="feature-item" v-if="plan.features.support">
            <el-icon color="#67c23a"><CircleCheckFilled /></el-icon>
            <span>{{ plan.features.support }}</span>
          </div>
        </div>
        <el-button
          :type="plan.featured ? 'primary' : 'default'"
          :disabled="isCurrentPlan(plan._id)"
          @click="handleSubscribe(plan)"
          class="plan-button"
        >
          {{ isCurrentPlan(plan._id) ? '当前方案' : '立即订阅' }}
        </el-button>
      </el-card>
    </div>

    <el-dialog v-model="subscribeDialogVisible" title="确认订阅" width="400px">
      <div class="subscribe-confirm">
        <p>您即将订阅 <strong>{{ selectedPlan?.name }}</strong></p>
        <p>价格：<strong>¥{{ selectedPlan?.price }}/{{ selectedPlan?.period }}</strong></p>
        <el-divider />
        <el-form :model="paymentForm" label-width="80px">
          <el-form-item label="支付方式">
            <el-select v-model="paymentForm.method" style="width: 100%">
              <el-option label="微信支付" value="wechat" />
              <el-option label="支付宝" value="alipay" />
              <el-option label="银行卡" value="card" />
            </el-select>
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="subscribeDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="subscribing" @click="confirmSubscribe">确认支付</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useUserStore } from '../stores/user'
import { getPlans, createSubscription, cancelSubscription } from '../api/subscription'
import { ElMessage, ElMessageBox } from 'element-plus'

const userStore = useUserStore()
const plans = ref<any[]>([])
const subscribeDialogVisible = ref(false)
const selectedPlan = ref<any>(null)
const subscribing = ref(false)

const paymentForm = reactive({
  method: 'wechat'
})

import { reactive } from 'vue'

onMounted(async () => {
  plans.value = await getPlans()
  await userStore.fetchCurrentPlan()
})

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

const isCurrentPlan = (planId: string) => {
  return userStore.currentPlan?._id === planId
}

const handleSubscribe = (plan: any) => {
  selectedPlan.value = plan
  subscribeDialogVisible.value = true
}

const confirmSubscribe = async () => {
  if (!selectedPlan.value) return

  subscribing.value = true
  try {
    await createSubscription(selectedPlan.value._id, paymentForm.method)
    ElMessage.success('订阅成功')
    subscribeDialogVisible.value = false
    userStore.fetchCurrentPlan()
  } catch (error: any) {
    ElMessage.error(error.response?.data?.error?.message || '订阅失败')
  } finally {
    subscribing.value = false
  }
}

const handleCancel = async () => {
  try {
    await ElMessageBox.confirm('确定要取消订阅吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await cancelSubscription()
    ElMessage.success('已取消订阅')
    userStore.fetchCurrentPlan()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('取消失败')
    }
  }
}
</script>

<style scoped>
.subscription-container {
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

.current-plan {
  margin-bottom: 32px;
}

.current-plan-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.current-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.current-info .label {
  color: #909399;
  font-size: 14px;
}

.current-info .plan-name {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.current-info .plan-date {
  font-size: 16px;
  color: #606266;
}

.plans-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
}

.plan-card {
  position: relative;
  transition: transform 0.3s, box-shadow 0.3s;
}

.plan-card:hover {
  transform: translateY(-4px);
}

.plan-card-featured {
  border: 2px solid #409eff;
}

.featured-tag {
  position: absolute;
  top: -12px;
  left: 50%;
  transform: translateX(-50%);
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  padding: 4px 16px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.plan-header {
  text-align: center;
  padding-bottom: 16px;
  border-bottom: 1px solid #ebeef5;
}

.plan-header h3 {
  font-size: 18px;
  color: #303133;
  margin-bottom: 12px;
}

.plan-price {
  display: flex;
  align-items: baseline;
  justify-content: center;
}

.currency {
  font-size: 16px;
  color: #f56c6c;
}

.amount {
  font-size: 36px;
  font-weight: 600;
  color: #f56c6c;
}

.period {
  font-size: 14px;
  color: #909399;
}

.plan-features {
  padding: 24px 0;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
  color: #606266;
  font-size: 14px;
}

.plan-button {
  width: 100%;
  margin-top: 16px;
}

.subscribe-confirm p {
  margin: 8px 0;
  color: #606266;
}

.subscribe-confirm strong {
  color: #303133;
}
</style>
