/**
 * storage.js - 本地存储工具模块
 * 封装 wx.Storage 的读写操作，以及积分计算、ID生成等公共函数
 */

const STORAGE_KEYS = {
  USER: 'user',
  BOOKS: 'books',
  TRANSACTIONS: 'transactions',
  POSTS: 'posts',
  REPORTS: 'reports',
  FEEDBACKS: 'feedbacks'
};

/**
 * 生成唯一ID
 * @returns {string} 格式: 前缀_时间戳_随机串
 */
function generateId(prefix = 'id') {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `${prefix}_${timestamp}_${random}`;
}

// ==================== 通用读写 ====================

/**
 * 读取存储数据
 */
function getData(key) {
  try {
    return wx.getStorageSync(key) || null;
  } catch (e) {
    console.error(`[storage] 读取 ${key} 失败:`, e);
    return null;
  }
}

/**
 * 写入存储数据
 */
function setData(key, value) {
  try {
    wx.setStorageSync(key, value);
    return true;
  } catch (e) {
    console.error(`[storage] 写入 ${key} 失败:`, e);
    return false;
  }
}

// ==================== 用户相关 ====================

/**
 * 获取当前登录用户
 */
function getUser() {
  return getData(STORAGE_KEYS.USER) || null;
}

/**
 * 保存用户信息
 */
function saveUser(user) {
  return setData(STORAGE_KEYS.USER, user);
}

/**
 * 获取当前用户ID（固定使用存储中的用户）
 */
function getCurrentUserId() {
  const user = getUser();
  return user ? user.openId : 'demo_user_001';
}

// ==================== 教材相关 ====================

/**
 * 获取所有教材
 */
function getBooks() {
  return getData(STORAGE_KEYS.BOOKS) || [];
}

/**
 * 保存教材列表
 */
function saveBooks(books) {
  return setData(STORAGE_KEYS.BOOKS, books);
}

/**
 * 添加一本教材
 */
function addBook(book) {
  const books = getBooks();
  book.id = generateId('book');
  book.status = 'available';
  book.createTime = book.createTime || Date.now();
  books.unshift(book);
  saveBooks(books);
  return book;
}

/**
 * 根据ID获取教材
 */
function getBookById(bookId) {
  const books = getBooks();
  return books.find(b => b.id === bookId) || null;
}

/**
 * 更新教材状态
 */
function updateBookStatus(bookId, status) {
  const books = getBooks();
  const index = books.findIndex(b => b.id === bookId);
  if (index !== -1) {
    books[index].status = status;
    saveBooks(books);
    return true;
  }
  return false;
}

/**
 * 根据用户ID获取教材列表
 */
function getBooksByUser(userId) {
  const books = getBooks();
  return books.filter(b => b.userId === userId);
}

// ==================== 交易相关 ====================

/**
 * 获取所有交易
 */
function getTransactions() {
  return getData(STORAGE_KEYS.TRANSACTIONS) || [];
}

/**
 * 保存交易列表
 */
function saveTransactions(transactions) {
  return setData(STORAGE_KEYS.TRANSACTIONS, transactions);
}

/**
 * 创建交易
 */
function createTransaction(bookId, buyerId, sellerId, offerPrice) {
  const transactions = getTransactions();
  const tx = {
    id: generateId('tx'),
    bookId,
    buyerId,
    sellerId,
    offerPrice,
    status: 'pending',
    messages: [],
    createTime: Date.now()
  };
  transactions.unshift(tx);
  saveTransactions(transactions);
  return tx;
}

/**
 * 获取交易详情
 */
function getTransactionById(txId) {
  const transactions = getTransactions();
  return transactions.find(t => t.id === txId) || null;
}

/**
 * 更新交易状态
 */
function updateTransactionStatus(txId, status) {
  const transactions = getTransactions();
  const index = transactions.findIndex(t => t.id === txId);
  if (index !== -1) {
    transactions[index].status = status;
    saveTransactions(transactions);
    return true;
  }
  return false;
}

/**
 * 添加交易消息
 */
function addTransactionMessage(txId, senderId, content) {
  const transactions = getTransactions();
  const index = transactions.findIndex(t => t.id === txId);
  if (index !== -1) {
    if (!transactions[index].messages) {
      transactions[index].messages = [];
    }
    transactions[index].messages.push({
      senderId,
      content,
      time: Date.now()
    });
    saveTransactions(transactions);
    return true;
  }
  return false;
}

/**
 * 获取用户相关交易（作为买家或卖家）
 */
function getTransactionsByUser(userId) {
  const transactions = getTransactions();
  return transactions.filter(t => t.sellerId === userId || t.buyerId === userId);
}

// ==================== 社区帖子相关 ====================

/**
 * 获取所有帖子
 */
function getPosts() {
  return getData(STORAGE_KEYS.POSTS) || [];
}

/**
 * 保存帖子列表
 */
function savePosts(posts) {
  return setData(STORAGE_KEYS.POSTS, posts);
}

/**
 * 添加帖子
 */
function addPost(post) {
  const posts = getPosts();
  post.id = generateId('post');
  post.likes = 0;
  post.comments = [];
  post.createTime = Date.now();
  posts.unshift(post);
  savePosts(posts);
  return post;
}

/**
 * 点赞帖子
 */
function toggleLikePost(postId) {
  const posts = getPosts();
  const index = posts.findIndex(p => p.id === postId);
  if (index !== -1) {
    posts[index].likes = (posts[index].likes || 0) + 1;
    savePosts(posts);
    return posts[index].likes;
  }
  return 0;
}

/**
 * 添加评论
 */
function addComment(postId, userId, content) {
  const posts = getPosts();
  const index = posts.findIndex(p => p.id === postId);
  if (index !== -1) {
    if (!posts[index].comments) {
      posts[index].comments = [];
    }
    posts[index].comments.push({
      userId,
      content,
      time: Date.now()
    });
    savePosts(posts);
    return true;
  }
  return false;
}

// ==================== 举报反馈相关 ====================

/**
 * 添加举报
 */
function addReport(report) {
  const reports = getData(STORAGE_KEYS.REPORTS) || [];
  report.id = generateId('rpt');
  report.createTime = Date.now();
  reports.push(report);
  return setData(STORAGE_KEYS.REPORTS, reports);
}

/**
 * 添加反馈
 */
function addFeedback(feedback) {
  const feedbacks = getData(STORAGE_KEYS.FEEDBACKS) || [];
  feedback.id = generateId('fb');
  feedback.createTime = Date.now();
  feedbacks.push(feedback);
  return setData(STORAGE_KEYS.FEEDBACKS, feedbacks);
}

// ==================== 积分相关 ====================

/**
 * 增加用户积分
 * @param {number} amount 积分数
 * @returns {number} 增加后的积分
 */
function addCredits(amount) {
  const user = getUser();
  if (!user) return 0;
  if (typeof user.credits !== 'number') {
    user.credits = 0;
  }
  user.credits += amount;
  saveUser(user);
  return user.credits;
}

/**
 * 扣除用户积分
 * @param {number} amount 扣除积分数
 * @returns {boolean} 是否扣除成功
 */
function deductCredits(amount) {
  const user = getUser();
  if (!user || (user.credits || 0) < amount) {
    return false;
  }
  user.credits -= amount;
  saveUser(user);
  return true;
}

/**
 * 获取用户积分
 */
function getCredits() {
  const user = getUser();
  return user ? (user.credits || 0) : 0;
}

// ==================== 重置所有数据 ====================

/**
 * 清除所有本地数据
 */
function clearAllData() {
  Object.values(STORAGE_KEYS).forEach(key => {
    try {
      wx.removeStorageSync(key);
    } catch (e) {
      // ignore
    }
  });
}

module.exports = {
  STORAGE_KEYS,
  generateId,
  getData,
  setData,
  // 用户
  getUser,
  saveUser,
  getCurrentUserId,
  // 教材
  getBooks,
  saveBooks,
  addBook,
  getBookById,
  updateBookStatus,
  getBooksByUser,
  // 交易
  getTransactions,
  saveTransactions,
  createTransaction,
  getTransactionById,
  updateTransactionStatus,
  addTransactionMessage,
  getTransactionsByUser,
  // 社区
  getPosts,
  savePosts,
  addPost,
  toggleLikePost,
  addComment,
  // 举报反馈
  addReport,
  addFeedback,
  // 积分
  addCredits,
  deductCredits,
  getCredits,
  // 重置
  clearAllData
};
