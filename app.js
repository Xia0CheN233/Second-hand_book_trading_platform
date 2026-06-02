/**
 * 校园二手教材交易平台 - 微信小程序
 * 全局入口文件
 * 使用本地 Storage 模拟所有数据存储，无需后端服务
 */
App({
  /**
   * 小程序启动时执行
   */
  onLaunch() {
    // 初始化演示数据
    this.initDemoData();
  },

  /**
   * 初始化演示数据
   * 预填充测试用户、教材、帖子、交易数据，方便演示
   */
  initDemoData() {
    // 仅首次运行或数据被清空时初始化
    const books = wx.getStorageSync('books');
    if (books && books.length > 0) return;

    // --- 初始化测试用户 ---
    const demoUser = {
      openId: 'demo_user_001',
      nickName: '测试小明',
      avatarUrl: '/images/default-avatar.png',
      school: 'S大学',
      major: '计算机科学与技术',
      grade: '大三',
      credits: 100
    };
    wx.setStorageSync('user', demoUser);

    // --- 初始化演示教材数据 ---
    const demoBooks = [
      {
        id: 'book_001',
        userId: 'demo_user_001',
        title: '高等数学（同济七版）上册',
        author: '同济大学数学系',
        isbn: '9787040396638',
        price: 15.0,
        originalPrice: 42.0,
        condition: '9成新',
        images: ['/images/book-math.jpg'],
        status: 'available',   // available | pending | sold
        createTime: Date.now() - 86400000
      },
      {
        id: 'book_002',
        userId: 'demo_user_002',
        title: 'C++ Primer Plus 中文版',
        author: 'Stephen Prata',
        isbn: '9787115390592',
        price: 30.0,
        originalPrice: 89.0,
        condition: '有笔记',
        images: ['/images/book-cpp.jpg'],
        status: 'available',
        createTime: Date.now() - 172800000
      },
      {
        id: 'book_003',
        userId: 'demo_user_002',
        title: '大学物理（上）',
        author: '张三',
        isbn: '9787040012347',
        price: 12.0,
        originalPrice: 35.0,
        condition: '全新',
        images: ['/images/book-physics.jpg'],
        status: 'available',
        createTime: Date.now() - 259200000
      },
      {
        id: 'book_004',
        userId: 'demo_user_003',
        title: '线性代数',
        author: '李四',
        isbn: '9787040012354',
        price: 8.0,
        originalPrice: 28.0,
        condition: '有较多笔记',
        images: ['/images/book-linear.jpg'],
        status: 'available',
        createTime: Date.now() - 345600000
      },
      {
        id: 'book_005',
        userId: 'demo_user_001',
        title: '数据结构（C语言版）',
        author: '严蔚敏',
        isbn: '9787302147510',
        price: 20.0,
        originalPrice: 45.0,
        condition: '9成新',
        images: ['/images/book-ds.jpg'],
        status: 'available',
        createTime: Date.now() - 432000000
      },
      {
        id: 'book_006',
        userId: 'demo_user_003',
        title: '考研英语词汇',
        author: '新东方',
        isbn: '9787510001237',
        price: 18.0,
        originalPrice: 55.0,
        condition: '全新',
        images: ['/images/book-english.jpg'],
        status: 'available',
        createTime: Date.now() - 518400000
      }
    ];
    wx.setStorageSync('books', demoBooks);

    // --- 初始化演示交易数据 ---
    const demoTransactions = [
      {
        id: 'tx_001',
        bookId: 'book_002',
        buyerId: 'demo_user_001',
        sellerId: 'demo_user_002',
        offerPrice: 25.0,
        status: 'pending',    // pending | accepted | rejected | completed
        messages: [
          { senderId: 'demo_user_001', content: '你好，这本书还在吗？', time: Date.now() - 7200000 },
          { senderId: 'demo_user_002', content: '在的，几乎全新', time: Date.now() - 3600000 }
        ]
      }
    ];
    wx.setStorageSync('transactions', demoTransactions);

    // --- 初始化演示社区帖子 ---
    const demoPosts = [
      {
        id: 'post_001',
        userId: 'demo_user_001',
        type: 'note',         // note | material
        title: '高数期末复习重点总结',
        content: '整理了高等数学（同济七版）上册的期末复习重点，包括极限、导数、积分等核心知识点，希望对大家有帮助！\n\n第一章：函数与极限\n- 极限的定义与计算\n- 无穷小与无穷大\n- 连续性与间断点\n\n第二章：导数与微分\n- 导数的定义\n- 求导法则\n- 高阶导数',
        images: [],
        fileUrl: '',
        creditsRequired: 0,
        likes: 12,
        comments: [
          { userId: 'demo_user_002', content: '太有用了，非常感谢！', time: Date.now() - 3600000 }
        ],
        createTime: Date.now() - 86400000
      },
      {
        id: 'post_002',
        userId: 'demo_user_002',
        type: 'material',
        title: 'C++ 期末复习资料包',
        content: '包含C++课程的全部PPT、实验报告模板和往年期末考试真题，非常全面！\n\n资料包含：\n1. 全部课程PPT（16讲）\n2. 实验报告模板（8个实验）\n3. 17-21年期末考试真题\n4. 重点代码示例',
        images: [],
        fileUrl: '/files/cpp-review.zip',
        creditsRequired: 5,
        likes: 8,
        comments: [],
        createTime: Date.now() - 172800000
      },
      {
        id: 'post_003',
        userId: 'demo_user_003',
        type: 'note',
        title: '考研英语复习经验分享',
        content: '作为一个上岸的学长，分享一下我的考研英语复习经验。\n\n1. 单词：每天坚持背50个，用艾宾浩斯记忆法\n2. 阅读：从真题入手，每篇精读\n3. 作文：背诵模板+自己写\n4. 翻译：多练多总结\n\n祝大家都能考上心仪的学校！',
        images: [],
        fileUrl: '',
        creditsRequired: 0,
        likes: 25,
        comments: [
          { userId: 'demo_user_001', content: '学长可以加个微信吗？', time: Date.now() - 8000000 }
        ],
        createTime: Date.now() - 259200000
      }
    ];
    wx.setStorageSync('posts', demoPosts);

    // --- 初始化空数据 ---
    wx.setStorageSync('reports', []);
    wx.setStorageSync('feedbacks', []);
  },

  /**
   * 全局数据：当前用户信息缓存
   */
  globalData: {
    userInfo: null
  }
});
