const redisConfig = require("./redisConfig"); // 数据库编号（0-15）0:pwang 1:ast

const TABLE_NAME = "ast_monitor_price_bsc";

// 批量v2 0x38169a309493A21C2C20269aB91E23436083c38b v2 bsc mulGetBalance
// 批量v3 0x7c89a773a73ebfd34e70ab24e7d314fc3e9b3bbb v3 bsc mullcallSlot0
// 批量v4 0x881c07cee9640e41a3796a2e081f7064bdc99d53 batchGetSqrtPriceX96 pancake_cl_v4

const RPC = "https://bsc-dataseed.binance.org/";
// const RPC = "https://bsc-mainnet.nodereal.io/v1/9fd9385acd91478cb218e3a91d5a1337"; // ast的节点
const CA_V2 = "0x38169a309493A21C2C20269aB91E23436083c38b";
const CA_V3 = "0x6E5B88ae8a951C502D744AbA7cE5a45c27d040C3";
const CA_V4 = "0x881c07cee9640e41a3796a2e081f7064bdc99d53";
const BASE_TOKENS = {
  ETH: { ca: "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c", dec: 18 },
  USDC: { ca: "0x8ac76a51cc950d9822d68b83fe1ad97b32cd580d", dec: 18 },
  USDT: { ca: "0x55d398326f99059fF775485246999027B3197955", dec: 18 }, // 默认价格1 ，修改在 BASE_TOKENS_PRICE
  USD1: { ca: "0x8d0D000Ee44948FC98c9B98A4FA4921476f08B0d", dec: 18 }, // 默认价格1，修改在 BASE_TOKENS_PRICE
  WETH_PRICE_POOl: { ca: "0x172fcd41e0913e95784454622d1c3724f546f849" }, // 默认是eth/usdt的池子，如果修改需要改代码 data/dex.js 40行
  USDC_PRICE_POOl: { ca: "0x92b7807bf19b7dddf89b706143896d05228f3121" }, // 默认是usdc/usdt的池子 // 可以去自定义pool的基础代币 data/dex.js 49行
};
const BASE_TOKENS_PRICE = {
  USDT: 1,
  USD1: 1,
};

module.exports = {
  redisConfig,
  RPC,
  CA_V2,
  CA_V3,
  CA_V4,
  BASE_TOKENS,
  TABLE_NAME,
  BASE_TOKENS_PRICE,
};
