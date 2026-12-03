// 站点配置：改这里就行，不用动页面。
// 部署到 GitHub Pages 后，把下面几个地址换成你自己的。
window.SITE_CONFIG = {
  brand: "群英会",
  subtitle: "MU ONLINE · SEASON 6 EPISODE 3",

  // 客户端下载地址：建议用 GitHub Release 的资产直链（单个文件最大 2 GB）。
  // 也支持网盘链接，但网盘通常需要登录，体验差一些。
  downloadUrl: "https://github.com/yxlm42a-lgtm/qyh/releases/download/1.0.3.1/client-1.0.3.1.zip",
  // 备用下载地址（网盘 / QQ 群文件），留空则不显示。
  downloadUrlBackup: "",
  // 客户端的版本号与大小，显示在下载按钮下面，留空可隐藏。
  clientVersion: "1.0.3.1",
  clientSize: "（约 536 MB）",

  // 注册服务地址（PublicRegistration，部署在 VPS 的 8090）；留空则显示“请联系管理员开号”。
  // 管理后台 5000 仍然只监听 127.0.0.1，玩家只接触这个 8090 注册入口。
  registerUrl: "http://51.68.189.241:8090/register.html",
  // 状态接口的根地址，通常和 registerUrl 相同。
  // 只用于显示「运行中 / 维护中」，**本站不显示、也不读取在线人数**。
  apiBase: "",

  // 页脚信息
  qqGroup: "",
  website: "",
  support: ""
};
