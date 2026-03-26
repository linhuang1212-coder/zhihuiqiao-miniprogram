const { getUser, isLoggedIn, requireLogin } = require('../../utils/auth')
const { get } = require('../../utils/request')
const { formatDate, STATUS_MAP } = require('../../utils/util')

Page({
  data: {
    loading: true,
    userName: '',
    stats: {
      openDemands: 0,
      activeOrders: 0,
      completedOrders: 0,
      totalDemands: 0,
      totalUnlocked: 0,
      remainingUnlocks: '0'
    },
    recentDemands: [],
    recentOrders: [],
    hasData: false
  },

  onShow() {
    if (!requireLogin()) return
    this.loadData()
  },

  async loadData() {
    this.setData({ loading: true })

    const user = getUser()
    const userName = (user && user.name) || '家长'

    try {
      const [demands, orders, unlockStatus] = await Promise.all([
        get('/api/demands/my').catch(() => []),
        get('/api/orders/my').catch(() => []),
        get('/api/unlock/status').catch(() => ({}))
      ])

      const demandList = Array.isArray(demands) ? demands : (demands.data || [])
      const orderList = Array.isArray(orders) ? orders : (orders.data || [])

      const openDemands = demandList.filter(d => d.status === 'open').length
      const activeOrders = orderList.filter(o =>
        o.serviceStatus === 'in_progress' || o.serviceStatus === 'scheduled'
      ).length
      const completedOrders = orderList.filter(o => o.serviceStatus === 'completed').length

      let remainingText = '0'
      if (unlockStatus.hasActivePackage) {
        remainingText = unlockStatus.remainingUnlocks === null ? '无限' : String(unlockStatus.remainingUnlocks)
      }

      const safeSort = (a, b) => {
        const ta = a.createdAt ? new Date(String(a.createdAt).replace(/-/g, '/')).getTime() : 0
        const tb = b.createdAt ? new Date(String(b.createdAt).replace(/-/g, '/')).getTime() : 0
        return tb - ta
      }

      const recentDemands = demandList
        .sort(safeSort)
        .slice(0, 3)
        .map(d => ({
          id: d.id,
          category: d.serviceCategory || '未分类',
          service: d.specificService || '',
          status: d.status || '',
          statusText: STATUS_MAP[d.status] || d.status || '',
          date: formatDate(d.createdAt)
        }))

      const recentOrders = orderList
        .sort(safeSort)
        .slice(0, 3)
        .map(o => ({
          id: o.id,
          orderNo: '#' + String(o.id).padStart(6, '0'),
          date: formatDate(o.serviceDate || o.createdAt),
          amount: o.totalAmount != null ? '¥' + o.totalAmount : '面议',
          status: o.serviceStatus || '',
          statusText: STATUS_MAP[o.serviceStatus] || o.serviceStatus || ''
        }))

      this.setData({
        loading: false,
        userName,
        stats: {
          openDemands,
          activeOrders,
          completedOrders,
          totalDemands: demandList.length,
          totalUnlocked: unlockStatus.totalUnlocked || 0,
          remainingUnlocks: remainingText
        },
        recentDemands,
        recentOrders,
        hasData: demandList.length > 0 || orderList.length > 0
      })
    } catch (err) {
      console.error('loadData error:', err)
      this.setData({ loading: false, userName })
      wx.showToast({ title: '加载失败，请重试', icon: 'none' })
    }
  },

  onPostDemand() {
    wx.navigateTo({ url: '/pages/postDemand/index' })
  },

  onBrowseTeachers() {
    wx.switchTab({ url: '/pages/teachers/index' })
  },

  onBuyPackage() {
    wx.navigateTo({ url: '/pages/packages/index' })
  },

  onViewOrders() {
    wx.switchTab({ url: '/pages/orders/index' })
  },

  onViewAllDemands() {
    wx.navigateTo({ url: '/pages/demands/index' })
  },

  onDemandTap(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/demands/index?id=${id}` })
  },

  onOrderTap(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/orders/detail?id=${id}` })
  },

  onPullDownRefresh() {
    this.loadData().then(() => wx.stopPullDownRefresh())
  }
})
