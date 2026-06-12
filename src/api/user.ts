import request from './request'

// 登录
export const login = (data: { username: string; password: string }) => {
  return request.post('/admin/auth/login', data, { showLoading: true })
}

// 获取用户信息
export const getUserInfo = () => {
  return request.get('/admin/auth/me')
}

// 用户列表
export const getUserList = (params: any) => {
  return request.get('/admin/users', { params })
}

// 更新用户
export const updateUser = (id: number, data: any) => {
  return request.put(`/admin/users/${id}`, data)
}

// 调整用户积分
export const adjustUserCredits = (id: number, data: { amount: number; remark: string }) => {
  return request.post(`/admin/users/${id}/credits`, data)
}

// 封禁用户
export const blockUser = (id: number) => {
  return request.post(`/admin/users/${id}/block`)
}

// 解封用户
export const unblockUser = (id: number) => {
  return request.post(`/admin/users/${id}/unblock`)
}

// 删除用户（永久删除）
export const deleteUser = (id: number) => {
  return request.delete(`/admin/users/${id}`)
}

// 移除用户VIP
export const removeUserVip = (id: number) => {
  return request.post(`/admin/users/${id}/remove-vip`)
}

// 确认订单（开通VIP）
export const confirmOrder = (orderNo: string) => {
  return request.post(`/admin/orders/${orderNo}/confirm`)
}