<template>
  <div class="dashboard">
    <!-- 统计卡片 -->
    <el-row :gutter="20">
      <el-col :xs="24" :sm="12" :lg="6" v-for="card in statCards" :key="card.key">
        <el-card class="stat-card" :body-style="{ padding: '20px' }">
          <div class="stat-card-content">
            <div class="stat-info">
              <div class="stat-title">{{ card.title }}</div>
              <div class="stat-value">{{ card.value }}</div>
            </div>
            <div class="stat-icon" :style="{ background: card.bgColor }">
              <el-icon :size="32" :color="card.iconColor">
                <component :is="card.icon" />
              </el-icon>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="mt-4">
      <el-col :xs="24" :lg="16">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>任务处理趋势</span>
              <el-radio-group v-model="trendPeriod" size="small">
                <el-radio-button label="week">近7天</el-radio-button>
                <el-radio-button label="month">近30天</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="lineChartRef" style="height: 350px"></div>
        </el-card>
      </el-col>
      
      <el-col :xs="24" :lg="8">
        <el-card class="chart-card">
          <template #header>
            <span>任务类型分布</span>
          </template>
          <div ref="pieChartRef" style="height: 350px"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 最近任务列表 -->
    <el-row class="mt-4">
      <el-col :span="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>最近处理任务</span>
              <el-button type="primary" link @click="$router.push('/tasks')">
                查看全部
                <el-icon><ArrowRight /></el-icon>
              </el-button>
            </div>
          </template>
          
          <el-table :data="recentTasks" v-loading="taskLoading">
            <el-table-column prop="id" label="任务ID" width="100" />
            <el-table-column label="用户" width="120">
              <template #default="{ row }">
                {{ row.username || '未知用户' }}
              </template>
            </el-table-column>
            <el-table-column label="任务类型" width="100">
              <template #default="{ row }">
                <el-tag :type="getTaskTypeTag(row.task_type)" size="small">
                  {{ getTaskTypeName(row.task_type) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="video_title" label="视频标题" min-width="200" show-overflow-tooltip />
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusTag(row.status)" size="small">
                  {{ getStatusName(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="created_at" label="创建时间" width="160" />
          </el-table>
          <el-empty v-if="!taskLoading && recentTasks.length === 0" description="暂无任务数据" />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { ArrowRight } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import { getDashboardStats, getTaskTrend, getTaskDistribution, getRecentTasks } from '@/api/dashboard'

// 统计卡片数据：总用户数、今日任务、待处理任务、总消耗积分
const statCards = ref([
  { key: 'totalUsers', title: '总用户数', value: 0, icon: 'User', bgColor: '#eef2ff', iconColor: '#3b82f6' },
  { key: 'todayTasks', title: '今日任务', value: 0, icon: 'VideoPlay', bgColor: '#fef3c7', iconColor: '#f59e0b' },
  { key: 'pendingTasks', title: '待处理任务', value: 0, icon: 'Timer', bgColor: '#fee2e2', iconColor: '#ef4444' },
  { key: 'totalCredits', title: '总消耗积分', value: 0, icon: 'Money', bgColor: '#dcfce7', iconColor: '#10b981' },
])

// 趋势周期（近7天/近30天）和图表实例
const trendPeriod = ref('week')
const lineChartRef = ref<HTMLElement>()
const pieChartRef = ref<HTMLElement>()
let lineChart: echarts.ECharts | null = null
let pieChart: echarts.ECharts | null = null

// 最近任务列表
const taskLoading = ref(false)
const recentTasks = ref([])

// 获取顶部统计卡片数据
const fetchData = async () => {
  try {
    const stats = await getDashboardStats()
    if (stats && stats.code === 0 && stats.data) {
      statCards.value[0].value = stats.data.total_users || 0
      statCards.value[1].value = stats.data.today_tasks || 0
      statCards.value[2].value = stats.data.pending_tasks || 0
      statCards.value[3].value = stats.data.total_credits_used || 0
    }
  } catch (error) {
    console.error('获取统计数据失败', error)
    // 使用默认值
    statCards.value[0].value = 0
    statCards.value[1].value = 0
    statCards.value[2].value = 0
    statCards.value[3].value = 0
  }
}

// 获取任务处理趋势数据（折线图）
const fetchTrend = async () => {
  try {
    const res = await getTaskTrend(trendPeriod.value)
    if (res && res.code === 0 && res.data && lineChart) {
      lineChart.setOption({
        xAxis: { data: res.data.dates || [] },
        series: [{ data: res.data.values || [] }],
      })
    }
  } catch (error) {
    console.error('获取趋势数据失败', error)
  }
}

// 获取任务类型分布数据（饼图）
const fetchDistribution = async () => {
  try {
    const res = await getTaskDistribution()
    if (res && res.code === 0 && res.data && pieChart) {
      pieChart.setOption({
        series: [{ data: res.data.map((item: any) => ({ name: item.name, value: item.value })) }],
      })
    } else if (pieChart) {
      // 没有数据时显示空状态
      pieChart.setOption({
        series: [{ data: [] }],
      })
    }
  } catch (error) {
    console.error('获取分布数据失败', error)
  }
}

// 获取最近处理的任务列表
const fetchRecentTasks = async () => {
  taskLoading.value = true
  try {
    const res = await getRecentTasks(10)
    if (res && res.code === 0 && res.data) {
      recentTasks.value = res.data
    } else {
      recentTasks.value = []
    }
  } catch (error) {
    console.error('获取最近任务失败', error)
    recentTasks.value = []
  } finally {
    taskLoading.value = false
  }
}

// 初始化图表
const initCharts = () => {
  if (lineChartRef.value) {
    lineChart = echarts.init(lineChartRef.value)
    lineChart.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', boundaryGap: false, data: [] },
      yAxis: { type: 'value', name: '任务数量' },
      series: [{ type: 'line', smooth: true, areaStyle: {}, data: [], name: '任务数' }],
    })
  }
  
  if (pieChartRef.value) {
    pieChart = echarts.init(pieChartRef.value)
    pieChart.setOption({
      tooltip: { trigger: 'item' },
      legend: { orient: 'vertical', left: 'left' },
      series: [{ type: 'pie', radius: '50%', data: [] }],
    })
  }
}

// 获取任务类型的标签颜色
const getTaskTypeTag = (type: string) => {
  const map: Record<string, string> = {
    summary: 'primary',
    transcript: 'success',
    translate: 'warning',
    podcast: 'info',
    mindmap: 'danger',
  }
  return map[type] || 'info'
}

// 获取任务类型的中文名称
const getTaskTypeName = (type: string) => {
  const map: Record<string, string> = {
    summary: '视频总结',
    transcript: '视频转录',
    translate: '翻译',
    podcast: '播客生成',
    mindmap: '思维导图',
  }
  return map[type] || type
}

// 获取任务状态的标签颜色
const getStatusTag = (status: string) => {
  const map: Record<string, string> = {
    pending: 'warning',
    processing: 'info',
    completed: 'success',
    failed: 'danger',
    cancelled: 'info',
  }
  return map[status] || 'info'
}

// 获取任务状态的中文名称
const getStatusName = (status: string) => {
  const map: Record<string, string> = {
    pending: '等待中',
    processing: '处理中',
    completed: '已完成',
    failed: '失败',
    cancelled: '已取消',
  }
  return map[status] || status
}

// 监听趋势周期切换，重新获取数据
watch(trendPeriod, () => {
  fetchTrend()
})

// 窗口大小变化时重新调整图表
const handleResize = () => {
  lineChart?.resize()
  pieChart?.resize()
}

onMounted(() => {
  initCharts()
  fetchData()
  fetchTrend()
  fetchDistribution()
  fetchRecentTasks()
  window.addEventListener('resize', handleResize)
})
</script>

<style scoped>
.dashboard {
  padding: 0;
}

.stat-card {
  border-radius: 16px;
  transition: all 0.3s;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px -8px rgba(0, 0, 0, 0.1);
}

.stat-card-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-info {
  flex: 1;
}

.stat-title {
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 4px;
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chart-card {
  border-radius: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.mt-4 {
  margin-top: 20px;
}
</style>