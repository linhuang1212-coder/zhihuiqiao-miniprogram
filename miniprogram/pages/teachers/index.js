const { get } = require('../../utils/request')
const { isLoggedIn } = require('../../utils/auth')
const { parseJSON, formatDate } = require('../../utils/util')

Page({
  data: {
    teachers: [],
    filteredTeachers: [],
    keyword: '',
    unlockStatus: {},
    unlockLoaded: false,
    unlockExpireDate: '',
    loaded: false
  },

  onShow() {
    this.loadTeachers()
    if (isLoggedIn()) {
      this.loadUnlockStatus()
    }
  },

  async loadTeachers() {
    try {
      const res = await get('/api/teachers')
      const teachers = Array.isArray(res) ? res : (res.data || [])
      this.setData({ teachers, loaded: true })
      this.filterTeachers()
    } catch (e) {
      console.error('loadTeachers failed:', e)
      this.setData({ loaded: true })
    }
  },

  async loadUnlockStatus() {
    try {
      const res = await get('/api/unlock/status')
      const status = res.data || res
      this.setData({
        unlockStatus: status,
        unlockLoaded: true,
        unlockExpireDate: formatDate(status.expiresAt)
      })
    } catch (e) {
      console.error('loadUnlockStatus failed:', e)
      this.setData({ unlockLoaded: true })
    }
  },

  onSearchInput(e) {
    this.setData({ keyword: e.detail.value })
    this.filterTeachers()
  },

  clearSearch() {
    this.setData({ keyword: '' })
    this.filterTeachers()
  },

  filterTeachers() {
    const kw = (this.data.keyword || '').trim().toLowerCase()
    if (!kw) {
      this.setData({ filteredTeachers: this.data.teachers })
      return
    }
    const filtered = this.data.teachers.filter(t => {
      const profile = t.profile || {}
      const skills = parseJSON(profile.skills, []).join(' ').toLowerCase()
      const name = (t.name || '').toLowerCase()
      const city = (t.city || '').toLowerCase()
      const education = (profile.education || '').toLowerCase()
      return name.includes(kw) || skills.includes(kw) || city.includes(kw) || education.includes(kw)
    })
    this.setData({ filteredTeachers: filtered })
  },

  onTeacherTap(e) {
    const teacher = e.detail.teacher
    if (teacher && teacher.id) {
      wx.navigateTo({ url: `/pages/teacherDetail/index?id=${teacher.id}` })
    }
  },

  goPackages() {
    wx.navigateTo({ url: '/pages/packages/index' })
  }
})
