<template>
  <div class="system-config">
    <el-row :gutter="20">
      <el-col :span="24" class="mb-4">
          <!-- 基础设置：系统名称、描述、客服邮箱 -->
          <el-card>
            <template #header><span>基础设置</span></template>
          <el-form :model="basicConfig" label-width="120px" class="config-form">
            <el-form-item label="系统名称">
              <el-input v-model="basicConfig.site_name" placeholder="Extract" />
            </el-form-item>
            <el-form-item label="系统描述">
              <el-input v-model="basicConfig.site_description" type="textarea" :rows="3" placeholder="AI 视频智能解析工具" />
            </el-form-item>
            <el-form-item label="客服邮箱">
              <el-input v-model="basicConfig.support_email" placeholder="support@example.com" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveSettings(basicConfig)" :loading="saving">保存设置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <el-col :span="24" class="mb-4">
          <!-- 积分设置：注册赠送、解析消耗 -->
          <el-card>
            <template #header><span>积分设置</span></template>
          <el-form :model="creditConfig" label-width="140px">
            <el-form-item label="注册赠送积分">
              <el-input-number v-model="creditConfig.register_credits" :min="0" :max="1000" />
              <span class="form-tip">新用户注册时赠送的积分数量</span>
            </el-form-item>
            <el-form-item label="视频解析消耗积分">
              <el-input-number v-model="creditConfig.parse_cost" :min="1" :max="100" />
              <span class="form-tip">每次视频解析消耗的积分</span>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveSettings(creditConfig)" :loading="saving">保存设置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <el-col :span="24" class="mb-4">
          <!-- 安全设置：登录尝试次数、锁定时间 -->
          <el-card>
            <template #header><span>安全设置</span></template>
          <el-form :model="securityConfig" label-width="140px">
            <el-form-item label="登录尝试次数">
              <el-input-number v-model="securityConfig.max_login_attempts" :min="3" :max="20" />
              <span class="form-tip">超过此次数后账号临时锁定</span>
            </el-form-item>
            <el-form-item label="锁定时间（分钟）">
              <el-input-number v-model="securityConfig.lockout_minutes" :min="5" :max="60" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveSettings(securityConfig)" :loading="saving">保存设置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <el-col :span="24" class="mb-4">
          <!-- 系统信息：展示运行环境信息（只读） -->
          <el-card>
            <template #header><span>系统信息</span></template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="Node.js 版本">{{ systemInfo.nodeVersion }}</el-descriptions-item>
            <el-descriptions-item label="运行环境">{{ systemInfo.environment }}</el-descriptions-item>
            <el-descriptions-item label="数据库类型">MySQL</el-descriptions-item>
            <el-descriptions-item label="API 地址">{{ systemInfo.apiUrl }}</el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import request from '@/api/request'

// 保存中状态
const saving = ref(false)

// 基础设置表单数据
const basicConfig = ref<any>({
  site_name: 'Extract',
  site_description: 'AI 视频智能解析工具',
  support_email: ''
})

// 积分设置表单数据
const creditConfig = ref<any>({
  register_credits: 10,
  parse_cost: 1
})

// 安全设置表单数据
const securityConfig = ref<any>({
  max_login_attempts: 5,
  lockout_minutes: 30
})

// 系统信息（只读）
const systemInfo = ref({
  nodeVersion: '',
  environment: '',
  apiUrl: ''
})

// 加载系统设置数据
const loadSettings = async () => {
  try {
    const res = await request.get('/admin/settings')
    if (res.code === 0 && res.data) {
      const data = res.data
      if (data.site_name) basicConfig.value.site_name = data.site_name
      if (data.site_description) basicConfig.value.site_description = data.site_description
      if (data.support_email) basicConfig.value.support_email = data.support_email
      if (data.register_credits) creditConfig.value.register_credits = parseInt(data.register_credits)
      if (data.parse_cost) creditConfig.value.parse_cost = parseInt(data.parse_cost)
      if (data.max_login_attempts) securityConfig.value.max_login_attempts = parseInt(data.max_login_attempts)
      if (data.lockout_minutes) securityConfig.value.lockout_minutes = parseInt(data.lockout_minutes)
    }
  } catch (e) {
    console.error('加载系统设置失败', e)
  }
}

// 保存设置（基础/积分/安全共用此方法）
const saveSettings = async (config: any) => {
  saving.value = true
  try {
    const res = await request.put('/admin/settings', config)
    if (res.code === 0) {
      ElMessage.success('设置已保存')
    } else {
      ElMessage.error(res.message || '保存失败')
    }
  } catch (e) {
    ElMessage.error('保存失败')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  systemInfo.value.nodeVersion = navigator.userAgent.includes('Node') ? '24.x' : '-'
  systemInfo.value.environment = 'production'
  systemInfo.value.apiUrl = import.meta.env.VITE_API_BASE_URL || '/api'
  loadSettings()
})
</script>

<style scoped>
.system-config { padding: 0; }
.mb-4 { margin-bottom: 20px; }
.config-form { max-width: 600px; }
.form-tip { margin-left: 10px; font-size: 12px; color: #909399; }
</style>