const { get, post } = require('../../utils/request')
const { parseJSON, formatDate, formatPrice, SERVICE_TYPE_MAP } = require('../../utils/util')

Page({
  data: {
    teacher: {},
    reviews: [],
    loaded: false,
    unlocking: false,
    ordering: false,
    nameChar: '?',
    rateText: '',
    ratingRound: 0,
    skillsList: [],
    serviceTypesList: [],
    serviceAreasList: []
  },

  onLoad(options) {
    this.teacherId = options.id
    if (!this.teacherId) {
      wx.showToast({ title: '参数错误', icon: 'none' })
      return
    }
    this.loadTeacher()
    this.loadReviews()
  },

  async loadTeacher() {
    try {
      const res = await get(`/api/teachers/${this.teacherId}`)
      const teacher = res.data || res
      const profile = teacher.profile || {}

      const skillsList = parseJSON(profile.skills, [])
      const serviceTypesList = parseJSON(profile.serviceTypes, []).map(t => SERVICE_TYPE_MAP[t] || t)
      const serviceAreasList = parseJSON(profile.serviceAreas, [])
      const ratingRound = Math.round(profile.ratingAvg || 0)
      const nameChar = teacher.name ? teacher.name.charAt(0) : '?'

      let rateText = ''
      if (profile.hourlyRateMin != null && profile.hourlyRateMax != null) {
        rateText = `${formatPrice(profile.hourlyRateMin)}-${formatPrice(profile.hourlyRateMax)}/时`
      } else if (profile.hourlyRateMin != null) {
        rateText = `${formatPrice(profile.hourlyRateMin)}起/时`
      }

      this.setData({
        teacher,
        loaded: true,
        skillsList,
        serviceTypesList,
        serviceAreasList,
        ratingRound,
        nameChar,
        rateText
      })
    } catch (e) {
      console.error('loadTeacher failed:', e)
      this.setData({ loaded: true })
    }
  },

  async loadReviews() {
    try {
      const res = await get('/api/reviews', { teacherId: this.teacherId })
      const list = Array.isArray(res) ? res : (res.data || [])
      const reviews = list.slice(0, 5).map(r => ({
        ...r,
        dateStr: formatDate(r.createdAt)
      }))
      this.setData({ reviews })
    } catch (e) {
      console.error('loadReviews failed:', e)
    }
  },

  async handleUnlock() {
    if (this.data.unlocking) return
    this.setData({ unlocking: true })
    try {
      await post(`/api/unlock/${this.teacherId}`)
      wx.showToast({ title: '解锁成功', icon: 'success' })
      this.loadTeacher()
    } catch (e) {
      console.error('unlock failed:', e)
    } finally {
      this.setData({ unlocking: false })
    }
  },

  async handleOrder() {
    if (this.data.ordering) return
    this.setData({ ordering: true })
    try {
      const demandRes = await get('/api/demands/my')
      const demands = Array.isArray(demandRes) ? demandRes : (demandRes.data || [])
      const openDemand = demands.find(d => d.status === 'open')

      if (!openDemand) {
        wx.showToast({ title: '请先发布需求', icon: 'none' })
        this.setData({ ordering: false })
        return
      }

      await post('/api/orders', {
        teacherId: this.teacherId,
        demandId: openDemand.id
      })
      wx.showToast({ title: '预约成功', icon: 'success' })
      setTimeout(() => {
        wx.switchTab({ url: '/pages/orders/index' })
      }, 1500)
    } catch (e) {
      console.error('order failed:', e)
    } finally {
      this.setData({ ordering: false })
    }
  },

  goPackages() {
    wx.navigateTo({ url: '/pages/packages/index' })
  }
})
