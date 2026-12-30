// pages/result/index.js
Page({
  data: {
    imagePath: '',
    analysisResult: {
      tongueColor: '',
      coatingColor: '',
      diagnosis: '',
      riskLevel: '',
      description: '',
      suggestions: [],
      herbs: []
    },
    activeTab: 'suggestions',
    isAnalyzing: true,
    fromRecords: false
  },

  // 诊断结果数据
  diagnosisResults: [
    {
      tongueColor: '淡红色',
      coatingColor: '薄白',
      diagnosis: '脾胃虚弱',
      riskLevel: '轻度',
      description: '舌质淡红，舌苔薄白，符合脾胃虚弱的表现。脾胃功能减弱，消化吸收能力下降，易疲倦乏力。',
      suggestions: [
        '保持规律作息，避免熬夜',
        '饮食宜清淡，定时定量',
        '少食生冷，避免暴饮暴食',
        '适当运动，增强体质'
      ],
      herbs: [
        {
          name: '党参',
          property: '性平，味甘，归脾、肺经',
          effect: '补中益气，健脾益肺'
        },
        {
          name: '白术',
          property: '性温，味甘、苦，归脾、胃经',
          effect: '健脾益气，燥湿利水'
        },
        {
          name: '茯苓',
          property: '性平，味甘、淡，归心、脾、肾经',
          effect: '利水渗湿，健脾宁心'
        }
      ]
    },
    {
      tongueColor: '暗红或有瘀点',
      coatingColor: '薄白或薄黄（苔色偏干）',
      diagnosis: '肝郁气滞',
      riskLevel: '中度',
      description: '肝气郁结，气血运行不畅，常表现为情绪抑郁、胸胁胀痛、月经不调等。舌质暗红反映气滞血瘀，薄黄苔提示轻度化热。',
      suggestions: [
        '调节情绪，避免焦虑压抑（可练习深呼吸、冥想）',
        '饮食少油腻，多食理气食物（如陈皮、玫瑰花、白萝卜）',
        '适度运动促进气血流通（如八段锦、散步）',
        '睡前按摩太冲穴、期门穴疏肝解郁'
      ],
      herbs: [
        {
          name: '柴胡疏肝散',
          property: '疏肝理气方',
          effect: '疏肝理气，和解少阳'
        },
        {
          name: '逍遥丸',
          property: '调和肝脾方',
          effect: '疏肝健脾，调节气血'
        }
      ]
    },
    {
      tongueColor: '红或绛红',
      coatingColor: '黄腻苔（苔厚黏腻，覆盖舌面）',
      diagnosis: '湿热内蕴',
      riskLevel: '中度',
      description: '湿热蕴结中焦，阻碍气机，常见口苦口臭、小便黄赤、大便黏滞。舌红苔黄腻为湿热熏蒸之象。',
      suggestions: [
        '饮食清淡，忌辛辣、甜腻、酒类（可食薏米、赤小豆、冬瓜）',
        '避免久坐潮湿环境，保持居室通风干燥',
        '每日饮水1500-2000ml（可加荷叶、决明子代茶饮）',
        '适度出汗排湿（如慢跑、瑜伽）'
      ],
      herbs: [
        {
          name: '茵陈蒿汤',
          property: '清热利湿方',
          effect: '清热利湿，退黄'
        },
        {
          name: '龙胆泻肝丸',
          property: '清泻肝胆方',
          effect: '泻肝胆湿热，清利下焦'
        }
      ]
    }
  ],

  onLoad: function(options) {
    if (options.recordId) {
      // 获取记录
      const records = wx.getStorageSync('diagnosis_records') || [];
      const record = records.find(r => r.id === options.recordId);
      
      if (record) {
        // 设置图片路径
        this.setData({
          imagePath: record.imagePath,
          fromRecords: !!record.diagnosis
        });

        if (record.diagnosis) {
          // 如果是从记录页面进入，直接显示已有的诊断结果
          const diagnosisResult = this.diagnosisResults.find(r => r.diagnosis === record.diagnosis);
          if (diagnosisResult) {
            this.setData({
              isAnalyzing: false,
              analysisResult: diagnosisResult
            });
          }
        } else {
          // 新的诊断流程
          // 获取当前诊断索引
          let currentIndex = wx.getStorageSync('current_diagnosis_index') || 0;
          
          // 选择当前索引对应的诊断结果
          const selectedResult = this.diagnosisResults[currentIndex];
          
          // 更新索引，如果达到最后一个，重新从0开始
          currentIndex = (currentIndex + 1) % this.diagnosisResults.length;
          wx.setStorageSync('current_diagnosis_index', currentIndex);
          
          // 模拟分析延迟
          setTimeout(() => {
            this.setData({
              isAnalyzing: false,
              analysisResult: selectedResult
            });

            // 更新记录
            const updatedRecords = records.map(r => {
              if (r.id === options.recordId) {
                return {
                  ...r,
                  diagnosis: selectedResult.diagnosis,
                  tags: [selectedResult.diagnosis, selectedResult.tongueColor, selectedResult.coatingColor]
                };
              }
              return r;
            });
            wx.setStorageSync('diagnosis_records', updatedRecords);
          }, 4000);
        }
      }
    }
  },
  
  // 切换标签页
  switchTab: function(e) {
    this.setData({
      activeTab: e.currentTarget.dataset.tab
    });
  },
  
  // 保存分析结果
  saveResult: function() {
    wx.showToast({
      title: '结果已保存',
      icon: 'success',
      duration: 2000
    });
    
    setTimeout(function() {
      wx.switchTab({
        url: '/pages/records/index',
      });
    }, 2000);
  },

  // 返回主页
  backToHome: function() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  }
}) 