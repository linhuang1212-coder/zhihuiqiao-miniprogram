const { getUser, logout, requireLogin } = require('../../utils/auth')
const { get } = require('../../utils/request')

const ROLE_MAP = {
  parent: '家长',
  teacher: '老师'
}

Page({
  data: {
    user: {},
    nameInitial: '',
    roleLabel: '',
    unlockStatus: {},
    remainingText: '暂无套餐'
  },

  onShow() {
    if (!requireLogin()) return
    this.loadUserInfo()
    this.loadUnlockStatus()
  },

  loadUserInfo() {
    const user = getUser()
    if (!user) return
    const nameInitial = (user.name || user.username || '?').charAt(0).toUpperCase()
    const roleLabel = ROLE_MAP[user.role] || user.role || ''
    this.setData({ user, nameInitial, roleLabel })
  },

  async loadUnlockStatus() {
    try {
      const status = await get('/api/unlock/status')
      let remainingText = '暂无套餐'
      if (status.hasActivePackage) {
        remainingText = status.remainingUnlocks === null ? '无限' : `${status.remainingUnlocks}次`
      }
      this.setData({ unlockStatus: status, remainingText })
    } catch (err) {
      console.error('loadUnlockStatus error:', err)
    }
  },

  goToDemands() {
    wx.navigateTo({ url: '/pages/demands/index' })
  },

  goToOrders() {
    wx.switchTab({ url: '/pages/orders/index' })
  },

  goToUnlockHistory() {
    wx.showToast({ title: '功能开发中', icon: 'none' })
  },

  goToPackages() {
    wx.navigateTo({ url: '/pages/packages/index' })
  },

  handleLogout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          logout()
        }
      }
    })
  }
})
