# YouTube 简体字幕 · 官方优先 v2.0.0 测试版

用于 iPad 上的 Shadowrocket。选择 YouTube 的 **字幕 → 自动翻译 → 繁體中文** 后，播放器显示简体单语。英文 CC 可照常单独选择。

[复制测试版模块地址](https://yt-autotrans-shadowrocket.c59yzsdbwv.workers.dev/hybrid/v2.0.0-test/yt-caption-hybrid-hans-v2.0.0-test.sgmodule) · [完整源码及离线测试](https://yt-autotrans-shadowrocket.c59yzsdbwv.workers.dev/hybrid/v2.0.0-test/yt-caption-hybrid-2.0.0-test.zip) · [回退到 v1.0.4](https://yt-autotrans-shadowrocket.c59yzsdbwv.workers.dev/surge-flow/v1.0.4/yt-caption-surge-flow-hans-v1.0.4.sgmodule)

## 用现有 iPad 测试

1. 在 Shadowrocket 的 **配置 → 模块** 停用旧 YouTube 字幕模块，保留原文件。点 **＋**，粘贴测试版模块地址，下载并启用。检查名称中有 **官方优先 v2.0.0**。两版只能启用一个。
2. 保持原先已信任的 HTTPS 解密证书、当前配置和 OpenClash 出口。模块仅追加 www.youtube.com 解密和字幕请求脚本，脚本使用 DIRECT，网络仍按当前 Wi-Fi 和路由器策略出站。无需新节点、API 密钥或后台电脑。
3. 从后台彻底退出 YouTube，重新打开有英文 CC 的视频。先选 **自动翻译 → 繁體中文**。在有对白处看开头、中段、靠近结尾的简体，再单独切回 **英语（自动生成）** 检查英文。建议也测一支以前没看过的长视频，便于观察首次加载。
4. 如果显示准备中，先保留这一轮日志。如服务正在限流，请等提示的时间，再退出并重新打开同一视频尝试续译。单独拖动进度条未必触发新字幕请求。
5. 要回退时停用 v2.0.0，再启用保留的 v1.0.4 并重新打开 YouTube。

## 发回诊断信息

记下第一次选择字幕的大致时间、视频时长、实际看到的文字和缺字幕的位置。从小火箭 VPN 日志搜索 `[YT Hybrid 2.0.0]`，复制这次操作附近带此前缀的几行即可。无需发送原始请求地址、签名、Cookie、账户资料或其他网络记录。

| 日志字段 | 含义 |
| --- | --- |
| source / official | 原字幕和 YouTube 官方翻译的状态。official=0 时看 probe，例如 paused 表示等待限流解除。504 也可能是本机等待超时 |
| source_ms / official_ms / work_ms | 两个请求的用时和后续处理时间，单位为毫秒。两个请求并行 |
| official_cues / aligned | 解析到的官方段数和通过时间、正文检查后实际采用的段数 |
| cached / google | 本轮复用缓存、通过 Google 补齐的字幕条数。ASR 长句可能拆成几条 |
| post / get | Google 请求次数 |
| ready | 已齐全的原字幕段数与原字幕总段数。数值代表脚本处理结果，播放器实播要另行确认 |
| result | translated 表示齐全。partial 表示交回已译部分。preparing 表示只给出准备提示。source_unavailable 表示没拿到可核对的原轨 |
| yt_pause_s / pause_s | 官方翻译和 Google 各自剩余等待秒数 |
| replay / failures | 播放器重试的处理方式，以及本轮出现过的失败类型。即使后续恢复也可有 failures |

## 处理范围与限制

- 使用原生 http-request、$httpClient、$persistentStore 和 $done。处理 www.youtube.com/api/timedtext 的 srv3。首次本机 302 保留本次字幕选择，随后取原字幕和官方译文。只在 zh-Hant 系列与 zh-TW 的自动翻译入口启用混合处理，原本是中文的字幕可直接在设备上转简体。其他目标沿用旧语言路径。
- 官方请求恢复原位置的 tlang 参数。时间点唯一且起始时间、时长一致的字幕可按段复用。分段不一致、纯英文回显、格式异常或没有可核对的译文时，用已译缓存和免密钥 Google 翻译补缺。原轨无效时不把无法核对的片段标成全轨。
- 设备上用 OpenCC 繁转简，保留原轨时间关系及 ASR 防重叠处理。已翻译的姓名、品牌等可能保留外文。全是外文的句子会保守地留待补译。目标语言未译的内容不会用整行英语填充。
- 原轨最多等约 3 秒，官方译文最多约 2 秒，原轨先到时可更早结束等待。长轨补译约 7 秒，上限 24 次 POST、8 次 GET、并发 4。根据已成功的批次耗时为拆分恢复预留时间。Google 和官方限流独立处理。服务速度、限流和播放器等待时间都可能影响一次补齐率。
- 只有原段和分句覆盖均达到 99%，并且未译分句不超过 3 条，才交回有缺口的简体字幕，缺句处留空。否则显示准备进度，长轨等待新的字幕请求。相同标记短时间重试可复用结果，不会在播放中主动刷新。
- 旧版译文缓存只读。新版在本机另存最多四个有容量限制的译文缓存槽，最近保存后七天内可用。短期重试可保存响应正文。Google 限流等待状态由两版共用。发送给 Google 的内容包括待补译原文及语言信息，不含视频签名、账户标头或 Cookie。下载站仅托管静态文件。小火箭本身的网络日志可能含完整请求和隐私信息，请只分享模块的状态行。

## 源码与验证

在解压后的根目录运行以下命令。最后一条为可选的 macOS JavaScriptCore 离线测试。

```sh
node scripts/build-simplified.cjs hybrid/timedtext.js hybrid/timedtext-hans.js
node --check hybrid/timedtext-hans.js
node --test hybrid/test/hybrid.test.cjs
swift hybrid/test/JSCTrial.swift hybrid/timedtext-hans.js
```

Node 与 macOS JavaScriptCore 使用合成字幕和模拟网络。86 分 29 秒、1,716 段的模拟检查了完整译轨、缺一段和官方 429 后补译等情况。Mac 单次真实 Google POST 使用四句示例文本并成功解析。尚未在 iPad 上验证此版本，以上结果不保证真实视频首次加载全部字幕。

参考 [yt-autotrans](https://github.com/CyberDoctor2023/yt-autotrans/tree/8c1720ff5eadbf2415d7b9bd2ceed3756cb8bf18)。[OpenCC 1.1.9](https://github.com/BYVoid/OpenCC/tree/ver.1.1.9/data/dictionary) 的 TSCharacters 和 TSPhrases 字词表随脚本编译，原表和 Apache 2.0 许可证在 vendor/opencc。
