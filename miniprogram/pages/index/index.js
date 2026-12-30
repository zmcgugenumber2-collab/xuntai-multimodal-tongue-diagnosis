const { envList } = require("../../envList");
const { QuickStartPoints, QuickStartSteps } = require("./constants");

Page({
  data: {
    knowledgePoints: QuickStartPoints,
    steps: QuickStartSteps,
    currentSwiperIndex: 0,
    statusBarHeight: 0,
    swiperList: [
      'https://i.imgur.com/vsGSIdU.png',
      'https://i.imgur.com/nqud2j5.png',
      'https://i.imgur.com/hRNY6XA.png',
      'https://i.imgur.com/84Am7BR.png'
    ]
  },

  copyCode(e) {
    const code = e.target?.dataset?.code || '';
    wx.setClipboardData({
      data: code,
      success: () => {
        wx.showToast({
          title: '已复制',
        })
      },
      fail: (err) => {
        console.error('复制失败-----', err);
      }
    })
  },

  discoverCloud() {
    wx.switchTab({
      url: '/pages/examples/index',
    })
  },

  gotoGoodsListPage() {
    wx.navigateTo({
      url: '/pages/goods-list/index',
    })
  },

  onLoad() {
    // 获取状态栏高度
    const systemInfo = wx.getSystemInfoSync();
    this.setData({
      statusBarHeight: systemInfo.statusBarHeight
    });
  },

  navigateToDiagnosis: function() {
    wx.switchTab({
      url: '/pages/diagnosis/index'
    })
  },

  navigateToResult: function() {
    wx.navigateTo({
      url: '/pages/result/index',
    })
  },

  navigateToRecords: function() {
    wx.switchTab({
      url: '/pages/records/index',
    })
  },

  navigateToHerbs: function() {
    wx.switchTab({
      url: '/pages/herbs/index',
    })
  },

  // 轮播图切换事件
  onSwiperChange(e) {
    this.setData({
      currentSwiperIndex: e.detail.current
    });
  },

  // 上一张图片
  prevImage() {
    let index = this.data.currentSwiperIndex;
    index = (index - 1 + this.data.swiperList.length) % this.data.swiperList.length;
    this.setData({
      currentSwiperIndex: index
    });
  },

  // 下一张图片
  nextImage() {
    let index = this.data.currentSwiperIndex;
    index = (index + 1) % this.data.swiperList.length;
    this.setData({
      currentSwiperIndex: index
    });
  }
});
