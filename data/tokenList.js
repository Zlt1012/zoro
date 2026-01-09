const axios = require("axios");
const { TABLE_NAME } = require("../config/index");

let cache = null;
let lastFetchTime = 0;

const FETCH_INTERVAL = 10 * 60 * 1000; // 10 分钟

/**
 * ===== 内部方法：真实请求 DB API =====
 */
async function fetchFromApi() {
  try {
    const res = await axios.get(
      `http://43.225.157.43:9797/getTokenInfo?table=${TABLE_NAME}`
    );
    return Array.isArray(res.data) ? res.data : [];
  } catch (err) {
    console.log(
      new Date().toLocaleString(),
      "[tokenList] fetch error:",
      err.message
    );
    return [];
  }
}

/**
 * ===== 原始接口：不做任何业务过滤 =====
 * 职责：缓存 + 返回数据库真实数据
 */
async function getTokenListRaw() {
  const now = Date.now();

  if (!cache || now - lastFetchTime > FETCH_INTERVAL) {
    const freshData = await fetchFromApi();
    if (freshData.length > 0) {
      cache = freshData;
      lastFetchTime = now;
    }
  }

  return cache || [];
}

/**
 * ===== 派生接口：专供套利系统使用 =====
 * 职责：减少 dex / rpc / price 请求数量
 */
async function getTokenList() {
  const list = await getTokenListRaw();
  return list.filter((t) => t.abled == "1");
}

module.exports = {
  getTokenListRaw,
  getTokenList,
};
