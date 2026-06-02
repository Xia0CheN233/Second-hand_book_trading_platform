/**
 * pages/detail/detail.js
 * 教材详情页
 * 展示教材完整信息，"我想要"按钮触发还价流程
 */
const storage = require('../../utils/storage');

Page({
  data: {
    book: null,
    seller: null,
    currentUser: null,
    isOwner: false,          // 是否是自己发布的
    // 还价弹窗
    showOfferModal: false,
    offerPrice: '',
    submitting: false
  },

  onLoad(options) {
    const bookId = options.id;
    if (bookId) {
      this.loadBook(bookId);
    }
  },

  onShow() {
    // 刷新数据（从还价页返回时）
    if (this.data.book) {
      this.loadBook(this.data.book.id);
    }
  },

  /**
   * 加载教材详情
   */
  loadBook(bookId) {
    const book = storage.getBookById(bookId);
    if (!book) {
      wx.showToast({ title: '教材不存在', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 1500);
      return;
    }

    const user = storage.getUser();
    const isOwner = user && book.userId === user.openId;

    // 获取卖家信息（简化：从存储读取或在demo中模拟）
    // 实际应有用户列表，这里演示用mock
    const sellerInfo = this.getSellerInfo(book.userId);

    this.setData({
      book,
      seller: sellerInfo,
      currentUser: user,
      isOwner
    });
  },

  /**
   * 获取卖家信息（演示用）
   */
  getSellerInfo(userId) {
    const user = storage.getUser();
    if (user && user.openId === userId) {
      return user;
    }
    // 模拟其他用户
    const mockUsers = {
      'demo_user_002': {
        nickName: '李学姐',
        avatarUrl: '',
        school: 'S大学',
        major: '软件工程',
        credits: 85
      },
      'demo_user_003': {
        nickName: '张师兄',
        avatarUrl: '',
        school: 'S大学',
        major: '电子信息工程',
        credits: 120
      }
    };
    return mockUsers[userId] || {
      nickName: '未知用户',
      school: 'S大学',
      major: '未知专业',
      credits: 0
    };
  },

  // ==================== 还价弹窗 ====================

  /**
   * 点击"我想要"->弹出还价输入框
   */
  onWantTap() {
    if (this.data.isOwner) {
      wx.showToast({ title: '不能购买自己发布的教材', icon: 'none' });
      return;
    }

    // 检查是否已有pending交易
    const transactions = storage.getTransactions();
    const existing = transactions.find(
      t => t.bookId === this.data.book.id && t.status === 'pending'
    );
    if (existing) {
      wx.showToast({ title: '该教材已有进行中的交易', icon: 'none' });
      return;
    }

    this.setData({
      showOfferModal: true,
      offerPrice: String(this.data.book.price)
    });
  },

  /**
   * 还价金额输入
   */
  onOfferPriceInput(e) {
    this.setData({ offerPrice: e.detail.value });
  },

  /**
   * 确认还价
   */
  onConfirmOffer() {
    const offerPrice = parseFloat(this.data.offerPrice);
    if (!offerPrice || offerPrice <= 0) {
      wx.showToast({ title: '请输入有效的报价', icon: 'none' });
      return;
    }
    if (offerPrice > this.data.book.price) {
      wx.showToast({ title: '报价不能超过售价', icon: 'none' });
      return;
    }

    this.setData({ submitting: true });

    const user = this.data.currentUser;
    const buyerId = user ? user.openId : 'demo_user_001';
    const book = this.data.book;

    // 创建交易
    const tx = storage.createTransaction(book.id, buyerId, book.userId, offerPrice);

    // 更新教材状态为交易中
    storage.updateBookStatus(book.id, 'pending');

    wx.showToast({
      title: '已发送还价请求',
      icon: 'success'
    });

    this.setData({
      showOfferModal: false,
      submitting: false
    });

    // 跳转到聊天页
    setTimeout(() => {
      wx.navigateTo({
        url: `/pages/chat/chat?txId=${tx.id}`
      });
    }, 1000);
  },

  /**
   * 关闭还价弹窗
   */
  onCloseOfferModal() {
    this.setData({
      showOfferModal: false,
      offerPrice: ''
    });
  },

  // ==================== 举报 ====================

  /**
   * 返回上一页
   */
  goBack() {
    wx.navigateBack();
  },

  /**
   * 举报商品
   */
  onReportTap() {
    wx.showActionSheet({
      itemList: ['虚假信息', '违规内容', '价格不合理', '其他'],
      success: (res) => {
        const reasons = ['虚假信息', '违规内容', '价格不合理', '其他'];
        const reason = reasons[res.tapIndex];

        wx.showModal({
          title: '确认举报',
          content: `确定以"${reason}"举报该教材吗？`,
          success: (modalRes) => {
            if (modalRes.confirm) {
              storage.addReport({
                type: 'book',
                targetId: this.data.book.id,
                reason: reason,
                userId: this.data.currentUser ? this.data.currentUser.openId : 'demo_user_001'
              });
              wx.showToast({ title: '举报已提交', icon: 'success' });
            }
          }
        });
      }
    });
  }
});
