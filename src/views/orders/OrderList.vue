<template>
  <div class="order-list">
    <!-- 订单管理卡片：状态筛选、支付方式筛选、刷新 -->
    <el-card>
      <template #header>
        <div class="card-header">
          <span>订单管理</span>
          <div class="header-right">
            <!-- 订单状态筛选 -->
            <el-select v-model="filterStatus" placeholder="订单状态" clearable style="width: 130px" @change="fetchList">
              <el-option label="待支付" value="pending" />
              <el-option label="已支付" value="paid" />
              <el-option label="已退款" value="refunded" />
              <el-option label="已取消" value="cancelled" />
            </el-select>
            <!-- 支付方式筛选 -->
            <el-select v-model="filterProvider" placeholder="支付方式" clearable style="width: 130px" @change="fetchList">
              <el-option label="微信" value="wechat" />
              <el-option label="支付宝" value="alipay" />
              <el-option label="管理员" value="admin" />
            </el-select>
            <el-button type="primary" @click="fetchList">刷新</el-button>
          </div>
        </div>
      </template>

      <el-table :data="list" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="order_no" label="订单号" width="180" show-overflow-tooltip />
        <el-table-column label="用户" width="160">
          <template #default="{ row }">
            <span>{{ row.friendly_id || row.username || '用户#' + row.user_id }}</span>
          </template>
        </el-table-column>
        <el-table-column label="套餐" width="120" align="center">
          <template #default="{ row }">
            <el-tag size="small">{{ row.plan_id }}</el-tag>
            <span style="margin-left: 4px; font-size: 12px; color: #909399;">
              {{ row.amount >= 80 ? '年付' : '月付' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="amount" label="金额" width="90" align="center">
          <template #default="{ row }">
            <span style="font-weight: bold; color: #f5a623;">¥{{ Number(row.amount).toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="支付方式" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.provider === 'wechat' ? 'success' : row.provider === 'alipay' ? 'primary' : 'warning'" size="small">
              {{ row.provider === 'wechat' ? '微信' : row.provider === 'alipay' ? '支付宝' : '管理员' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="statusTag(row.status)" size="small">{{ statusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160" align="center" fixed="right">
          <template #default="{ row }">
            <el-button v-if="row.status === 'pending'" type="success" size="small" @click="handleConfirm(row)" :loading="confirming === row.order_no">
              确认订单
            </el-button>
            <el-button v-if="row.status === 'paid'" type="danger" size="small" @click="handleRefund(row)">
              {{ row.plan_id?.startsWith('credits_') ? '退款' : '退款并收回VIP' }}
            </el-button>
            <span v-else-if="row.status === 'refunded'" style="color: #909399;">已退款</span>
            <span v-else-if="row.status === 'cancelled'" style="color: #909399;">已取消</span>
          </template>
        </el-table-column>
        <el-table-column prop="transaction_id" label="交易号" width="160" show-overflow-tooltip />
        <el-table-column prop="paid_at" label="支付时间" width="160" />
        <el-table-column prop="created_at" label="创建时间" width="160" />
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
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '@/api/request'
import { confirmOrder } from '@/api/user'

const list = ref<any[]>([])
const loading = ref(false)
const page = ref(1)
const pageSize = ref(20)
const total = ref(0)
const filterStatus = ref('')
const filterProvider = ref('')
const confirming = ref('')

// 订单状态对应的标签颜色
const statusTag = (status: string) => {
  const map: Record<string, string> = { pending: 'warning', paid: 'success', refunded: 'info', cancelled: 'danger' }
  return map[status] || 'info'
}

// 订单状态中文名称
const statusLabel = (status: string) => {
  const map: Record<string, string> = { pending: '待支付', paid: '已支付', refunded: '已退款', cancelled: '已取消' }
  return map[status] || status
}

// 获取订单列表（支持状态和支付方式筛选）
const fetchList = async () => {
  loading.value = true
  try {
    const params: any = { page: page.value, size: pageSize.value }
    if (filterStatus.value) params.status = filterStatus.value
    if (filterProvider.value) params.provider = filterProvider.value
    const res = await request.get('/admin/orders', { params })
    if (res.code === 0 && res.data) {
      list.value = res.data.list
      total.value = res.data.total
    }
  } catch (e) {
    console.error('获取订单列表失败', e)
  } finally {
    loading.value = false
  }
}

// 确认订单：管理员手动确认支付，开通VIP并赠送积分
const handleConfirm = async (row: any) => {
  try {
    await ElMessageBox.confirm(
      `确认用户 ${row.friendly_id || row.username} 的 ${row.amount >= 80 ? '年付' : '月付'} 订单 ¥${Number(row.amount).toFixed(2)}？<br>确认后将自动开通 VIP 并赠送 500 积分。`,
      '确认订单',
      { confirmButtonText: '确认开通', cancelButtonText: '取消', type: 'success', dangerouslyUseHTMLString: true }
    )
    confirming.value = row.order_no
    const res = await confirmOrder(row.order_no)
    if (res.code === 0) {
      ElMessage.success(res.message || '订单已确认')
      fetchList()
    } else {
      ElMessage.error(res.message || '确认失败')
    }
  } catch (e: any) {
    if (e !== 'cancel') {
      ElMessage.error('确认失败')
    }
  } finally {
    confirming.value = ''
  }
}

// 退款处理：积分订单退还积分，VIP订单收回VIP
const handleRefund = async (row: any) => {
  const isCredits = row.plan_id?.startsWith('credits_')
  try {
    await ElMessageBox.confirm(
      isCredits
        ? `确定退款积分订单 ${row.order_no}？<br><strong style="color: #f56c6c;">系统将自动扣除该用户购买的对应积分。</strong><br>实际退款金额需线下处理。`
        : `确定退款订单 ${row.order_no}？<br><strong style="color: #f56c6c;">系统将自动收回该用户的 VIP 并扣除 500 积分。</strong><br>实际退款金额需线下处理。`,
      isCredits ? '退款' : '退款并收回VIP',
      { confirmButtonText: '确定退款', cancelButtonText: '取消', type: 'warning', dangerouslyUseHTMLString: true }
    )
    const res = await request.put(`/admin/orders/${row.order_no}/status`, { status: 'refunded' })
    if (res.code === 0) {
      ElMessage.success(isCredits ? '已退款，积分已扣除' : '已退款，VIP已收回')
      fetchList()
    }
  } catch (e: any) {
    if (e !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

onMounted(() => {
  fetchList()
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