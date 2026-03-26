const BASE_URL = 'http://10.71.15.19:5000'

const AUTH_URLS = ['/api/auth/login', '/api/auth/register']

function request(url, method = 'GET', data = {}) {
  return new Promise((resolve, reject) => {
    const token = wx.getStorageSync('token')
    const header = { 'Content-Type': 'application/json' }
    if (token) {
      header['Authorization'] = `Bearer ${token}`
    }

    wx.request({
      url: `${BASE_URL}${url}`,
      method,
      data,
      header,
      success(res) {
        if (res.statusCode === 401 && !AUTH_URLS.includes(url)) {
          wx.removeStorageSync('token')
          wx.removeStorageSync('userInfo')
          wx.redirectTo({ url: '/pages/login/index' })
          reject(new Error(res.data.message || '未登录'))
          return
        }
        if (res.statusCode >= 400) {
          const msg = (res.data && res.data.message) || '请求失败'
          reject(new Error(msg))
          return
        }
        resolve(res.data)
      },
      fail(err) {
        wx.showToast({ title: '网络请求失败', icon: 'none' })
        reject(err)
      }
    })
  })
}

function get(url, data) {
  return request(url, 'GET', data)
}

function post(url, data) {
  return request(url, 'POST', data)
}

function put(url, data) {
  return request(url, 'PUT', data)
}

function del(url) {
  return request(url, 'DELETE')
}

module.exports = { request, get, post, put, del, BASE_URL }
