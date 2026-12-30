// pages/herbs/index.js
Page({
  data: {
    herbs: [
      {
        id: '1',
        name: '黄连',
        pinyin: 'Huánglián',
        properties: '性寒，味苦',
        meridians: '心、脾、胃、肝、胆、大肠经',
        effects: '清热燥湿，泻火解毒',
        commonUse: '用于湿热痞满，呕吐，泻痢，黄疸，高热烦躁，心火亢盛，心烦不寐，血热吐衄，目赤肿痛，胎动不安，热毒疮疡，痈肿疔疮。',
        dosage: '2-5g',
        image: '/images/herbs/huanglian.jpg',
        contraindications: '阴虚津伤者忌服，脾胃虚寒者慎用。',
        relatedSymptoms: ['湿热体质', '热毒', '胃热']
      },
      {
        id: '2',
        name: '党参',
        pinyin: 'Dǎngshēn',
        properties: '性平，味甘',
        meridians: '脾、肺经',
        effects: '补中益气，健脾益肺',
        commonUse: '用于脾肺虚弱，气短心悸，食少倦怠，内热消渴，久泻脱肛，自汗，津亏口渴。',
        dosage: '9-30g',
        image: '/images/herbs/dangshen.jpg',
        contraindications: '实证、热证、气滞者忌服。',
        relatedSymptoms: ['脾胃虚弱', '气虚', '肺虚']
      },
      {
        id: '3',
        name: '白术',
        pinyin: 'Báizhú',
        properties: '性温，味甘、苦',
        meridians: '脾、胃经',
        effects: '健脾益气，燥湿利水，止汗，安胎',
        commonUse: '用于脾虚食少，腹胀腹泻，痰饮眩悸，水肿，自汗，胎动不安。',
        dosage: '6-12g',
        image: '/images/herbs/baizhu.jpg',
        contraindications: '阴虚内热、热病初起、湿热停滞者忌服。',
        relatedSymptoms: ['脾胃虚弱', '湿阻', '水肿']
      },
      {
        id: '4',
        name: '茯苓',
        pinyin: 'Fúlíng',
        properties: '性平，味甘、淡',
        meridians: '心、肺、脾、肾经',
        effects: '利水渗湿，健脾，宁心',
        commonUse: '用于水肿尿少，痰饮眩悸，脾虚食少，便溏泄泻，心神不安，惊悸失眠。',
        dosage: '9-15g',
        image: '/images/herbs/fuling.jpg',
        contraindications: '无明显禁忌。',
        relatedSymptoms: ['水湿内停', '脾虚', '心悸']
      }
    ],
    searchValue: '',
    filteredHerbs: []
  },

  onLoad: function() {
    this.setData({
      filteredHerbs: this.data.herbs
    });
  },
  
  // 搜索中药
  onSearch: function(e) {
    const searchVal = e.detail.value.toLowerCase();
    this.setData({
      searchValue: searchVal
    });
    
    if (searchVal === '') {
      this.setData({
        filteredHerbs: this.data.herbs
      });
      return;
    }
    
    const filtered = this.data.herbs.filter(herb => 
      herb.name.includes(searchVal) || 
      herb.pinyin.toLowerCase().includes(searchVal) ||
      herb.effects.includes(searchVal) ||
      herb.relatedSymptoms.some(symptom => symptom.includes(searchVal))
    );
    
    this.setData({
      filteredHerbs: filtered
    });
  },
  
  // 查看中药详情
  viewHerbDetail: function(e) {
    const herbId = e.currentTarget.dataset.id;
    const selectedHerb = this.data.herbs.find(herb => herb.id === herbId);
    
    wx.showModal({
      title: selectedHerb.name,
      content: `【性味】${selectedHerb.properties}\n【归经】${selectedHerb.meridians}\n【功效】${selectedHerb.effects}\n【用法】${selectedHerb.dosage}\n【禁忌】${selectedHerb.contraindications}`,
      showCancel: false
    });
  }
}) 