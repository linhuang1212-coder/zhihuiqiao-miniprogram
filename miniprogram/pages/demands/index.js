const { requireLogin } = require('../../utils/auth')
const { get } = require('../../utils/request')

Page({
  data: {
    loading: true,
    demands: []
  },

  onShow() {
    if (!requireLogin()) return
    this.loadDemands()
  },

  async loadDemands() {
    this.setData({ loading: true })
    try {
      const res = await get('/api/demands/my')
      const demands = Array.isArray(res) ? res : (res.data || [])
      this.setData({ demands, loading: false })
    } catch (err) {
      console.error('loadDemands error:', err)
      this.setData({ loading: false })
      wx.showToast({ title: '加载失败', icon: 'none' })
    }
  },

  onDemandTap(e) {
    const id = e.currentTarget.dataset.id
    if (id) {
      wx.navigateTo({ url: `/pages/demand-detail/index?id=${id}` })
    }
  },

  onPullDownRefresh() {
    this.loadDemands().then(() => wx.stopPullDownRefresh())
  }
})
