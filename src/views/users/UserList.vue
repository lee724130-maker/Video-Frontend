<template>
  <div class="user-management">
    <!-- 统计卡片：总用户数、正常用户、封禁用户、总任务数 -->
    <div class="stats-grid">
      <el-card class="stat-card" shadow="hover">
        <div class="stat-content">
          <div class="stat-icon" style="background: #e8f4ff;">
            <el-icon :size="28" color="#409eff"><User /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-label">总用户数</div>
            <div class="stat-value">{{ total }}</div>
          </div>
        </div>
      </el-card>
      
      <el-card class="stat-card" shadow="hover">
        <div class="stat-content">
          <div class="stat-icon" style="background: #e6f7e6;">
            <el-icon :size="28" color="#67c23a"><Check /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-label">正常用户</div>
            <div class="stat-value">{{ activeCount }}</div>
          </div>
        </div>
      </el-card>
      
      <el-card class="stat-card" shadow="hover">
        <div class="stat-content">
          <div class="stat-icon" style="background: #fff0e6;">
            <el-icon :size="28" color="#e6a23c"><Warning /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-label">封禁用户</div>
            <div class="stat-value">{{ bannedCount }}</div>
          </div>
        </div>
      </el-card>
      
      <el-card class="stat-card" shadow="hover">
        <div class="stat-content">
          <div class="stat-icon" style="background: #fdf0f0;">
            <el-icon :size="28" color="#f56c6c"><DataAnalysis /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-label">总任务数</div>
            <div class="stat-value">{{ totalTasks }}</div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 用户列表卡片：搜索、新增、表格展示、分页 -->
    <el-card class="user-list-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <div class="header-title">
            <el-icon><UserFilled /></el-icon>
            <span>用户列表</span>
          </div>
          <div class="header-actions">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索用户名/邮箱"
              clearable
              style="width: 240px"
              @keyup.enter="handleSearch"
              @clear="handleSearch"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
            <el-button type="primary" @click="handleSearch" :icon="Search">搜索</el-button>
            <el-button type="success" @click="showAddUserDialog" :icon="Plus">新增用户</el-button>
          </div>
        </div>
      </template>
      
      <el-table 
        :data="userList" 
        v-loading="loading" 
        stripe 
        style="width: 100%"
        :empty-text="emptyText"
        @sort-change="handleSortChange"
      >
        <el-table-column prop="id" label="ID" width="80" align="center" sortable="custom" />
        <el-table-column prop="username" label="用户名" min-width="120">
          <template #default="{ row }">
            <div class="user-info">
              <el-avatar :size="32" :src="row.avatar || undefined">
                {{ row.username.charAt(0).toUpperCase() }}
              </el-avatar>
              <span class="username">{{ row.username }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="email" label="邮箱" min-width="200" show-overflow-tooltip />
        <el-table-column prop="credits_balance" label="积分余额" width="120" align="center" sortable="custom">
          <template #default="{ row }">
            <div class="credits-badge">
              <el-icon><Coin /></el-icon>
              <span class="credits-value">{{ row.credits_balance }}</span>
            </div>
          </template>
        </el-table-column>
        <!-- VIP 列 -->
        <el-table-column prop="vip_level" label="VIP等级" width="130" align="center" sortable="custom">
          <template #default="{ row }">
            <div class="vip-badge" :class="getVipClass(row.vip_level)">
              <span class="vip-icon">👑</span>
              <span>{{ getVipName(row.vip_level) }}</span>
            </div>
          </template>
        </el-table-column>

        <!-- VIP 到期时间列 -->
        <el-table-column prop="vip_expired_at" label="VIP到期时间" width="180" sortable="custom">
          <template #default="{ row }">
            <div class="time-info" :class="{ 'expired': isVipExpired(row.vip_expired_at) }">
              <el-icon><Calendar /></el-icon>
              <span>{{ row.vip_expired_at ? formatDate(row.vip_expired_at) : '未开通' }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="total_tasks" label="总任务数" width="110" align="center" sortable="custom">
          <template #default="{ row }">
            <el-tag size="small" type="info">{{ row.total_tasks }}次</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'danger'" size="small">
              {{ row.status === 'active' ? '正常' : '封禁' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="注册时间" width="180" sortable="custom">
          <template #default="{ row }">
            <div class="time-info">
              <el-icon><Calendar /></el-icon>
              <span>{{ formatDate(row.created_at) }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="last_login_at" label="最后登录" width="180">
          <template #default="{ row }">
            <div class="time-info" :class="{ 'no-login': !row.last_login_at }">
              <el-icon><Position /></el-icon>
              <span>{{ row.last_login_at ? formatDate(row.last_login_at) : '从未登录' }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="320" fixed="right" align="center">
          <template #default="{ row }">
            <div class="action-buttons">
              <el-button 
                link 
                type="primary" 
                size="small" 
                @click="showAdjustCreditsDialog(row)"
                :icon="TrendCharts"
              >
                调整积分
              </el-button>
              <el-button 
                link 
                type="warning" 
                size="small" 
                @click="handleRemoveVip(row)"
                :icon="Remove"
                v-if="row.vip_level !== 'none'"
              >
                移除VIP
              </el-button>
              <el-button 
                link 
                :type="row.status === 'active' ? 'danger' : 'success'" 
                size="small" 
                @click="handleToggleStatus(row)"
              >
                {{ row.status === 'active' ? '封禁' : '解封' }}
              </el-button>
              <el-button 
                link 
                type="danger" 
                size="small" 
                @click="handleDeleteUser(row)"
                :icon="Delete"
              >
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          background
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 调整积分对话框：选择用户，输入调整数量，填写备注 -->
    <el-dialog 
      v-model="adjustCreditsVisible" 
      title="调整积分" 
      width="480px"
      :close-on-click-modal="false"
    >
      <el-form :model="adjustCreditsForm" label-width="100px" size="default">
        <el-form-item label="用户名">
          <el-tag size="large">{{ currentUser?.username }}</el-tag>
        </el-form-item>
        <el-form-item label="当前积分">
          <div class="current-credits">
            <el-icon><Coin /></el-icon>
            <strong class="credits-number">{{ currentUser?.credits_balance }}</strong>
          </div>
        </el-form-item>
        <el-form-item label="调整数量" required>
          <div class="amount-input">
            <el-input-number 
              v-model="adjustCreditsForm.amount" 
              :min="-9999" 
              :max="9999"
              :precision="0"
              controls-position="right"
              style="width: 200px"
            />
            <el-tag :type="adjustCreditsForm.amount > 0 ? 'success' : adjustCreditsForm.amount < 0 ? 'danger' : 'info'" size="small">
              {{ adjustCreditsForm.amount > 0 ? '增加积分' : adjustCreditsForm.amount < 0 ? '减少积分' : '无变化' }}
            </el-tag>
          </div>
          <div class="form-tip">正数增加积分，负数减少积分</div>
        </el-form-item>
        <el-form-item label="备注">
          <el-input 
            v-model="adjustCreditsForm.remark" 
            type="textarea" 
            :rows="3"
            placeholder="请输入调整原因（可选）"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="adjustCreditsVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAdjustCredits" :loading="adjusting">
          <el-icon><Check /></el-icon>
          确认调整
        </el-button>
      </template>
    </el-dialog>

    <!-- 新增用户对话框：填写用户名、邮箱、密码、初始积分 -->
    <el-dialog 
      v-model="addUserVisible" 
      title="新增用户" 
      width="520px"
      :close-on-click-modal="false"
    >
      <el-form 
        :model="addUserForm" 
        :rules="addUserRules" 
        ref="addUserFormRef" 
        label-width="100px"
        size="default"
      >
        <el-form-item label="用户名" prop="username">
          <el-input 
            v-model="addUserForm.username" 
            placeholder="请输入用户名（2-20个字符）"
            :prefix-icon="User"
            clearable
          />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input 
            v-model="addUserForm.email" 
            placeholder="请输入邮箱地址"
            :prefix-icon="Message"
            clearable
          />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input 
            v-model="addUserForm.password" 
            type="password" 
            placeholder="请输入密码（至少6位）"
            show-password
            :prefix-icon="Lock"
          />
        </el-form-item>
        <el-form-item label="初始积分" prop="credits">
          <el-input-number 
            v-model="addUserForm.credits" 
            :min="0" 
            :max="99999"
            :precision="0"
            controls-position="right"
          />
          <div class="form-tip">新用户注册时默认赠送10积分</div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addUserVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAddUser" :loading="addingUser">
          <el-icon><Plus /></el-icon>
          确认新增
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox, FormInstance, FormRules } from 'element-plus'
import { 
  Search, Plus, User, Check, Warning, DataAnalysis, 
  UserFilled, Coin, Calendar, Position, TrendCharts, 
  Delete, Message, Lock, Remove
} from '@element-plus/icons-vue'
import { getUserList, adjustUserCredits, blockUser, unblockUser, deleteUser, removeUserVip } from '@/api/user'
import request from '@/api/request'

// 补充新增用户的API
const addUser = (data: any) => {
  return request.post('/admin/users', data)
}

interface User {
  id: number
  username: string
  email: string
  credits_balance: number
  total_tasks: number
  status: string
  created_at: string
  last_login_at: string | null
  avatar?: string
  vip_level?: string
  vip_expired_at?: string | null
}

// 响应式数据：列表、分页、搜索、排序
const loading = ref(false)
const userList = ref<User[]>([])
const total = ref(0)
const totalTasks = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const searchKeyword = ref('')
const sortField = ref('')
const sortOrder = ref('')

// 计算统计数据：根据当前列表计算正常和封禁用户数
const activeCount = computed(() => {
  return userList.value.filter(user => user.status === 'active').length
})

const bannedCount = computed(() => {
  return userList.value.filter(user => user.status === 'banned').length
})

const emptyText = computed(() => {
  return loading.value ? '加载中...' : '暂无用户数据'
})

// 调整积分相关状态
const adjustCreditsVisible = ref(false)
const adjusting = ref(false)
const currentUser = ref<User | null>(null)
const adjustCreditsForm = ref({
  amount: 0,
  remark: ''
})

// 新增用户相关状态
const addUserVisible = ref(false)
const addingUser = ref(false)
const addUserFormRef = ref<FormInstance>()
const addUserForm = ref({
  username: '',
  email: '',
  password: '',
  credits: 10
})

// 新增用户表单验证规则
const addUserRules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 2, max: 20, message: '用户名长度为2-20个字符', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9_\u4e00-\u9fa5]+$/, message: '用户名只能包含字母、数字、下划线和中文', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少为6位', trigger: 'blur' },
    { pattern: /^\S+$/, message: '密码不能包含空格', trigger: 'blur' }
  ]
}

// 格式化日期时间为中文可读格式
const formatDate = (dateStr: string) => {
const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

// 获取用户列表（支持分页、搜索、排序）
const fetchUserList = async () => {
const fetchUserList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      size: pageSize.value
    }
    if (searchKeyword.value) {
      params.keyword = searchKeyword.value
    }
    if (sortField.value) {
      params.sort = sortField.value
      params.order = sortOrder.value
    }
    
    const res = await getUserList(params)
    if (res.code === 0 && res.data) {
      userList.value = res.data.list || []
      total.value = res.data.total || 0
      // 计算总任务数（可以从API获取，这里使用累加）
      totalTasks.value = userList.value.reduce((sum, user) => sum + (user.total_tasks || 0), 0)
    } else {
      userList.value = []
      total.value = 0
      totalTasks.value = 0
    }
  } catch (error) {
    console.error('获取用户列表失败', error)
    ElMessage.error('获取用户列表失败')
  } finally {
    loading.value = false
  }
}

// VIP 等级相关：名称映射、样式类、过期判断
const getVipName = (level: string) => {
const getVipName = (level: string) => {
  const names: Record<string, string> = {
    basic: '基础会员',
    pro: '专业会员',
    enterprise: '企业会员',
    none: '普通用户'
  }
  return names[level] || '普通用户'
}

const getVipClass = (level: string) => {
  const classes: Record<string, string> = {
    basic: 'vip-basic',
    pro: 'vip-pro',
    enterprise: 'vip-enterprise',
    none: 'vip-none'
  }
  return classes[level] || 'vip-none'
}

const isVipExpired = (expiredAt: string) => {
  if (!expiredAt) return true
  return new Date(expiredAt) < new Date()
}

// 搜索：重置到第一页后重新请求
const handleSearch = () => {
const handleSearch = () => {
  currentPage.value = 1
  fetchUserList()
}

// 表格排序变化时重新获取数据
const handleSortChange = ({ prop, order }: any) => {
const handleSortChange = ({ prop, order }: any) => {
  sortField.value = prop
  sortOrder.value = order === 'ascending' ? 'asc' : order === 'descending' ? 'desc' : ''
  fetchUserList()
}

// 分页大小/页码变化时重新获取数据
const handleSizeChange = (size: number) => {
const handleSizeChange = (size: number) => {
  pageSize.value = size
  fetchUserList()
}

const handleCurrentChange = (page: number) => {
  currentPage.value = page
  fetchUserList()
}

// 切换用户状态：封禁/解封，带二次确认
const handleToggleStatus = async (user: User) => {
const handleToggleStatus = async (user: User) => {
  const isBanned = user.status === 'banned'
  const action = isBanned ? '解封' : '封禁'
  const confirmMsg = isBanned 
    ? `确定要解封用户 "${user.username}" 吗？解封后用户可以正常登录和使用。`
    : `确定要封禁用户 "${user.username}" 吗？封禁后该用户将无法登录和使用服务。`
  
  try {
    await ElMessageBox.confirm(confirmMsg, `${action}用户`, {
      type: isBanned ? 'info' : 'warning',
      confirmButtonText: `确认${action}`,
      cancelButtonText: '取消'
    })
    
    const res = isBanned ? await unblockUser(user.id) : await blockUser(user.id)
    if (res.code === 0) {
      ElMessage.success(`用户已${action}`)
      await fetchUserList()
    } else {
      ElMessage.error(res.message || `${action}失败`)
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error(`${action}失败:`, error)
    }
  }
}

// 调整积分：打开对话框，提交调整请求
const showAdjustCreditsDialog = (user: User) => {
const showAdjustCreditsDialog = (user: User) => {
  currentUser.value = user
  adjustCreditsForm.value = { amount: 0, remark: '' }
  adjustCreditsVisible.value = true
}

const submitAdjustCredits = async () => {
  if (!currentUser.value) return
  if (adjustCreditsForm.value.amount === 0) {
    ElMessage.warning('请填写调整数量')
    return
  }
  
  adjusting.value = true
  try {
    const res = await adjustUserCredits(currentUser.value.id, {
      amount: adjustCreditsForm.value.amount,
      remark: adjustCreditsForm.value.remark
    })
    
    if (res.code === 0) {
      ElMessage.success('积分调整成功')
      adjustCreditsVisible.value = false
      fetchUserList()
    } else {
      ElMessage.error(res.message || '调整失败')
    }
  } catch (error) {
    console.error('调整积分失败', error)
    ElMessage.error('调整积分失败')
  } finally {
    adjusting.value = false
  }
}

// 删除用户：带二次确认，删除后处理翻页
const handleDeleteUser = async (user: User) => {
const handleDeleteUser = async (user: User) => {
  try {
    await ElMessageBox.confirm(
      `确定要永久删除用户 "${user.username}" 吗？此操作将删除该用户的所有数据（包括任务记录和积分记录），且不可恢复！`,
      '删除用户',
      { 
        type: 'error',
        confirmButtonText: '确认删除',
        cancelButtonText: '取消',
        confirmButtonClass: 'el-button--danger'
      }
    )
    
    const res = await deleteUser(user.id)
    if (res.code === 0) {
      ElMessage.success('用户已删除')
      // 如果当前页只有一条数据且不是第一页，则回到上一页
      if (userList.value.length === 1 && currentPage.value > 1) {
        currentPage.value--
      }
      fetchUserList()
    } else {
      ElMessage.error(res.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败', error)
      ElMessage.error('删除失败')
    }
  }
}

// 移除用户VIP：将用户降级为普通用户
const handleRemoveVip = async (user: User) => {
const handleRemoveVip = async (user: User) => {
  try {
    await ElMessageBox.confirm(
      `确定要移除用户 "${user.username}" 的VIP会员资格吗？移除后该用户将恢复为普通用户。`,
      '移除VIP',
      { 
        type: 'warning',
        confirmButtonText: '确认移除',
        cancelButtonText: '取消',
        confirmButtonClass: 'el-button--warning'
      }
    )
    
    const res = await removeUserVip(user.id)
    if (res.code === 0) {
      ElMessage.success('VIP已移除，用户已恢复为普通用户')
      fetchUserList()
    } else {
      ElMessage.error(res.message || '移除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('移除VIP失败', error)
      ElMessage.error('移除VIP失败')
    }
  }
}

// 新增用户：打开对话框，提交表单创建用户
const showAddUserDialog = () => {
const showAddUserDialog = () => {
  addUserForm.value = {
    username: '',
    email: '',
    password: '',
    credits: 10
  }
  addUserVisible.value = true
}

const submitAddUser = async () => {
  if (!addUserFormRef.value) return
  
  try {
    await addUserFormRef.value.validate()
    
    addingUser.value = true
    const res = await addUser({
      username: addUserForm.value.username,
      email: addUserForm.value.email,
      password: addUserForm.value.password,
      credits: addUserForm.value.credits
    })
    
    if (res.code === 0) {
      ElMessage.success('用户创建成功')
      addUserVisible.value = false
      fetchUserList()
    } else {
      ElMessage.error(res.message || '创建失败')
    }
  } catch (error) {
    console.error('创建用户失败', error)
    ElMessage.error('创建用户失败')
  } finally {
    addingUser.value = false
  }
}

onMounted(() => {
  fetchUserList()
})
</script>

<style scoped lang="scss">
.user-management {
  padding: 20px;
  
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 20px;
    margin-bottom: 20px;
    
    .stat-card {
      cursor: pointer;
      transition: all 0.3s ease;
      
      &:hover {
        transform: translateY(-2px);
      }
      
      :deep(.el-card__body) {
        padding: 20px;
      }
      
      .stat-content {
        display: flex;
        align-items: center;
        gap: 16px;
        
        .stat-icon {
          width: 56px;
          height: 56px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
        }
        
        .stat-info {
          flex: 1;
          
          .stat-label {
            font-size: 14px;
            color: #909399;
            margin-bottom: 8px;
          }
          
          .stat-value {
            font-size: 28px;
            font-weight: 600;
            color: #303133;
          }
        }
      }
    }
  }
  
  .user-list-card {
    :deep(.el-card__header) {
      padding: 16px 20px;
      border-bottom: 1px solid #ebeef5;
      
      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 12px;
        
        .header-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 16px;
          font-weight: 500;
          color: #303133;
          
          .el-icon {
            font-size: 18px;
            color: #409eff;
          }
        }
        
        .header-actions {
          display: flex;
          gap: 12px;
          align-items: center;
          flex-wrap: wrap;
        }
      }
    }
    
    :deep(.el-table) {
      .user-info {
        display: flex;
        align-items: center;
        gap: 12px;
        
        .el-avatar {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          font-weight: 500;
        }
        
        .username {
          font-weight: 500;
          color: #303133;
        }
      }
      
      .credits-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: #f0f9ff;
        padding: 4px 12px;
        border-radius: 20px;
        
        .el-icon {
          color: #e6a23c;
          font-size: 16px;
        }
        
        .credits-value {
          font-weight: 600;
          color: #e6a23c;
          font-size: 16px;
        }
      }
      
      .time-info {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 13px;
        color: #606266;
        
        &.no-login {
          color: #c0c4cc;
        }
        
        .el-icon {
          font-size: 14px;
        }
      }
      
      .action-buttons {
        display: flex;
        gap: 8px;
        justify-content: center;
        flex-wrap: wrap;
        
        .el-button {
          margin: 0;
        }
      }
    }
    
    .pagination-wrapper {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }
  
  .current-credits {
    display: flex;
    align-items: center;
    gap: 8px;
    
    .el-icon {
      font-size: 20px;
      color: #e6a23c;
    }
    
    .credits-number {
      font-size: 24px;
      font-weight: 600;
      color: #e6a23c;
    }
  }
  
  .amount-input {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }
  
  .form-tip {
    font-size: 12px;
    color: #909399;
    margin-top: 4px;
  }
}

.vip-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

.vip-badge.vip-basic {
  background: linear-gradient(135deg, rgba(245, 166, 35, 0.15), rgba(247, 183, 51, 0.1));
  color: #f5a623;
  border: 1px solid rgba(245, 166, 35, 0.3);
}

.vip-badge.vip-pro {
  background: linear-gradient(135deg, rgba(245, 166, 35, 0.2), rgba(247, 183, 51, 0.15));
  color: #f5a623;
  border: 1px solid rgba(245, 166, 35, 0.4);
}

.vip-badge.vip-enterprise {
  background: linear-gradient(135deg, rgba(245, 166, 35, 0.25), rgba(247, 183, 51, 0.2));
  color: #f5a623;
  border: 1px solid rgba(245, 166, 35, 0.5);
}

.vip-badge.vip-none {
  background: var(--bg-input);
  color: var(--text-tertiary);
}

.vip-icon {
  font-size: 12px;
}

.time-info.expired {
  color: #ef4444;
}

// 响应式适配
@media (max-width: 768px) {
  .user-management {
    padding: 12px;
    
    .stats-grid {
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
      
      .stat-card .stat-content .stat-icon {
        width: 48px;
        height: 48px;
      }
    }
    
    .user-list-card {
      :deep(.el-card__header) {
        .card-header {
          flex-direction: column;
          align-items: flex-start;
          
          .header-actions {
            width: 100%;
            
            .el-input {
              flex: 1;
            }
          }
        }
      }
    }
  }
}
</style>