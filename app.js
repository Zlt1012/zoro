const { start } = require("./core/index");

async function main() {
  console.log(new Date().toLocaleString(),"启动成功！");
  start();
}

main();
