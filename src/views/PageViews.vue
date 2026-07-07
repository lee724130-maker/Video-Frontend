<template>
  <div class="pageviews">
    <div class="page-header">
      <h2>📊 页面浏览量统计</h2>
      <div class="period-tabs">
        <!-- 时间周期切换：今天 / 近7天 / 近30天 -->
        <el-radio-group v-model="period" @change="fetchStats">
          <el-radio-button value="today">今天</el-radio-button>
          <el-radio-button value="7days">近7天</el-radio-button>
          <el-radio-button value="30days">近30天</el-radio-button>
        </el-radio-group>
      </div>
    </div>

    <el-row :gutter="20" class="stats-row">
      <el-col :xs="24" :sm="12">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-value">{{ stats.total_views }}</div>
          <div class="stat-label">总访问次数<el-tooltip content="同一用户多次访问均计入" placement="right"><el-icon><WarningFilled /></el-icon></el-tooltip></div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12">
        <el-card shadow="hover" class="stat-card unique-card">
          <div class="stat-value">{{ stats.unique_visitors }}</div>
          <div class="stat-label">独立访客<el-tooltip content="同一用户只计一次" placement="right"><el-icon><WarningFilled /></el-icon></el-tooltip></div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="chart-card">
      <template #header>
        <div class="chart-header">
          <span>访问趋势</span>
          <span class="chart-legend">
            <span class="legend-item"><span class="dot views-dot"></span>访问次数</span>
            <span class="legend-item"><span class="dot visitors-dot"></span>独立访客</span>
          </span>
        </div>
      </template>
      <div ref="chartRef" class="chart"></div>
    </el-card>

    <el-card shadow="hover" class="chart-card">
      <template #header>
        <div class="chart-header">
          <span>热门页面排行</span>
          <span class="chart-legend">按访问次数排序</span>
        </div>
      </template>
      <div ref="topPagesChartRef" class="chart"></div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { WarningFilled } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import request from '@/api/request'

// 当前选中周期，统计数据和图表实例
const period = ref('today')
const stats = ref({ total_views: 0, unique_visitors: 0, trend: [] })
const chartRef = ref<HTMLDivElement>()
const topPagesChartRef = ref<HTMLDivElement>()
let chart: echarts.ECharts | null = null
let topChart: echarts.ECharts | null = null

// 获取页面访问统计数据
const fetchStats = async () => {
  try {
    const res = await request.get('/admin/stats/pageviews', { params: { period: period.value } })
    if (res.code === 0) {
      stats.value = res.data
      nextTick(() => {
        renderChart()
        renderTopPages()
      })
    }
  } catch (e: any) {
    console.error('获取统计数据失败', e?.message || e)
  }
}

// 渲染访问趋势折线图（访问次数 + 独立访客）
const renderChart = () => {
  if (!chartRef.value) return
  if (!chart) chart = echarts.init(chartRef.value)
  const dates = stats.value.trend.map((t: any) => {
    if (period.value === 'today') return t.label + ':00'
    return t.label?.slice(5)
  })
  chart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: ['访问次数', '独立访客'], bottom: 0 },
    grid: { left: 50, right: 20, top: 20, bottom: 40 },
    xAxis: { type: 'category', data: dates, axisLabel: { fontSize: 12 } },
    yAxis: { type: 'value', minInterval: 1 },
    series: [
      {
        name: '访问次数',
        type: 'line',
        smooth: true,
        data: stats.value.trend.map((t: any) => t.views),
        itemStyle: { color: '#409EFF' },
        areaStyle: { color: 'rgba(64,158,255,0.1)' },
        lineStyle: { width: 3 }
      },
      {
        name: '独立访客',
        type: 'line',
        smooth: true,
        data: stats.value.trend.map((t: any) => t.visitors),
        itemStyle: { color: '#67C23A' },
        areaStyle: { color: 'rgba(103,194,58,0.1)' },
        lineStyle: { width: 3 }
      }
    ]
  })
}

// 渲染热门页面排行图
const renderTopPages = () => {
  if (!topPagesChartRef.value || !stats.value.topPages?.length) return
  if (!topChart) topChart = echarts.init(topPagesChartRef.value)
  const sorted = [...stats.value.topPages].sort((a: any, b: any) => b.views - a.views)
  topChart.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: 50, right: 20, top: 20, bottom: 40 },
    xAxis: { type: 'category', data: sorted.map((p: any) => p.page_url), axisLabel: { rotate: 30, fontSize: 12 } },
    yAxis: { type: 'value', minInterval: 1 },
    series: [{
      name: '访问次数',
      type: 'line',
      smooth: true,
      data: sorted.map((p: any) => p.views),
      itemStyle: { color: '#409EFF' },
      areaStyle: { color: 'rgba(64,158,255,0.1)' },
      lineStyle: { width: 3 }
    }]
  })
}

const handleResize = () => { chart?.resize(); topChart?.resize() }

onMounted(() => {
  fetchStats()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chart?.dispose()
  topChart?.dispose()
})
</script>

<style scoped lang="scss">
.pageviews { padding: 20px; }
.page-header {
  display: flex; justify-content: space-between; align-items: center;
  margin-bottom: 20px; flex-wrap: wrap; gap: 12px;
  h2 { margin: 0; font-size: 1.3rem; }
}
.stats-row { margin-bottom: 20px; }
.stat-card {
  text-align: center; height: 100%;
  .stat-value { font-size: 2.5rem; font-weight: 700; color: #409EFF; line-height: 1.2; }
  .stat-label {
    font-size: 0.9rem; color: #999; margin-top: 4px;
    display: flex; align-items: center; justify-content: center; gap: 4px;
    .el-icon { font-size: 14px; cursor: help; }
  }
}
.unique-card .stat-value { color: #67C23A; }
.chart-card { margin-bottom: 20px; }
.chart-header {
  display: flex; justify-content: space-between; align-items: center;
  font-weight: 600;
}
.chart-legend { font-weight: 400; font-size: 0.85rem; display: flex; gap: 12px; }
.legend-item { display: flex; align-items: center; gap: 4px; }
.dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
.views-dot { background: #409EFF; }
.visitors-dot { background: #67C23A; }
.chart { width: 100%; height: 350px; }
</style>
