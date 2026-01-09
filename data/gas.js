const Web3 = require("web3");
const { RPC } = require("../config/index");
const web3 = new Web3(RPC);

const getGasPrice = async () => {
  return { usd: 0 };
  //   try {
  //     const gasPrice = await web3.eth.getGasPrice();
  //     const gasPriceGwei = web3.utils.fromWei(gasPrice, "gwei");
  //     // 估算一笔交易的 gas 成本（假设 150k gas）
  //     const gasCostBNB = (gasPrice * 150000) / 1e18;
  //     // 需要获取 BNB 价格转换为 USD
  //     return { usd: gasCostBNB * 600 }; // 假设 BNB = $600
  //   } catch (error) {
  //     console.log("获取 gas 价格失败:", error.message);
  //     return { usd: 0.5 }; // 默认值
  //   }
};

module.exports = getGasPrice;
