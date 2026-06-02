/**
 * pages/profile/profile.js
 * 个人中心
 * 包含：用户信息编辑、我的发布、我的交易、积分、设置（重置数据/隐私协议）、举报/反馈
 */
const storage = require('../../utils/storage');

Page({
  data: {
    user: null,
    myBooks: [],
    myTransactions: [],
    // 编辑弹窗
    showEditModal: false,
    editForm: {
      nickName: '',
      school: '',
      major: '',
      grade: ''
    },
    // 反馈弹窗
    showFeedbackModal: false,
    feedbackContent: '',
    // 设置
    showSettings: false
  },

  onLoad() {
    this.loadData();
  },

  onShow() {
    this.loadData();
  },

  /**
   * 加载用户数据
   */
  loadData() {
    const user = storage.getUser();
    if (!user) {
      // 如果没有用户，创建默认用户
      const demoUser = {
        openId: 'demo_user_001',
        nickName: '测试小明',
        avatarUrl: '',
        school: 'S大学',
        major: '计算机科学与技术',
        grade: '大三',
        credits: 100
      };
      storage.saveUser(demoUser);
      this.setData({ user: demoUser, myBooks: [], myTransactions: [] });
      return;
    }

    const userId = user.openId;
    const myBooks = storage.getBooksByUser(userId);
    const myTransactions = storage.getTransactionsByUser(userId).map(tx => {
      const book = storage.getBookById(tx.bookId);
      return {
        ...tx,
        bookTitle: book ? book.title : '未知教材',
        bookPrice: book ? book.price : 0
      };
    });

    this.setData({ user, myBooks, myTransactions });
  },

  // ==================== 模拟登录 ====================

  /**
   * 模拟微信登录
   */
  onLogin() {
    wx.showToast({ title: '模拟登录成功', icon: 'success' });
    // 实际项目调用 wx.login() 获取code，这里直接使用存储用户
    if (!this.data.user) {
      const demoUser = {
        openId: 'demo_user_001',
        nickName: '测试小明',
        avatarUrl: '',
        school: 'S大学',
        major: '计算机科学与技术',
        grade: '大三',
        credits: 100
      };
      storage.saveUser(demoUser);
    }
    this.loadData();
  },

  // ==================== 编辑个人信息 ====================

  /**
   * 打开编辑弹窗
   */
  onOpenEdit() {
    const user = this.data.user;
    if (!user) return;

    this.setData({
      showEditModal: true,
      editForm: {
        nickName: user.nickName || '',
        school: user.school || '',
        major: user.major || '',
        grade: user.grade || ''
      }
    });
  },

  onEditNickName(e) { this.setData({ 'editForm.nickName': e.detail.value }); },
  onEditSchool(e) { this.setData({ 'editForm.school': e.detail.value }); },
  onEditMajor(e) { this.setData({ 'editForm.major': e.detail.value }); },
  onEditGrade(e) { this.setData({ 'editForm.grade': e.detail.value }); },

  /**
   * 保存个人信息
   */
  onSaveEdit() {
    const user = { ...this.data.user };
    user.nickName = this.data.editForm.nickName.trim();
    user.school = this.data.editForm.school.trim();
    user.major = this.data.editForm.major.trim();
    user.grade = this.data.editForm.grade.trim();

    storage.saveUser(user);
    wx.showToast({ title: '保存成功', icon: 'success' });
    this.setData({ showEditModal: false, user });
  },

  onCloseEdit() {
    this.setData({ showEditModal: false });
  },

  // ==================== 导航 ====================

  /**
   * 我的发布
   */
  onMyPublishTap() {
    if (this.data.myBooks.length === 0) {
      wx.showToast({ title: '暂无发布记录', icon: 'none' });
      return;
    }
    // 在个人中心直接展示
    wx.showToast({ title: `共发布 ${this.data.myBooks.length} 本教材`, icon: 'none' });
  },

  /**
   * 我的交易
   */
  onMyTransactionTap() {
    wx.navigateTo({
      url: '/pages/bargain/bargain'
    });
  },

  /**
   * 模拟交易按钮（积分获取）
   */
  onSimulateDeal() {
    wx.showModal({
      title: '模拟交易',
      content: '模拟完成一笔交易，获取+20积分？',
      success: (res) => {
        if (res.confirm) {
          const credits = storage.addCredits(20);
          wx.showToast({ title: `模拟交易完成！积分+20（当前${credits}）`, icon: 'success' });
          setTimeout(() => this.loadData(), 800);
        }
      }
    });
  },

  // ==================== 举报 ====================

  onReportUser() {
    wx.showActionSheet({
      itemList: ['举报该用户', '举报某个商品'],
      success: (res) => {
        if (res.tapIndex === 0) {
          storage.addReport({
            type: 'user',
            targetId: this.data.user ? this.data.user.openId : '',
            reason: '用户举报',
            userId: this.data.user ? this.data.user.openId : ''
          });
          wx.showToast({ title: '举报已提交', icon: 'success' });
        } else {
          wx.showToast({ title: '请前往商品详情页举报', icon: 'none' });
        }
      }
    });
  },

  // ==================== 反馈 ====================

  onOpenFeedback() {
    this.setData({ showFeedbackModal: true, feedbackContent: '' });
  },

  onFeedbackInput(e) {
    this.setData({ feedbackContent: e.detail.value });
  },

  onSubmitFeedback() {
    const content = this.data.feedbackContent.trim();
    if (!content) {
      wx.showToast({ title: '请输入反馈内容', icon: 'none' });
      return;
    }
    storage.addFeedback({ content, userId: this.data.user ? this.data.user.openId : '' });
    wx.showToast({ title: '感谢您的反馈！', icon: 'success' });
    this.setData({ showFeedbackModal: false });
  },

  onCloseFeedback() {
    this.setData({ showFeedbackModal: false });
  },

  // ==================== 设置 ====================

  /**
   * 重置演示数据
   */
  onResetData() {
    wx.showModal({
      title: '重置所有数据',
      content: '确定要清除所有数据并恢复演示数据吗？此操作不可撤消！',
      confirmColor: '#EF4444',
      success: (res) => {
        if (res.confirm) {
          storage.clearAllData();
          wx.showToast({ title: '数据已重置', icon: 'success' });
          setTimeout(() => {
            // 重新初始化
            const app = getApp();
            app.initDemoData();
            this.loadData();
          }, 1000);
        }
      }
    });
  },

  /**
   * 隐私协议
   */
  onPrivacyTap() {
    wx.showModal({
      title: '隐私协议（演示）',
      content: '本小程序为校园课程项目演示，所有数据存储在本地设备，不会上传至任何服务器。用户信息仅用于模拟演示。',
      showCancel: false,
      confirmText: '我知道了'
    });
  },

  /**
   * 关于我们
   */
  onAboutTap() {
    wx.showModal({
      title: '关于我们',
      content: '校园二手教材交易平台 v1.0\n\n让知识在校园里温暖流转\n\n软件工程课程团队项目',
      showCancel: false,
      confirmText: '知道了'
    });
  }
});
