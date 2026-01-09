const axios = require("axios");

let cache = null;
let lastFetchTime = 0;

const FETCH_INTERVAL = 2 * 1000; // 10

const getStatusApi = async (tokenList) => {
  try {
    const [resWith, resDep] = await Promise.all([
      axios.get(
        "https://www.asterdex.com/bapi/futures/v1/public/future/aster/withdraw/assets?chainIds=56&networks=EVM&accountType=spot"
      ),
      axios.get(
        "https://www.asterdex.com/bapi/futures/v1/public/future/aster/deposit/assets?chainIds=56&networks=EVM&accountType=spot"
      ),
    ]);
    const withData = resWith.data.data;
    const depData = resDep.data.data;
    let data = {};
    tokenList.forEach((v) => {
      data[v.symbol] = {
        withdraw: !!withData?.find((val) => val.displayName == v.name),
        deposit: !!depData?.find((val) => val.displayName == v.name),
      };
    });
    return data;
  } catch (error) {
    console.log(
      new Date().toLocaleString(),
      "获取代币冲提状态!",
      error.message
    );
    return {};
  }
};

const getStatus = async (tokenList) => {
  const now = Date.now();
  if (!cache || now - lastFetchTime > FETCH_INTERVAL) {
    const res = await getStatusApi(tokenList);
    if (Object.keys(res).length > 0) {
      cache = res;
      lastFetchTime = now;
    }
  }

  return cache;
};

module.exports = getStatus;
