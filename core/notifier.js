const { pushDing0, call } = require("../utils");
let N_CALL = 0;
const push = async (data) => {
  const {
    symbol,
    ca,
    name,
    path,
    priceDiffRate: rate,
    totalCost,
    dex: version,
    qty,
    net,
    avgPrice,
    dexPrice,
  } = data;
  const urls = [
    `https://old.ave.ai/token/${ca}-bsc`,
    `https://web3.okx.com/zh-hans/token/bsc/${ca}`,
    `https://www.asterdex.com/zh-CN/spot/${symbol}`,
  ];
  const url = `http://localhost:3000/html?urls=${urls.toString()}`;

  const msg = `${name}:${(+net).toFixed(1)}-${(+rate).toFixed(
    3
  )}%\n方向:${path}\n金额:${totalCost}\nDEX:${dexPrice}\nCEX:${avgPrice}\n${url}\n【aster】`;

  pushDing0(msg + new Date().toLocaleString());
  if (net > 300 && rate > 2.5) {
    N_CALL++;
    if (N_CALL > 200) {
      call();
      N_CALL = 0;
    }
  } else {
    N_CALL = 0;
  }
};

module.exports = { push };
