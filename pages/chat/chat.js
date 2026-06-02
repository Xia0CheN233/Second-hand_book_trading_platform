/**
 * pages/chat/chat.js
 * 模拟聊天页面
 * 基于某笔交易展示历史消息，可发送文本消息（本地存储，无需实时通讯）
 */
const storage = require('../../utils/storage');

Page({
  data: {
    txId: '',
    transaction: null,
    book: null,
    currentUser: null,
    messages: [],
    inputText: '',
    scrollToView: '',
    // 对方信息
    otherUser: {
      nickName: '对方',
      avatarUrl: ''
    }
  },

  onLoad(options) {
    const txId = options.txId;
    if (txId) {
      this.setData({ txId });
      this.loadData();
    }
  },

  onShow() {
    if (this.data.txId) {
      this.loadMessages();
    }
  },

  /**
   * 加载数据
   */
  loadData() {
    const tx = storage.getTransactionById(this.data.txId);
    if (!tx) {
      wx.showToast({ title: '交易不存在', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 1500);
      return;
    }

    const book = storage.getBookById(tx.bookId);
    const user = storage.getUser();
    const userId = user ? user.openId : 'demo_user_001';

    // 确定对方身份（买家或卖家）
    const isBuyer = userId === tx.buyerId;
    const otherId = isBuyer ? tx.sellerId : tx.buyerId;
    const otherUser = this.getOtherUserInfo(otherId);

    this.setData({
      transaction: tx,
      book,
      currentUser: user,
      otherUser,
      messages: tx.messages || []
    }, () => {
      this.scrollToBottom();
    });
  },

  /**
   * 刷新消息列表
   */
  loadMessages() {
    const tx = storage.getTransactionById(this.data.txId);
    if (tx) {
      this.setData({ messages: tx.messages || [] }, () => {
        this.scrollToBottom();
      });
    }
  },

  /**
   * 获取对方信息
   */
  getOtherUserInfo(userId) {
    const mockUsers = {
      'demo_user_001': { nickName: '测试小明', avatarUrl: '' },
      'demo_user_002': { nickName: '李学姐', avatarUrl: '' },
      'demo_user_003': { nickName: '张师兄', avatarUrl: '' }
    };
    return mockUsers[userId] || { nickName: '对方用户', avatarUrl: '' };
  },

  // ==================== 消息发送 ====================

  /**
   * 输入消息
   */
  onInputChange(e) {
    this.setData({ inputText: e.detail.value });
  },

  /**
   * 发送消息
   */
  onSendMessage() {
    const content = this.data.inputText.trim();
    if (!content) return;

    const user = this.data.currentUser;
    const userId = user ? user.openId : 'demo_user_001';

    // 保存消息到 storage（通过交易记录的 messages 数组）
    const success = storage.addTransactionMessage(this.data.txId, userId, content);
    if (success) {
      this.setData({ inputText: '' });
      this.loadMessages();

      // 模拟对方回复（1.5秒后自动回复）
      if (this.data.transaction && this.data.transaction.status === 'pending') {
        setTimeout(() => {
          this.simulateReply();
        }, 1500);
      }
    } else {
      wx.showToast({ title: '发送失败', icon: 'none' });
    }
  },

  /**
   * 模拟对方自动回复
   */
  simulateReply() {
    const tx = storage.getTransactionById(this.data.txId);
    if (!tx) return;

    const user = this.data.currentUser;
    const userId = user ? user.openId : 'demo_user_001';
    const otherId = userId === tx.buyerId ? tx.sellerId : tx.buyerId;

    const autoReplies = [
      '好的，我知道了',
      '可以，没问题',
      '让我再考虑一下',
      '价格方面你还有想法吗？',
      '书保存得很好，你可以放心'
    ];
    const reply = autoReplies[Math.floor(Math.random() * autoReplies.length)];

    storage.addTransactionMessage(this.data.txId, otherId, reply);
    this.loadMessages();
  },

  /**
   * 返回上一页
   */
  goBack() {
    wx.navigateBack();
  },

  /**
   * 滚动到底部
   */
  scrollToBottom() {
    this.setData({ scrollToView: 'msg-bottom' });
  },

  // ==================== 下拉刷新消息 ====================

  onPullDownRefresh() {
    this.loadMessages();
    wx.stopPullDownRefresh();
    wx.showToast({ title: '已刷新', icon: 'success' });
  }
});
