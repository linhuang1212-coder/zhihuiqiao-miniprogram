const { formatDate, formatPrice, SERVICE_TYPE_MAP } = require('../../utils/util')

Component({
  properties: {
    demand: {
      type: Object,
      value: {}
    }
  },

  observers: {
    'demand': function (d) {
      if (!d || !d.id) return
      this.setData({
        title: [d.service_category, d.service_specific].filter(Boolean).join(' · '),
        serviceTypeLabel: SERVICE_TYPE_MAP[d.service_type] || d.service_type || '',
        budget: d.budget_min != null && d.budget_max != null
          ? `${formatPrice(d.budget_min)} - ${formatPrice(d.budget_max)}`
          : (d.budget_min != null ? `${formatPrice(d.budget_min)} 起` : '面议'),
        createdDate: formatDate(d.created_at)
      })
    }
  },

  data: {
    title: '',
    serviceTypeLabel: '',
    budget: '',
    createdDate: ''
  },

  methods: {
    handleTap() {
      this.triggerEvent('tap', { demand: this.data.demand })
    }
  }
})
