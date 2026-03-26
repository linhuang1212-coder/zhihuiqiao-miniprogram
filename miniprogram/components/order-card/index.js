const { formatDate, formatPrice } = require('../../utils/util')

Component({
  properties: {
    order: {
      type: Object,
      value: {}
    }
  },

  observers: {
    'order': function (o) {
      if (!o || !o.id) return
      this.setData({
        orderId: o.id ? String(o.id).padStart(6, '0') : '',
        serviceDate: formatDate(o.service_date),
        duration: o.duration ? `${o.duration}小时` : '',
        totalAmount: formatPrice(o.total_amount),
        createdDate: formatDate(o.created_at)
      })
    }
  },

  data: {
    orderId: '',
    serviceDate: '',
    duration: '',
    totalAmount: '',
    createdDate: ''
  },

  methods: {
    handleTap() {
      this.triggerEvent('tap', { order: this.data.order })
    }
  }
})
