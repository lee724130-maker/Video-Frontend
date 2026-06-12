import axios from 'axios'
import { ElMessage, ElLoading } from 'element-plus'

// 定义扩展类型
declare module 'axios' {
  export interface AxiosRequestConfig {
    showLoading?: boolean
  }
}

let loading: any = null
let loadingCount = 0

// 创建 axios 实例
const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    
    // 显示 loading
    if (config.showLoading !== false) {
      if (loadingCount === 0) {
        loading = ElLoading.service({
          fullscreen: true,
          text: '加载中...',
          background: 'rgba(0, 0, 0, 0.7)',
        })
      }
      loadingCount++
    }
    
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  (response) => {
    // 关闭 loading
    if (response.config.showLoading !== false) {
      loadingCount--
      if (loadingCount === 0 && loading) {
        loading.close()
      }
    }
    
    const res = response.data
    
    // 处理业务错误
    if (res.code !== undefined && res.code !== 0 && res.code !== 200) {
      ElMessage.error(res.message || '请求失败')
      return Promise.reject(new Error(res.message || '请求失败'))
    }
    
    return res
  },
  (error) => {
    // 关闭 loading
    if (error.config?.showLoading !== false) {
      loadingCount = 0
      if (loading) {
        loading.close()
      }
    }
    
    // 处理 HTTP 错误
    if (error.response) {
      const { status } = error.response
      if (status === 401) {
        ElMessage.error('登录已过期，请重新登录')
        localStorage.removeItem('token')
        window.location.href = '/login'
      } else if (status === 403) {
        ElMessage.error('权限不足')
      } else if (status === 404) {
        ElMessage.error('请求的资源不存在')
      } else if (status === 500) {
        ElMessage.error('服务器错误')
      } else {
        ElMessage.error(error.response.data?.message || '请求失败')
      }
    } else if (error.code === 'ECONNABORTED') {
      ElMessage.error('请求超时，请稍后重试')
    } else if (error.message === 'Network Error') {
      ElMessage.error('网络连接失败，请检查网络')
    } else {
      ElMessage.error(error.message || '网络错误')
    }
    
    return Promise.reject(error)
  }
)

export default request