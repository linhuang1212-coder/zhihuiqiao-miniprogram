const { post, get } = require('./request')

async function login(username, password) {
  const res = await post('/api/auth/login', { username, password })
  if (res.token) {
    wx.setStorageSync('token', res.token)
  }
  wx.setStorageSync('userInfo', res)
  getApp().globalData.userInfo = res
  return res
}

async function register(data) {
  const res = await post('/api/auth/register', data)
  if (res.token) {
    wx.setStorageSync('token', res.token)
  }
  wx.setStorageSync('userInfo', res)
  getApp().globalData.userInfo = res
  return res
}

async function checkAuth() {
  const res = await get('/api/auth/me')
  if (res && res.id) {
    wx.setStorageSync('userInfo', res)
    getApp().globalData.userInfo = res
    return res
  }
  return null
}

function logout() {
  post('/api/auth/logout').catch(() => {})
  wx.removeStorageSync('token')
  wx.removeStorageSync('userInfo')
  getApp().globalData.userInfo = null
  wx.redirectTo({ url: '/pages/login/index' })
}

function getUser() {
  return wx.getStorageSync('userInfo') || null
}

function isLoggedIn() {
  return !!wx.getStorageSync('token')
}

function requireLogin() {
  if (!isLoggedIn()) {
    wx.redirectTo({ url: '/pages/login/index' })
    return false
  }
  return true
}

module.exports = { login, register, checkAuth, logout, getUser, isLoggedIn, requireLogin }
