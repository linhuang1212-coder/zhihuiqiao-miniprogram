const { requireLogin } = require('../../utils/auth')
const { get } = require('../../utils/request')

Page({
  data: {
    loading: true,
    orders: []
  },

  onShow() {
    if (!requireLogin()) return
    this.loadOrders()
  },

  async loadOrders() {
    this.setData({ loading: true })
    try {
      const res = await get('/api/orders/my')
      const orders = Array.isArray(res) ? res : (res.data || [])
      this.setData({ orders, loading: false })
    } catch (err) {
      console.error('loadOrders error:', err)
      this.setData({ loading: false })
      wx.showToast({ title: '加载失败', icon: 'none' })
    }
  },

  onOrderTap(e) {
    const id = e.currentTarget.dataset.id
    if (id) {
      wx.navigateTo({ url: `/pages/order-detail/index?id=${id}` })
    }
  },

  onPullDownRefresh() {
    this.loadOrders().then(() => wx.stopPullDownRefresh())
  }
})
