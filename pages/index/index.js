/**
 * pages/index/index.js
 * 首页 - 商品列表
 * 展示所有在售教材，支持搜索、分类筛选、排序
 */
const storage = require('../../utils/storage');

Page({
  data: {
    books: [],
    filteredBooks: [],
    searchKeyword: '',
    categories: [
      { key: 'all', label: '全部' },
      { key: 'public', label: '公共课' },
      { key: 'science', label: '理学/工学' },
      { key: 'arts', label: '文学/经管' },
      { key: 'exam', label: '考研资料' }
    ],
    activeCategory: 'all',
    // 筛选
    sortType: 'default',   // default | price-asc | price-desc | condition
    conditionFilter: '',   // '' | '全新' | '9成新' | '有笔记' | '有较多笔记'
    // 用户信息（用于排序）
    currentUser: null,
    // 下拉刷新
    isRefreshing: false
  },

  onLoad() {
    this.loadData();
  },

  onShow() {
    // 每次显示时刷新数据（可从发布页等返回）
    this.loadData();
  },

  /**
   * 加载数据
   */
  loadData() {
    const books = storage.getBooks();
    const user = storage.getUser();
    this.setData({
      books: books,
      currentUser: user
    }, () => {
      this.applyFilters();
    });
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    this.loadData();
    wx.stopPullDownRefresh();
  },

  // ==================== 搜索 ====================

  /**
   * 搜索输入
   */
  onSearchInput(e) {
    this.setData({ searchKeyword: e.detail.value });
  },

  /**
   * 搜索确认
   */
  onSearchConfirm() {
    this.applyFilters();
  },

  /**
   * 清除搜索
   */
  onClearSearch() {
    this.setData({ searchKeyword: '' }, () => {
      this.applyFilters();
    });
  },

  // ==================== 分类筛选 ====================

  /**
   * 切换分类
   */
  onCategoryChange(e) {
    const key = e.currentTarget.dataset.key;
    this.setData({ activeCategory: key }, () => {
      this.applyFilters();
    });
  },

  // ==================== 排序 ====================

  /**
   * 切换排序方式
   */
  onSortChange(e) {
    const type = e.currentTarget.dataset.type;
    this.setData({ sortType: type }, () => {
      this.applyFilters();
    });
  },

  // ==================== 筛选逻辑 ====================

  /**
   * 综合应用：搜索 + 分类 + 排序
   */
  applyFilters() {
    let list = [...this.data.books];

    // 1. 只显示"在售"状态的
    list = list.filter(b => b.status === 'available');

    // 2. 搜索过滤
    const keyword = this.data.searchKeyword.trim().toLowerCase();
    if (keyword) {
      list = list.filter(b =>
        b.title.toLowerCase().includes(keyword) ||
        (b.author && b.author.toLowerCase().includes(keyword)) ||
        (b.isbn && b.isbn.includes(keyword))
      );
    }

    // 3. 分类过滤（基于关键词匹配）
    const category = this.data.activeCategory;
    if (category === 'public') {
      // 公共课：高数、物理、英语、思政等
      const publicKeys = ['高等数学', '大学物理', '英语', '线性代数', '概率论', '思政', '马克思主义', '体育'];
      list = list.filter(b => publicKeys.some(k => b.title.includes(k)));
    } else if (category === 'science') {
      const scienceKeys = ['C++', 'C语言', 'Java', 'Python', '数据结构', '算法', '计算机', '操作系统', '网络', '电路', '机械', '电子'];
      list = list.filter(b => scienceKeys.some(k => b.title.includes(k)));
    } else if (category === 'arts') {
      const artsKeys = ['经济', '管理', '文学', '历史', '哲学', '法学', '新闻', '外语'];
      list = list.filter(b => artsKeys.some(k => b.title.includes(k)));
    } else if (category === 'exam') {
      const examKeys = ['考研', '政治', '英语词汇', '四六级', '公务员', '教资'];
      list = list.filter(b => examKeys.some(k => b.title.includes(k)));
    }

    // 4. 排序：同校 > 同专业 > 其他
    const user = this.data.currentUser;
    if (user) {
      list.sort((a, b) => {
        // 获取卖方用户信息（简单基于userId）
        let aScore = 0, bScore = 0;
        // 同校优先（这里简化处理，实际需查user表；演示数据均为S校）
        if (a.userId === user.openId) aScore += 1;
        if (b.userId === user.openId) bScore += 1;
        return bScore - aScore;
      });
    }

    // 5. 按价格/成色排序
    if (this.data.sortType === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (this.data.sortType === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    }

    this.setData({ filteredBooks: list });
  },

  // ==================== 导航 ====================

  /**
   * 跳转到教材详情
   */
  onBookTap(e) {
    const bookId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/detail/detail?id=${bookId}`
    });
  },

  /**
   * 跳转到发布页
   */
  onPublishTap() {
    wx.navigateTo({
      url: '/pages/publish/publish'
    });
  },

  /**
   * ISBN 扫码
   */
  onScanTap() {
    wx.scanCode({
      scanType: ['barCode', 'qrCode'],
      success: (res) => {
        const isbn = res.result;
        // 使用扫描结果填充搜索
        this.setData({ searchKeyword: isbn }, () => {
          this.applyFilters();
          wx.showToast({
            title: '已识别: ' + isbn,
            icon: 'success'
          });
        });
      },
      fail: () => {
        wx.showToast({
          title: '模拟扫描（演示版）',
          icon: 'none'
        });
        // 模拟：填入一个演示ISBN
        this.setData({ searchKeyword: '9787040396638' }, () => {
          this.applyFilters();
        });
      }
    });
  }
});
