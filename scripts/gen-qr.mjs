/**
 * 生成微信二维码（src/assets/wechat-qr.png）
 *
 * 微信号变了才需要重跑。依赖 qrcode 包（仅生成时需要，不进构建）：
 *   npm i qrcode
 *   node scripts/gen-qr.mjs src/assets/wechat-qr.png "微信号：zsy80118"
 */
import QRCode from "qrcode";
import { writeFile } from "node:fs/promises";

const out = process.argv[2];
const data = process.argv[3];

const png = await QRCode.toBuffer(data, {
  type: "png",
  width: 600,
  margin: 1,
  color: { dark: "#101215", light: "#F2EFE8" },
  errorCorrectionLevel: "M",
});

await writeFile(out, png);
console.log("written", out);
