// 新建 utils/redis.js
const Redis = require("ioredis");
const { redisConfig } = require("../config");

let redisClient = null;

const getRedisClient = () => {
  if (!redisClient) {
    redisClient = new Redis(redisConfig);
    redisClient.on('error', (err) => {
      console.error('Redis 连接错误:', err);
    });
  }
  return redisClient;
};

module.exports = { getRedisClient };
