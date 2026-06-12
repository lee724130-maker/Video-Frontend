import request from './request'

// 获取仪表盘统计数据
export const getDashboardStats = () => {
  return request.get('/admin/dashboard/stats')
}

// 获取任务趋势
export const getTaskTrend = (period: 'week' | 'month') => {
  return request.get('/admin/dashboard/task-trend', { params: { period } })
}

// 获取任务分布
export const getTaskDistribution = () => {
  return request.get('/admin/dashboard/task-distribution')
}

// 获取最近任务
export const getRecentTasks = (limit: number = 10) => {
  return request.get('/admin/dashboard/recent-tasks', { params: { limit } })
}