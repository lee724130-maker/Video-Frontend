<template>
  <div class="task-list">
    <!-- 统计卡片：总任务数、已完成、处理中、失败 -->
    <div class="stats-grid">
      <el-card class="stat-card" shadow="hover">
        <div class="stat-content">
          <div class="stat-icon" style="background: #e8f4ff;">
            <el-icon :size="28" color="#409eff"><Document /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-label">总任务数</div>
            <div class="stat-value">{{ totalTasks }}</div>
          </div>
        </div>
      </el-card>
      
      <el-card class="stat-card" shadow="hover">
        <div class="stat-content">
          <div class="stat-icon" style="background: #e6f7e6;">
            <el-icon :size="28" color="#67c23a"><CircleCheck /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-label">已完成</div>
            <div class="stat-value">{{ completedCount }}</div>
          </div>
        </div>
      </el-card>
      
      <el-card class="stat-card" shadow="hover">
        <div class="stat-content">
          <div class="stat-icon" style="background: #fff0e6;">
            <el-icon :size="28" color="#e6a23c"><Loading /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-label">处理中</div>
            <div class="stat-value">{{ processingCount }}</div>
          </div>
        </div>
      </el-card>
      
      <el-card class="stat-card" shadow="hover">
        <div class="stat-content">
          <div class="stat-icon" style="background: #fdf0f0;">
            <el-icon :size="28" color="#f56c6c"><CircleClose /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-label">失败</div>
            <div class="stat-value">{{ failedCount }}</div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 任务列表卡片：搜索、表格、分页 -->
    <el-card class="task-list-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <div class="header-title">
            <el-icon><List /></el-icon>
            <span>解析任务列表</span>
          </div>
          <div class="header-actions">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索用户名/视频标题"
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
            <el-button type="danger" @click="clearAllTasks" :icon="Delete" :disabled="totalTasks === 0">
              清空全部
            </el-button>
          </div>
        </div>
      </template>
      
      <el-table 
        :data="taskList" 
        v-loading="loading" 
        stripe 
        style="width: 100%"
        :empty-text="emptyText"
        @sort-change="handleSortChange"
      >
        <el-table-column prop="id" label="ID" width="80" align="center" sortable="custom" />
        
        <el-table-column prop="username" label="用户名" min-width="120" sortable="custom">
          <template #default="{ row }">
            <div class="user-cell">
              <el-avatar :size="28" :src="row.avatar || undefined">
                {{ row.username?.charAt(0)?.toUpperCase() || 'U' }}
              </el-avatar>
              <span class="username">{{ row.username || '未知用户' }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="video_title" label="视频标题" min-width="250" show-overflow-tooltip>
          <template #default="{ row }">
            <div class="video-title-cell">
              <el-icon><VideoCamera /></el-icon>
              <span>{{ row.video_title || '无标题' }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="video_duration" label="视频时长" width="100" align="center">
          <template #default="{ row }">
            <span class="duration">{{ formatDuration(row.video_duration) }}</span>
          </template>
        </el-table-column>
        
        <el-table-column prop="source_platform" label="平台" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getPlatformType(row.source_platform)" size="small">
              {{ getPlatformName(row.source_platform) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="created_at" label="解析时间" width="180" sortable="custom">
          <template #default="{ row }">
            <div class="time-cell">
              <el-icon><Calendar /></el-icon>
              <span>{{ formatDateTime(row.created_at) }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="processing_time" label="处理耗时" width="100" align="center">
          <template #default="{ row }">
            <span v-if="row.processing_time">{{ row.processing_time }}秒</span>
            <span v-else class="text-muted">-</span>
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="180" fixed="right" align="center">
          <template #default="{ row }">
            <div class="action-buttons">
              <el-button 
                link 
                type="primary" 
                size="small" 
                @click="viewTaskDetail(row)"
                :icon="View"
              >
                查看
              </el-button>
              <el-button 
                link 
                type="danger" 
                size="small" 
                @click="handleDeleteTask(row)"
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

    <!-- 任务详情对话框：展示任务信息、解析结果、错误信息 -->
    <el-dialog 
      v-model="detailVisible" 
      title="任务详情" 
      width="700px"
      :close-on-click-modal="false"
    >
      <div v-if="currentTask" class="task-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="任务ID">{{ currentTask.id }}</el-descriptions-item>
          <el-descriptions-item label="用户">{{ currentTask.username }}</el-descriptions-item>
          <el-descriptions-item label="视频标题" :span="2">{{ currentTask.video_title || '无标题' }}</el-descriptions-item>
          <el-descriptions-item label="视频时长">{{ formatDuration(currentTask.video_duration) }}</el-descriptions-item>
          <el-descriptions-item label="来源平台">{{ getPlatformName(currentTask.source_platform) }}</el-descriptions-item>
          <el-descriptions-item label="任务状态">
            <el-tag :type="getStatusType(currentTask.status)" size="small">
              {{ getStatusText(currentTask.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="解析时间">{{ formatDateTime(currentTask.created_at) }}</el-descriptions-item>
          <el-descriptions-item label="处理耗时">{{ currentTask.processing_time ? currentTask.processing_time + '秒' : '-' }}</el-descriptions-item>
          <el-descriptions-item label="消耗积分">{{ currentTask.credits_used || 0 }}</el-descriptions-item>
          <el-descriptions-item label="来源链接" :span="2">
            <el-link :href="currentTask.source_url" target="_blank" type="primary" :underline="false">
              {{ truncateUrl(currentTask.source_url) }}
            </el-link>
          </el-descriptions-item>
        </el-descriptions>
        
        <!-- 解析结果 -->
        <div v-if="currentTask.result_data" class="result-section">
          <div class="section-title">
            <el-icon><DataAnalysis /></el-icon>
            <span>解析结果</span>
          </div>
          <div class="result-content">
            <div class="result-item">
              <div class="result-label">智能摘要</div>
              <div class="result-text">{{ getResultSummary(currentTask.result_data) }}</div>
            </div>
            <div class="result-item">
              <div class="result-label">关键要点</div>
              <ul class="key-points">
                <li v-for="(point, idx) in getResultKeyPoints(currentTask.result_data)" :key="idx">
                  {{ point }}
                </li>
              </ul>
            </div>
            <div v-if="getResultDialogues(currentTask.result_data).length > 0" class="result-item">
              <div class="result-label">对话记录（说话人分离）</div>
              <div class="dialogues-preview">
                <div v-for="(d, idx) in getResultDialogues(currentTask.result_data).slice(0, 5)" :key="idx" class="dialogue-line">
                  <span class="dialogue-speaker">{{ d.speaker }}</span>
                  <span class="dialogue-text">{{ d.text.substring(0, 100) }}...</span>
                </div>
                <div v-if="getResultDialogues(currentTask.result_data).length > 5" class="more-hint">
                  还有 {{ getResultDialogues(currentTask.result_data).length - 5 }} 条对话...
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 错误信息 -->
        <div v-if="currentTask.error_message" class="error-section">
          <div class="section-title">
            <el-icon><Warning /></el-icon>
            <span>错误信息</span>
          </div>
          <el-alert :title="currentTask.error_message" type="error" :closable="false" />
        </div>
      </div>
      
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 删除确认对话框：二次确认删除任务 -->
    <el-dialog 
      v-model="deleteConfirmVisible" 
      title="确认删除" 
      width="400px"
      :close-on-click-modal="false"
    >
      <div class="delete-confirm">
        <el-icon size="48" color="#f56c6c"><WarningFilled /></el-icon>
        <p>确定要删除该任务吗？</p>
        <p class="delete-warning">此操作将永久删除该任务的所有数据，且不可恢复！</p>
      </div>
      <template #footer>
        <el-button @click="deleteConfirmVisible = false">取消</el-button>
        <el-button type="danger" @click="confirmDeleteTask" :loading="deleting">
          确认删除
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Search, Delete, Document, CircleCheck, Loading, CircleClose,
  List, VideoCamera, Calendar, View, DataAnalysis, Warning, WarningFilled
} from '@element-plus/icons-vue'
import request from '@/api/request'

interface Task {
  id: number
  uuid: string
  user_id: number
  username?: string
  avatar?: string
  task_type: string
  source_url: string
  source_platform: string
  video_title: string
  video_duration: number
  status: string
  result_data: string | any
  error_message: string
  credits_used: number
  processing_time: number
  created_at: string
  updated_at: string
}

// 响应式数据：列表、分页、搜索、排序、对话框
const loading = ref(false)
const deleting = ref(false)
const taskList = ref<Task[]>([])
const total = ref(0)
const totalTasks = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const searchKeyword = ref('')
const sortField = ref('')
const sortOrder = ref('')
const detailVisible = ref(false)
const deleteConfirmVisible = ref(false)
const currentTask = ref<Task | null>(null)
const deleteTaskId = ref<number | null>(null)

// 统计数据：根据当前列表计算各状态数量
const completedCount = computed(() => {
  return taskList.value.filter(t => t.status === 'completed').length
})

const processingCount = computed(() => {
  return taskList.value.filter(t => t.status === 'processing').length
})

const failedCount = computed(() => {
  return taskList.value.filter(t => t.status === 'failed').length
})

const emptyText = computed(() => {
  return loading.value ? '加载中...' : '暂无任务数据'
})

// 格式化日期时间：直接显示数据库原始时间，不做时区转换
const formatDateTime = (dateStr: string) => {
  if (!dateStr) return '-'
  // 直接返回原始字符串，不做任何转换
  return dateStr.replace('T', ' ').substring(0, 19)
}

// 格式化视频时长为 H:MM:SS 格式
const formatDuration = (seconds: number) => {
  if (!seconds) return '未知'
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`
}

const truncateUrl = (url: string) => {
  if (!url) return ''
  if (url.length > 60) {
    return url.substring(0, 60) + '...'
  }
  return url
}

// 平台相关：名称映射和标签颜色
const getPlatformName = (platform: string) => {
const getPlatformName = (platform: string) => {
  const names: Record<string, string> = {
    youtube: 'YouTube',
    bilibili: 'Bilibili',
    douyin: '抖音',
    tiktok: 'TikTok',
    xiaohongshu: '小红书',
    other: '其他'
  }
  return names[platform] || platform || '未知'
}

const getPlatformType = (platform: string) => {
  const types: Record<string, string> = {
    youtube: 'danger',
    bilibili: 'primary',
    douyin: 'success',
    tiktok: 'warning',
    xiaohongshu: 'info'
  }
  return types[platform] || 'info'
}

// 状态相关：中文名和标签颜色
const getStatusText = (status: string) => {
const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '等待中',
    processing: '处理中',
    completed: '已完成',
    failed: '失败',
    cancelled: '已取消'
  }
  return texts[status] || status
}

const getStatusType = (status: string) => {
  const types: Record<string, string> = {
    pending: 'info',
    processing: 'warning',
    completed: 'success',
    failed: 'danger',
    cancelled: 'info'
  }
  return types[status] || 'info'
}

// 解析结果相关：提取摘要、关键要点、对话记录
const getResultSummary = (resultData: string | any) => {
const getResultSummary = (resultData: string | any) => {
  try {
    const data = typeof resultData === 'string' ? JSON.parse(resultData) : resultData
    return data.summary || '暂无摘要'
  } catch {
    return '暂无摘要'
  }
}

const getResultKeyPoints = (resultData: string | any) => {
  try {
    const data = typeof resultData === 'string' ? JSON.parse(resultData) : resultData
    return data.keyPoints || []
  } catch {
    return []
  }
}

const getResultDialogues = (resultData: string | any) => {
  try {
    const data = typeof resultData === 'string' ? JSON.parse(resultData) : resultData
    return data.dialogues || []
  } catch {
    return []
  }
}

// 获取任务列表（支持分页、搜索、排序）
const fetchTaskList = async () => {
const fetchTaskList = async () => {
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
    
    const res = await request.get('/admin/tasks', { params })
    
    if (res.code === 0 && res.data) {
      taskList.value = res.data.list || []
      total.value = res.data.total || 0
      totalTasks.value = res.data.total || 0
    } else {
      taskList.value = []
      total.value = 0
      totalTasks.value = 0
    }
  } catch (error) {
    console.error('获取任务列表失败:', error)
    ElMessage.error('获取任务列表失败')
  } finally {
    loading.value = false
  }
}

// 删除单个任务（调用删除 API）
const deleteTask = async (id: number) => {
const deleteTask = async (id: number) => {
  try {
    const res = await request.delete(`/admin/tasks/${id}`)
    if (res.code === 0) {
      ElMessage.success('删除成功')
      await fetchTaskList()
      return true
    } else {
      ElMessage.error(res.message || '删除失败')
      return false
    }
  } catch (error) {
    console.error('删除失败:', error)
    ElMessage.error('删除失败')
    return false
  }
}

// 清空所有任务（带二次确认）
const clearAllTasks = async () => {
const clearAllTasks = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要清空所有任务吗？此操作将删除所有用户的解析记录，且不可恢复！',
      '清空确认',
      { type: 'warning', confirmButtonText: '确认清空', cancelButtonText: '取消' }
    )
    
    const res = await request.delete('/admin/tasks/all')
    if (res.code === 0) {
      ElMessage.success('清空成功')
      await fetchTaskList()
    } else {
      ElMessage.error(res.message || '清空失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('清空失败:', error)
      ElMessage.error('清空失败')
    }
  }
}

// 搜索：重置到第一页后重新请求
const handleSearch = () => {
const handleSearch = () => {
  currentPage.value = 1
  fetchTaskList()
}

// 表格排序变化时重新获取数据
const handleSortChange = ({ prop, order }: any) => {
const handleSortChange = ({ prop, order }: any) => {
  sortField.value = prop
  sortOrder.value = order === 'ascending' ? 'asc' : order === 'descending' ? 'desc' : ''
  fetchTaskList()
}

// 分页大小/页码变化时重新获取数据
const handleSizeChange = (size: number) => {
const handleSizeChange = (size: number) => {
  pageSize.value = size
  fetchTaskList()
}

const handleCurrentChange = (page: number) => {
  currentPage.value = page
  fetchTaskList()
}

// 查看任务详情：打开详情对话框
const viewTaskDetail = (task: Task) => {
const viewTaskDetail = (task: Task) => {
  currentTask.value = task
  detailVisible.value = true
}

// 删除任务：打开确认对话框
const handleDeleteTask = (task: Task) => {
const handleDeleteTask = (task: Task) => {
  deleteTaskId.value = task.id
  deleteConfirmVisible.value = true
}

// 确认删除任务：调用删除接口
const confirmDeleteTask = async () => {
  if (!deleteTaskId.value) return
  
  deleting.value = true
  try {
    const success = await deleteTask(deleteTaskId.value)
    if (success) {
      deleteConfirmVisible.value = false
      deleteTaskId.value = null
    }
  } finally {
    deleting.value = false
  }
}

onMounted(() => {
  fetchTaskList()
})
</script>

<style scoped lang="scss">
.task-list {
  padding: 20px;
  
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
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
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .stat-info {
          flex: 1;
          
          .stat-label {
            font-size: 13px;
            color: #909399;
            margin-bottom: 4px;
          }
          
          .stat-value {
            font-size: 24px;
            font-weight: 600;
            color: #303133;
          }
        }
      }
    }
  }
  
  .task-list-card {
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
      .user-cell {
        display: flex;
        align-items: center;
        gap: 8px;
        
        .username {
          font-weight: 500;
          color: #303133;
        }
      }
      
      .video-title-cell {
        display: flex;
        align-items: center;
        gap: 6px;
        color: #606266;
        
        .el-icon {
          font-size: 14px;
          color: #909399;
        }
      }
      
      .time-cell {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 13px;
        color: #606266;
        
        .el-icon {
          font-size: 14px;
          color: #909399;
        }
      }
      
      .duration {
        font-family: monospace;
      }
      
      .text-muted {
        color: #c0c4cc;
      }
      
      .action-buttons {
        display: flex;
        gap: 8px;
        justify-content: center;
        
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
  
  .task-detail {
    .result-section {
      margin-top: 20px;
      
      .section-title {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 14px;
        font-weight: 500;
        color: #303133;
        margin-bottom: 12px;
        padding-bottom: 8px;
        border-bottom: 1px solid #ebeef5;
      }
      
      .result-content {
        background: #f5f7fa;
        border-radius: 8px;
        padding: 16px;
        
        .result-item {
          margin-bottom: 16px;
          
          &:last-child {
            margin-bottom: 0;
          }
          
          .result-label {
            font-size: 13px;
            font-weight: 500;
            color: #409eff;
            margin-bottom: 8px;
          }
          
          .result-text {
            font-size: 13px;
            color: #606266;
            line-height: 1.6;
          }
          
          .key-points {
            margin: 0;
            padding-left: 20px;
            
            li {
              font-size: 13px;
              color: #606266;
              line-height: 1.6;
              margin-bottom: 4px;
            }
          }
          
          .dialogues-preview {
            .dialogue-line {
              font-size: 12px;
              padding: 4px 0;
              border-bottom: 1px solid #e4e7ed;
              
              .dialogue-speaker {
                display: inline-block;
                min-width: 80px;
                font-weight: 600;
                color: #409eff;
              }
              
              .dialogue-text {
                color: #606266;
              }
            }
            
            .more-hint {
              font-size: 12px;
              color: #909399;
              margin-top: 8px;
              text-align: center;
            }
          }
        }
      }
    }
    
    .error-section {
      margin-top: 20px;
      
      .section-title {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 14px;
        font-weight: 500;
        color: #f56c6c;
        margin-bottom: 12px;
        padding-bottom: 8px;
        border-bottom: 1px solid #ebeef5;
      }
    }
  }
  
  .delete-confirm {
    text-align: center;
    padding: 20px;
    
    .el-icon {
      margin-bottom: 16px;
    }
    
    p {
      margin: 8px 0;
      color: #606266;
    }
    
    .delete-warning {
      font-size: 12px;
      color: #f56c6c;
    }
  }
}

@media (max-width: 768px) {
  .task-list {
    padding: 12px;
    
    .stats-grid {
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
    }
    
    .task-list-card {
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