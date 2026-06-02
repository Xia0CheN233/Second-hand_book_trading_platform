/**
 * pages/bargain/bargain.js
 * 还价管理页
 * 包含两个Tab：我收到的还价（卖家视角）、我发出的还价（买家视角）
 */
const storage = require('../../utils/storage');

Page({
  data: {
    activeTab: 'received',    // received | sent
    receivedTransactions: [], // 我收到的还价（我是卖家）
    sentTransactions: [],     // 我发出的还价（我是买家）
    currentUser: null
  },

  onLoad() {
    this.loadData();
  },

  /**
   * 返回上一页
   */
  goBack() {
    wx.navigateBack();
  },

  onShow() {
    this.loadData();
  },

  /**
   * 加载交易数据
   */
  loadData() {
    const user = storage.getUser();
    const userId = user ? user.openId : 'demo_user_001';
    const allTransactions = storage.getTransactions();

    // 我收到的还价 = 我是卖家 且 状态为 pending
    const received = allTransactions
      .filter(t => t.sellerId === userId && t.status === 'pending')
      .map(t => this.enrichTransaction(t));

    // 我发出的还价 = 我是买家
    const sent = allTransactions
      .filter(t => t.buyerId === userId)
      .map(t => this.enrichTransaction(t));

    this.setData({
      currentUser: user,
      receivedTransactions: received,
      sentTransactions: sent
    });
  },

  /**
   * 丰富交易数据（附加教材名等）
   */
  enrichTransaction(tx) {
    const book = storage.getBookById(tx.bookId);
    return {
      ...tx,
      bookTitle: book ? book.title : '未知教材',
      bookPrice: book ? book.price : 0,
      bookCondition: book ? book.condition : ''
    };
  },

  // ==================== Tab 切换 ====================

  onTabChange(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ activeTab: tab });
  },

  // ==================== 卖家操作 ====================

  /**
   * 接受还价
   */
  onAcceptOffer(e) {
    const txId = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认接受',
      content: '接受报价后将生成交易记录，确定继续？',
      success: (res) => {
        if (res.confirm) {
          const tx = storage.getTransactionById(txId);
          // 更新交易状态
          storage.updateTransactionStatus(txId, 'completed');
          // 更新教材状态为已售
          storage.updateBookStatus(tx.bookId, 'sold');
          // 卖家完成交易 +20 积分
          storage.addCredits(20);

          wx.showToast({ title: '交易完成！积分+20', icon: 'success' });
          setTimeout(() => {
            this.loadData();
            // 跳转到聊天页
            wx.navigateTo({ url: `/pages/chat/chat?txId=${txId}` });
          }, 1000);
        }
      }
    });
  },

  /**
   * 拒绝还价
   */
  onRejectOffer(e) {
    const txId = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认拒绝',
      content: '拒绝后该报价将关闭，确定继续？',
      success: (res) => {
        if (res.confirm) {
          const tx = storage.getTransactionById(txId);
          storage.updateTransactionStatus(txId, 'rejected');
          // 恢复教材状态
          storage.updateBookStatus(tx.bookId, 'available');

          wx.showToast({ title: '已拒绝该报价', icon: 'success' });
          setTimeout(() => this.loadData(), 800);
        }
      }
    });
  },

  // ==================== 导航 ====================

  /**
   * 跳转到聊天页
   */
  onChatTap(e) {
    const txId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/chat/chat?txId=${txId}`
    });
  },

  /**
   * 模拟确认完成（买家视角）
   */
  onSimulateComplete(e) {
    const txId = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认交易完成',
      content: '模拟确认交易完成，双方将获得积分',
      success: (res) => {
        if (res.confirm) {
          const tx = storage.getTransactionById(txId);
          storage.updateTransactionStatus(txId, 'completed');
          storage.updateBookStatus(tx.bookId, 'sold');
          // 买家完成交易 +20 积分
          storage.addCredits(20);

          wx.showToast({ title: '确认完成！积分+20', icon: 'success' });
          setTimeout(() => this.loadData(), 800);
        }
      }
    });
  }
});
