<template>
  <div class="credit-config">
    <!-- 积分交易记录卡片：按用户筛选，展示积分变动明细 -->
    <el-card>
      <template #header>
        <div class="card-header">
          <span>积分交易记录</span>
          <div class="header-right">
            <!-- 按用户筛选 -->
            <el-select v-model="userId" placeholder="选择用户" clearable filterable style="width: 200px" @change="fetchList">
              <el-option v-for="u in users" :key="u.id" :label="`${u.friendly_id || u.username} (${u.username})`" :value="u.id" />
            </el-select>
            <el-button type="primary" @click="fetchList">刷新</el-button>
          </div>
        </div>
      </template>

      <el-table :data="list" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="id" label="ID" width="70" align="center" />
        <el-table-column label="用户" width="160">
          <template #default="{ row }">
            <span>{{ row.friendly_id || row.username || '用户#' + row.user_id }}</span>
          </template>
        </el-table-column>
        <el-table-column label="类型" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="typeTag(row.type)" size="small">{{ typeLabel(row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="amount" label="变动" width="100" align="center">
          <template #default="{ row }">
            <span :style="{ color: row.amount > 0 ? '#10b981' : '#ef4444', fontWeight: 'bold' }">
              {{ row.amount > 0 ? '+' : '' }}{{ row.amount }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="说明" min-width="200" />
        <el-table-column prop="created_at" label="时间" width="180" />
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :total="total"
          layout="total, prev, pager, next"
          @current-change="fetchList"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import request from '@/api/request'
import { getUserList } from '@/api/user'

const list = ref<any[]>([])
const loading = ref(false)
const page = ref(1)
const pageSize = ref(20)
const total = ref(0)
const userId = ref<number | undefined>(undefined)
const users = ref<any[]>([])

// 积分变动类型对应的标签颜色
const typeTag = (type: string) => {
  const map: Record<string, string> = { consume: 'danger', recharge: 'success', admin_adjust: 'warning', refund: 'info' }
  return map[type] || 'info'
}

// 积分变动类型的中文名称
const typeLabel = (type: string) => {
  const map: Record<string, string> = { consume: '消费', recharge: '充值', admin_adjust: '管理员调整', refund: '退款' }
  return map[type] || type
}

// 获取积分交易记录（可按用户筛选）
const fetchList = async () => {
  loading.value = true
  try {
    const params: any = { page: page.value, size: pageSize.value }
    if (userId.value) params.user_id = userId.value
    const res = await request.get('/admin/credits', { params })
    if (res.code === 0 && res.data) {
      list.value = res.data.list
      total.value = res.data.total
    }
  } catch (e) {
    console.error('获取积分记录失败', e)
  } finally {
    loading.value = false
  }
}

// 获取用户列表，用于筛选下拉框
const fetchUsers = async () => {
  try {
    const res = await getUserList({ page: 1, size: 1000 })
    if (res.code === 0 && res.data) {
      users.value = res.data.list || []
    }
  } catch (e) {
    console.error('获取用户列表失败', e)
  }
}

onMounted(() => {
  fetchList()
  fetchUsers()
})
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.header-right {
  display: flex;
  gap: 12px;
  align-items: center;
}
.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>