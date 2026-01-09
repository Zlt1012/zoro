const notifier = require("./notifier");

/**
 * 主入口
 * @param {Object} params
 * @param {Object} params.cexList   { SYMBOL: { bids:[], asks:[] } }
 * @param {Array}  params.dexList   [{ symbol, dexPrice, ranges, qty, qtySell, abled, version, poolAddr }]
 * @param {Object} params.gasPrice  { usd }
 */
function check({ cexList, dexList, gasPrice, tokenStatusList }) {
  if (!cexList || !dexList || dexList.length === 0 || cexList.length === 0)
    return;

  for (const dexToken of dexList) {
    const symbol = dexToken.symbol;
    const cexDepth = cexList[symbol];
    const tokenStatus = tokenStatusList[symbol];
    if (!cexDepth) continue;
    handleOneSymbol({
      symbol,
      dexToken,
      cexDepth,
      gasPrice,
      tokenStatus,
    });
  }
}

module.exports = { check };

// ======== 核心逻辑 ========

function handleOneSymbol({
  symbol,
  dexToken,
  cexDepth,
  gasPrice,
  tokenStatus,
}) {
  const dexPrice = Number(dexToken.dexPrice);
  if (!dexPrice) return;

  const [rangeDexToCex, rangeCexToDex] = parseRanges(dexToken.ranges);

  const bids = cexDepth.bids || [];
  const asks = cexDepth.asks || [];
  if (bids.length === 0 || asks.length === 0) return;

  if (tokenStatus?.deposit) {
    // DEX -> CEX
    const bidResult = calcAvgPriceByRange(
      bids,
      dexPrice,
      "bid",
      rangeDexToCex,
      "DEX -> CEX",
      dexToken,
      gasPrice
    );

    if (bidResult && bidResult.netProfit >= Number(dexToken.qty)) {
      notifier.push({
        symbol,
        name: dexToken.name,
        ca: dexToken.tokenAddr,
        path: "DEX -> CEX",
        net: bidResult.netProfit.toFixed(6),
        priceDiffRate: bidResult.priceDiffRate,
        // qty: bidResult.totalQty.toFixed(4),
        totalCost: bidResult.totalCost.toFixed(2),
        avgPrice: bidResult.avgPrice.toFixed(8),
        dexPrice: dexPrice.toFixed(8),
        dex: dexToken.version,
      });
    }
  }

  if (tokenStatus?.withdraw) {
    // CEX -> DEX
    const askResult = calcAvgPriceByRange(
      asks,
      dexPrice,
      "ask",
      rangeCexToDex,
      "CEX -> DEX",
      dexToken,
      gasPrice
    );

    if (askResult && askResult.netProfit >= Number(dexToken.qtySell)) {
      notifier.push({
        symbol,
        name: dexToken.name,
        ca: dexToken.tokenAddr,
        path: "CEX -> DEX",
        net: askResult.netProfit.toFixed(6),
        priceDiffRate: askResult.priceDiffRate,
        // qty: askResult.totalQty.toFixed(4),
        totalCost: askResult.totalCost.toFixed(2),
        avgPrice: askResult.avgPrice.toFixed(8),
        dexPrice: dexPrice.toFixed(8),
        dex: dexToken.version,
      });
    }
  }
}

/**
 * 根据价格阈值筛选订单，计算加权平均价、总量及净利润
 * @param {Array} orders CEX深度买单或卖单列表
 * @param {Number} dexPrice DEX当前价格
 * @param {String} side 'bid' 或 'ask'
 * @param {Number} range 价格阈值百分比（如0.03表示3%）
 * @param {String} path 'DEX -> CEX' 或 'CEX -> DEX'
 * @param {Object} dexToken 交易对配置（用来取 qty / qtySell）
 * @param {Object} gasPrice gas费，{ usd }
 * @returns {Object|null} { avgPrice, totalQty, netProfit } 或 null（无符合订单）
 */
function calcAvgPriceByRange(
  orders,
  dexPrice,
  side,
  range,
  path,
  dexToken,
  gasPrice
) {
  let totalQty = 0;
  let totalCost = 0;

  const thresholdPrice =
    side === "bid" ? dexPrice * (1 + range) : dexPrice * (1 - range);

  for (const o of orders) {
    const price = Number(o.price);
    const amount = Number(o.amount);

    if (side === "bid" && price < thresholdPrice) break;
    if (side === "ask" && price > thresholdPrice) break;

    totalQty += amount;
    totalCost += price * amount;
  }

  if (totalQty === 0) return null;

  const avgPrice = totalCost / totalQty;

  // ===== 价格差 =====
  const priceDiff = Math.abs(avgPrice - dexPrice);
  const priceDiffRate = (priceDiff / dexPrice) * 100;

  // ===== 净利润 =====
  let cost, revenue;
  if (path === "DEX -> CEX") {
    cost = dexPrice * totalQty;
    revenue = avgPrice * totalQty;
  } else {
    cost = avgPrice * totalQty;
    revenue = dexPrice * totalQty;
  }

  const gasCost = gasPrice?.usd || 0;
  const netProfit = revenue - cost - gasCost;

  return {
    avgPrice,
    totalQty,
    netProfit,
    totalCost,
    priceDiffRate,
  };
}

/**
 * 解析ranges字符串为数组[rangeDexToCex, rangeCexToDex]
 */
function parseRanges(ranges) {
  if (!ranges) return [0, 0];
  return ranges.split(",").map((v) => Number(v) || 0);
}
