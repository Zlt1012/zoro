const axios = require("axios");

const getPriceBySqrtX96 = ({
  sqrtPriceX96,
  baseCa,
  tokenCa,
  baseDec,
  tokenDec,
}) => {
  const base = baseCa.toLowerCase();
  const token = tokenCa.toLowerCase();

  const baseIsToken0 = base < token;

  const price01 =
    (Number(sqrtPriceX96) / 2 ** 96) ** 2 *
    10 ** (baseIsToken0 ? baseDec - tokenDec : tokenDec - baseDec);

  return baseIsToken0 ? 1 / price01 : price01;
};

const call = async () => {
  const res = await axios
    .get("https://miaotixing.com/trigger?id=t58aHKK")
    .catch((err) => err.message);
    // console.log(res.data)
  return res.data;
};

const pushDing0 = async (data) => {
  const res = await axios.post(
    "https://oapi.dingtalk.com/robot/send?access_token=1ceec87f335ba61d482ea3b582a228119013730c4dee55cbad85133f93477ae5",
    {
      msgtype: "text",
      text: {
        content: data,
      },
      at: {
        atMobiles: "",
        isAtAll: true,
      },
    },
    {
      headers: { "Content-Type": "application/json" },
    }
  );
  if (res?.data?.errcode === 0) {
    return true;
  } else {
    return false;
  }
};

module.exports = { getPriceBySqrtX96, pushDing0, call };
