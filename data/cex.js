const axios = require("axios");
const Redis = require("ioredis");
const { getRedisClient } = require("../utils/redis");

const redis = getRedisClient();
const getRedisData = async (keys) => {
  if (!keys.length) return [];
  const values = await redis.mget(...keys);
  const result = {};
  keys.forEach((key, idx) => {
    result[key] = values[idx];
  });
  return result;
};

const main = async (tokenList) => {
  
  const symbolList = tokenList.map((v) => v.symbol);
  const redisData = await getRedisData(symbolList);
  let data = {};
  Object.keys(redisData).forEach((v) => {
    const symbolData = JSON.parse(redisData[v]);
    data[v] = {
      bids: symbolData.bids.map((val) => ({
        price: val[0],
        amount: val[1],
      })),
      asks: symbolData.asks.map((val) => ({
        price: val[0],
        amount: val[1],
      })),
    };
  });

  return data;
};

module.exports = main;
