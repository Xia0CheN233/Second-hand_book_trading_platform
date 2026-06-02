/**
 * pages/community/community.js
 * 社区页
 * 两个子模块：笔记分享 + 资料专区，支持发帖、点赞、评论、积分下载
 */
const storage = require('../../utils/storage');

Page({
  data: {
    activeTab: 'notes',       // notes | materials
    posts: [],
    filteredPosts: [],
    currentUser: null,
    // 发帖弹窗
    showPublishModal: false,
    publishType: 'note',      // note | material
    publishForm: {
      title: '',
      content: '',
      creditsRequired: 0
    },
    // 评论弹窗
    showCommentModal: false,
    commentPostId: '',
    commentContent: '',
    // 下拉刷新
    isRefreshing: false
  },

  onLoad() {
    this.loadData();
  },

  onShow() {
    this.loadData();
  },

  /**
   * 加载数据
   */
  loadData() {
    const posts = storage.getPosts();
    const user = storage.getUser();
    this.setData({
      posts,
      currentUser: user
    }, () => {
      this.filterPosts();
    });
  },

  /**
   * 筛选帖子
   */
  filterPosts() {
    const type = this.data.activeTab === 'notes' ? 'note' : 'material';
    const filtered = this.data.posts.filter(p => p.type === type);
    // 按时间排序
    filtered.sort((a, b) => b.createTime - a.createTime);
    this.setData({ filteredPosts: filtered });
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    this.loadData();
    wx.stopPullDownRefresh();
  },

  // ==================== Tab 切换 ====================

  onTabChange(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ activeTab: tab }, () => {
      this.filterPosts();
    });
  },

  // ==================== 发帖弹窗 ====================

  /**
   * 打开发帖弹窗
   */
  onOpenPublish(e) {
    const type = e.currentTarget.dataset.type || 'note';
    this.setData({
      showPublishModal: true,
      publishType: type,
      publishForm: {
        title: '',
        content: '',
        creditsRequired: 0
      }
    });
  },

  /**
   * 关闭发帖弹窗
   */
  onClosePublishModal() {
    this.setData({ showPublishModal: false });
  },

  /**
   * 表单字段输入
   */
  onPublishTitleInput(e) {
    this.setData({ 'publishForm.title': e.detail.value });
  },
  onPublishContentInput(e) {
    this.setData({ 'publishForm.content': e.detail.value });
  },
  onCreditsRequiredInput(e) {
    this.setData({ 'publishForm.creditsRequired': parseInt(e.detail.value) || 0 });
  },

  /**
   * 提交发布帖子
   */
  onSubmitPublish() {
    const { title, content, creditsRequired } = this.data.publishForm;
    if (!title.trim()) {
      wx.showToast({ title: '请输入标题', icon: 'none' });
      return;
    }
    if (!content.trim()) {
      wx.showToast({ title: '请输入内容', icon: 'none' });
      return;
    }

    const user = this.data.currentUser;
    const userId = user ? user.openId : 'demo_user_001';

    const post = {
      userId,
      type: this.data.publishType,
      title: title.trim(),
      content: content.trim(),
      images: [],
      fileUrl: this.data.publishType === 'material' ? '/files/material-demo.zip' : '',
      creditsRequired: this.data.publishType === 'material' ? creditsRequired : 0,
      likes: 0,
      comments: [],
      createTime: Date.now()
    };

    storage.addPost(post);
    // 发帖 +5 积分（每日限3次，这里简化为每次+5）
    storage.addCredits(5);

    wx.showToast({ title: '发布成功！积分+5', icon: 'success' });
    this.setData({ showPublishModal: false });
    this.loadData();
  },

  // ==================== 点赞 ====================

  onLikePost(e) {
    const postId = e.currentTarget.dataset.id;
    const likes = storage.toggleLikePost(postId);
    wx.showToast({ title: `已点赞 (${likes})`, icon: 'none' });
    this.loadData();
  },

  // ==================== 评论 ====================

  /**
   * 打开评论弹窗
   */
  onOpenComment(e) {
    const postId = e.currentTarget.dataset.id;
    this.setData({
      showCommentModal: true,
      commentPostId: postId,
      commentContent: ''
    });
  },

  onCommentInput(e) {
    this.setData({ commentContent: e.detail.value });
  },

  /**
   * 提交评论
   */
  onSubmitComment() {
    const content = this.data.commentContent.trim();
    if (!content) {
      wx.showToast({ title: '请输入评论内容', icon: 'none' });
      return;
    }

    const user = this.data.currentUser;
    const userId = user ? user.openId : 'demo_user_001';

    storage.addComment(this.data.commentPostId, userId, content);
    wx.showToast({ title: '评论成功', icon: 'success' });
    this.setData({ showCommentModal: false });
    this.loadData();
  },

  onCloseCommentModal() {
    this.setData({ showCommentModal: false });
  },

  // ==================== 资料下载（积分） ====================

  /**
   * 下载资料
   */
  onDownloadMaterial(e) {
    const postId = e.currentTarget.dataset.id;
    const post = this.data.posts.find(p => p.id === postId);
    if (!post) return;

    const credits = storage.getCredits();
    if (credits < post.creditsRequired) {
      wx.showToast({
        title: `积分不足！需要${post.creditsRequired}分，当前${credits}分`,
        icon: 'none',
        duration: 2500
      });
      return;
    }

    wx.showModal({
      title: '下载资料',
      content: `需要消耗 ${post.creditsRequired} 积分（当前：${credits}）\n模拟下载，积分将被扣除`,
      success: (res) => {
        if (res.confirm) {
          const success = storage.deductCredits(post.creditsRequired);
          if (success) {
            wx.showToast({
              title: `下载成功！已扣除${post.creditsRequired}积分`,
              icon: 'success'
            });
          } else {
            wx.showToast({ title: '积分不足', icon: 'none' });
          }
        }
      }
    });
  }
});
