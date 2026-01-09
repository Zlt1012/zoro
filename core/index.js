const cex = require("../data/cex");
const dex = require("../data/dex");
const gas = require("../data/gas");
const { getTokenList } = require("../data/tokenList");
const getTokenStatus = require("../data/cexTokenStatus");
const arbitrage = require("./arbitrage");

const start = async () => {
  while (true) {
    try {
      const tokenList = await getTokenList();
      if (!tokenList) {
        console.log("tokenList 获取失败，使用旧数据或等待下一次刷新");
      }

      const [cexList, dexList, tokenStatusList] = await Promise.all([
        cex(tokenList),
        dex(tokenList),
        getTokenStatus(tokenList),
      ]);
      // console.log(dexList.filter(v=>v.name==='BREV')[0])
      // console.log(cexList['RTXUSD1'])
      arbitrage.check({ cexList, dexList, tokenStatusList });
    } catch (e) {
      console.log(new Date().toLocaleString(), "循环出错。", e);
    }
  }
};

module.exports = { start };
