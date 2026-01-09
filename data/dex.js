const axios = require("axios");
const Web3 = require("web3");
const abi = require("../config/abi");
const { getPriceBySqrtX96 } = require("../utils/index");
const {
  RPC,
  CA_V2,
  CA_V3,
  CA_V4,
  BASE_TOKENS,
  BASE_TOKENS_PRICE,
} = require("../config/index");

const web3 = new Web3(RPC);

const contract_v2 = new web3.eth.Contract(abi, CA_V2);
const contract_v3 = new web3.eth.Contract(abi, CA_V3);
const contract_v4 = new web3.eth.Contract(abi, CA_V4);

// ===== 把 v2 的逻辑单独提取 =====
const handleV2 = async (tokenList) => {
  const tokenData = tokenList
    .map((v) => [v.tokenAddr, BASE_TOKENS[v.LPType].ca])
    .flat();
  const poolData = tokenList.map((v) => [v.poolAddr, v.poolAddr]).flat();

  const res = await contract_v2.methods
    .mulGetBalance(tokenData, poolData)
    .call();

  return tokenList.map((v, i) => ({
    ...v,
    basePrice:
      (res[i * 2 + 1] / res[i * 2]) *
      10 ** (BASE_TOKENS[v.LPType].dec - +v.tokenPre),
  }));
};

// ===== 把 v3 的逻辑单独提取 =====
const handleV3 = async (tokenList) => {
  const caList = tokenList.map((v) => v.poolAddr);

  const res = await contract_v3.methods
    .mullcallSlot0(
      caList.concat([
        BASE_TOKENS.WETH_PRICE_POOl.ca,
        BASE_TOKENS.USDC_PRICE_POOl.ca,
      ])
    )
    .call();

  const ethPrice = getPriceBySqrtX96({
    sqrtPriceX96: res.slice(-2)[0],
    tokenCa: BASE_TOKENS["ETH"].ca,
    tokenDec: BASE_TOKENS["ETH"].dec,
    baseCa: BASE_TOKENS["USDT"].ca,
    baseDec: BASE_TOKENS["USDT"].dec,
  });

  const usdcPrice = getPriceBySqrtX96({
    sqrtPriceX96: res.slice(-2)[1],
    tokenCa: BASE_TOKENS["USDC"].ca,
    tokenDec: BASE_TOKENS["USDC"].dec,
    baseCa: BASE_TOKENS["USDT"].ca,
    baseDec: BASE_TOKENS["USDT"].dec,
  });

  return tokenList.map((v, i) => ({
    ...v,
    ethPrice,
    usdcPrice,
    basePrice: getPriceBySqrtX96({
      sqrtPriceX96: res[i],
      tokenCa: v.tokenAddr,
      tokenDec: v.tokenPre,
      baseCa: BASE_TOKENS[v.LPType].ca,
      baseDec: BASE_TOKENS[v.LPType].dec,
    }),
  }));
};

// ===== 把 v4 的逻辑单独提取 =====
const handleV4 = async (tokenList) => {
  const caList = tokenList.map((v) => v.poolAddr);

  const res = await contract_v4.methods.batchGetSqrtPriceX96(caList).call();

  return tokenList.map((v, i) => ({
    ...v,
    basePrice: getPriceBySqrtX96({
      sqrtPriceX96: res[i],
      tokenCa: v.tokenAddr,
      tokenDec: v.tokenPre,
      baseCa: BASE_TOKENS[v.LPType].ca,
      baseDec: BASE_TOKENS[v.LPType].dec,
    }),
  }));
};

const getDexPrice = async (tokenList, type) => {
  if (!tokenList || tokenList.length === 0) return [];

  try {
    // 用对象映射代替 switch，如果V5或者其他的可以加
    const handlers = {
      v2: handleV2,
      v3: handleV3,
      v4: handleV4,
    };

    const handler = handlers[type];
    if (!handler) {
      console.log(new Date().toLocaleString(), `未知的 DEX 版本: ${type}`);
      return [];
    }

    return await handler(tokenList);
  } catch (error) {
    console.log(
      new Date().toLocaleString(),
      `获取${type}价格失败:`,
      error.message
    );
    return [];
  }
};

const main = async (tokenList) => {
  const v2_list = tokenList.filter((v) => v.version === "v2");
  const v3_list = tokenList.filter((v) => v.version === "v3");
  const v4_list = tokenList.filter((v) => v.version === "v4");
  const [v2Prices, v3Prices, v4Prices] = await Promise.all([
    getDexPrice(v2_list, "v2"),
    getDexPrice(v3_list, "v3"),
    getDexPrice(v4_list, "v4"),
  ]);

  if (!v2Prices || !v3Prices || !v4Prices) return [];

  // 这里是统计eth 和 usdc的价格。
  const ETH_USDT_PRICE = {
    ...BASE_TOKENS_PRICE,
    ETH: v3Prices[0]?.ethPrice,
    USDC: v3Prices[0]?.usdcPrice,
  };

  // 合并token，然后把池子价格（eth和usdc）换成u的价格，
  const newTokenList = [...v2Prices, ...v3Prices, ...v4Prices].map((v) => ({
    ...v,
    dexPrice: v.basePrice * ETH_USDT_PRICE[v.LPType],
  }));
  return newTokenList;
};

module.exports = main;
