// pages/diagnosis/index.js
Page({
  data: {
    tempImagePath: '',
    showPreview: false
  },

  // 调用相机拍照
  takePhoto: function() {
    const that = this;
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['camera'],
      camera: 'back',
      success(res) {
        that.setData({
          tempImagePath: res.tempFiles[0].tempFilePath,
          showPreview: true
        });
      }
    });
  },

  // 从相册选择图片
  chooseFromAlbum: function() {
    const that = this;
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album'],
      success(res) {
        that.setData({
          tempImagePath: res.tempFiles[0].tempFilePath,
          showPreview: true
        });
      }
    });
  },

  // 重新拍照
  retakePhoto: function() {
    this.setData({
      tempImagePath: '',
      showPreview: false
    });
  },

  // 开始分析
  startAnalysis: function() {
    const that = this;
    wx.showLoading({
      title: '分析中...',
    });

    // 获取当前时间
    const now = new Date();
    const date = now.toLocaleDateString();
    const time = now.toLocaleTimeString();

    // 上传图片到本地存储
    const fileName = `diagnosis_${Date.now()}.jpg`;
    wx.saveFile({
      tempFilePath: this.data.tempImagePath,
      success(res) {
        const savedFilePath = res.savedFilePath;
        
        // 获取现有记录
        let records = wx.getStorageSync('diagnosis_records') || [];
        
        // 创建新记录
        const newRecord = {
          id: Date.now().toString(),
          date: date,
          time: time,
          imagePath: savedFilePath,
          diagnosis: '',
          tags: ['正在分析....']
        };

        // 添加新记录到数组开头
        records.unshift(newRecord);
        
        // 保存记录
        wx.setStorageSync('diagnosis_records', records);

        wx.hideLoading();
        
        // 跳转到结果页面
        wx.navigateTo({
          url: '/pages/result/index?recordId=' + newRecord.id,
        });
      },
      fail(error) {
        wx.hideLoading();
        wx.showToast({
          title: '保存失败',
          icon: 'none'
        });
        console.error('保存图片失败：', error);
      }
    });
  }
}) 