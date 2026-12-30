// pages/records/index.js
Page({
  data: {
    records: [],
    isManageMode: false,
    showPasswordModal: false,
    passwordInput: '',
    hasSelected: false,
    manageAction: '' // 'delete' or 'edit'
  },

  onShow: function() {
    // 每次页面显示时加载记录
    this.loadRecords();
  },

  loadRecords: function() {
    const records = wx.getStorageSync('diagnosis_records') || [];
    // 重置选择状态
    const recordsWithSelection = records.map(record => ({
      ...record,
      selected: false
    }));
    this.setData({
      records: recordsWithSelection,
      hasSelected: false
    });
  },

  onLoad: function() {
    // 在实际应用中，这里应该从数据库读取记录
  },
  
  // 导航到诊断页面
  navigateToDiagnosis: function() {
    wx.switchTab({
      url: '/pages/diagnosis/index'
    });
  },
  
  // 显示管理选项
  showManageOptions: function() {
    wx.showActionSheet({
      itemList: ['删除记录', '修改记录'],
      success: (res) => {
        this.setData({
          manageAction: res.tapIndex === 0 ? 'delete' : 'edit',
          showPasswordModal: true,
          passwordInput: ''
        });
      }
    });
  },
  
  // 密码输入处理
  onPasswordInput: function(e) {
    this.setData({
      passwordInput: e.detail.value
    });
  },

  // 取消密码输入
  cancelPasswordInput: function() {
    this.setData({
      showPasswordModal: false,
      passwordInput: ''
    });
  },

  // 确认密码
  confirmPassword: function() {
    const correctPassword = '12306';
    if (this.data.passwordInput === correctPassword) {
      this.setData({
        showPasswordModal: false,
        isManageMode: true,
        passwordInput: ''
      });
    wx.showToast({
        title: '已进入管理模式',
      icon: 'success'
    });
    } else {
      wx.showToast({
        title: '密码错误',
        icon: 'error'
      });
    }
  },

  // 切换选择状态
  toggleSelect: function(e) {
    const recordId = e.currentTarget.dataset.id;
    const records = this.data.records.map(record => {
      if (record.id === recordId) {
        return { ...record, selected: !record.selected };
      }
      return record;
    });
    
    const hasSelected = records.some(record => record.selected);
    this.setData({
      records,
      hasSelected
    });
  },

  // 取消管理模式
  cancelManage: function() {
    this.loadRecords();
    this.setData({
      isManageMode: false
    });
  },
  
  // 删除选中的记录
  deleteSelected: function() {
    wx.showModal({
      title: '确认删除',
      content: '确定要删除选中的记录吗？删除后将无法恢复。',
      confirmColor: '#FF3B30',
      success: (res) => {
        if (res.confirm) {
          const selectedIds = this.data.records
            .filter(record => record.selected)
            .map(record => record.id);

          // 从Storage中删除
          let storageRecords = wx.getStorageSync('diagnosis_records') || [];
          storageRecords = storageRecords.filter(record => !selectedIds.includes(record.id));
          wx.setStorageSync('diagnosis_records', storageRecords);

          // 重新加载记录并退出管理模式
          this.loadRecords();
          this.setData({
            isManageMode: false
          });
          
          wx.showToast({
            title: '删除成功',
            icon: 'success'
          });
        }
      }
    });
  },

  // 查看诊断详情
  viewRecord: function(e) {
    const recordId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/pages/result/index?recordId=' + recordId,
    });
  },
  
  // 导出记录
  exportRecord: function(id) {
    wx.showToast({
      title: '导出成功',
      icon: 'success'
    });
    // 实际应用中，这里应该实现导出功能
  }
}) 