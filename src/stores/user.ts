import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login as loginApi, getUserInfo as getUserInfoApi } from '@/api/user'
import router from '@/router'

// 生产环境下请通过 .env.production 配置 VITE_API_BASE_URL（形如：https://abc.leesystem.xyz/api）
// 这里取“源站”用于拼接头像等静态资源 URL
const API_ORIGIN = (import.meta.env.VITE_API_BASE_URL || 'https://abc.leesystem.xyz/api').replace(/\/api\/?$/, '')

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') || '')
  const userInfo = ref<any>(null)

  const setToken = (newToken: string) => {
    token.value = newToken
    localStorage.setItem('token', newToken)
  }

  const login = async (username: string, password: string) => {
    try {
      // loginApi 返回的是 response.data，已经解包了
      const res = await loginApi({ username, password })
      console.log('登录响应:', res)
      
      // 检查响应结构
      if (res && res.code === 0 && res.data) {
        // 保存 token
        setToken(res.data.token)
        // 保存用户信息
        userInfo.value = res.data.user
        localStorage.setItem('userInfo', JSON.stringify(res.data.user))
        return { success: true, data: res.data }
      } else {
        return { success: false, message: res?.message || '登录失败' }
      }
    } catch (error: any) {
      console.error('登录错误:', error)
      return { success: false, message: error.message || '登录失败' }
    }
  }

  const getUserInfo = async () => {
    try {
      const res = await getUserInfoApi()
      if (res.code === 0) {
        userInfo.value = res.data
        localStorage.setItem('userInfo', JSON.stringify(res.data))
      }
      return res
    } catch (error) {
      console.error('获取用户信息失败:', error)
      throw error
    }
  }

  // 刷新用户信息（用于 VIP 开通后更新）
  const refreshUserInfo = async () => {
    try {
      const res = await getUserInfoApi()
      if (res.code === 0 && res.data) {
        userInfo.value = res.data
        localStorage.setItem('userInfo', JSON.stringify(res.data))
        return { success: true, user: res.data }
      }
      return { success: false, message: res?.message || '刷新失败' }
    } catch (error: any) {
      console.error('刷新用户信息失败:', error)
      return { success: false, message: error.message || '刷新失败' }
    }
  }

  const logout = () => {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
    router.push('/login')
  }

  // 从本地存储恢复用户信息
  const restoreUserInfo = () => {
    const savedUserInfo = localStorage.getItem('userInfo')
    if (savedUserInfo) {
      userInfo.value = JSON.parse(savedUserInfo)
    }
  }

  // ========== 计算属性 ==========
  
  // 用户对象（兼容旧代码）
  const user = computed(() => userInfo.value)
  
  // 用户头像
  const userAvatar = computed(() => {
    if (!userInfo.value?.avatar) {
      return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%238f9ec9"%3E%3Cpath d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/%3E%3C/svg%3E'
    }
    const avatar = userInfo.value.avatar
    if (avatar.startsWith('http') || avatar.startsWith('data:')) {
      return avatar
    }
    if (avatar.startsWith('/')) {
      return `${API_ORIGIN}${avatar}`
    }
    return `${API_ORIGIN}/${avatar}`
  })

  // 是否已登录
  const isLoggedIn = computed(() => !!token.value && !!userInfo.value)

  // 是否 VIP 会员
  const isVip = computed(() => {
    if (!userInfo.value) return false
    if (userInfo.value.vip_level === 'none') return false
    if (userInfo.value.vip_expired_at) {
      return new Date(userInfo.value.vip_expired_at) > new Date()
    }
    return false
  })

  // VIP 等级
  const vipLevel = computed(() => {
    if (!userInfo.value) return 'none'
    if (!isVip.value) return 'none'
    return userInfo.value.vip_level || 'none'
  })

  // VIP 剩余天数
  const vipRemainingDays = computed(() => {
    if (!userInfo.value?.vip_expired_at) return 0
    if (!isVip.value) return 0
    const expireDate = new Date(userInfo.value.vip_expired_at)
    const now = new Date()
    if (expireDate <= now) return 0
    return Math.ceil((expireDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  })

  // 积分余额
  const creditsBalance = computed(() => userInfo.value?.credits_balance || 0)

  // 总任务数
  const totalTasks = computed(() => userInfo.value?.total_tasks || 0)

  // 初始化时恢复用户信息
  restoreUserInfo()

  return {
    // 状态
    token,
    userInfo,
    // 计算属性
    user,
    userAvatar,
    isLoggedIn,
    isVip,
    vipLevel,
    vipRemainingDays,
    creditsBalance,
    totalTasks,
    // 方法
    setToken,
    login,
    getUserInfo,
    refreshUserInfo,
    logout,
    restoreUserInfo,
  }
})
