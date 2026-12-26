# 水墨风Endfield

面向 Komari 的服务器监控主题。可以在水墨世界地图上按大洲、国家或地区筛选节点，查看最近一小时的延迟与丢包趋势，并按折算后的人民币月费排序。

[下载 4.1.0 安装包](https://github.com/BloodYi/Komari-Theme-InkEndfield/releases/download/v4.1.0/InkEndfield.zip) · [全部版本](https://github.com/BloodYi/Komari-Theme-InkEndfield/releases)

![水墨首页与地区地图](theme/preview.png)

## 安装

1. 下载 Release 中的 `InkEndfield.zip`，保留压缩格式。GitHub 自动生成的 Source code 压缩包包含开发文件，无法直接安装。
2. 在 Komari 后台的主题管理中上传安装包，选择「水墨风Endfield」并启用。
3. 在首页切换浅色、护眼或水墨模式。水墨模式提供 9 位干员的动态演出和立绘。

主题标识为 `InkEndfield`。升级前请备份已有自定义文件，同标识安装可能覆盖本地修改。

## 读图与费用

- 延迟低于 150 ms 显示绿色，150 至不足 200 ms 显示黄色，200 ms 起显示红色。丢包单独着色，阈值为 1% 和 10%。
- 节点价格取自当前 Komari 实例。月费按计费周期折算，免费节点排在最后。
- 额外订阅默认为空。需要时可在 `src/bills.js` 的 `AI_PLANS` 数组中添加条目，例如 `{ name: "示例订阅", price: 10, currency: "USD", cycle: 30 }`。重新构建后，这些条目对页面访客可见，请勿填写敏感信息。

## 网络与隐私

访客浏览器从当前 Komari 实例获取节点和监控数据。月付组件默认向 [Frankfurter](https://api.frankfurter.dev/v2/rates?base=USD) 查询美元基准汇率，在浏览器本地换算并缓存。请求不附带节点列表、价格或订阅条目，汇率服务可见访问者 IP 等常规网络信息。主题偏好保存在浏览器本地。

## 构建

仓库包含可直接打包的 `theme/`、定制模块 `src/` 和构建所用的前端基底文件 `work/orig/`。使用 Python 3 和 Node.js 在仓库根目录运行以下命令。

```sh
python3 tools/assemble.py
python3 tools/patch_bundle.py
python3 tools/package.py
```

生成的 `InkEndfield.zip` 根目录包含 `komari-theme.json`、预览图、版权声明和 `dist/`。

## 署名

上游代码的 MIT 许可与 Shanyang242 的版权声明见 [CREDITS.txt](theme/CREDITS.txt)。角色、立绘、视频及商标归各自权利人所有。本项目为非官方主题。
