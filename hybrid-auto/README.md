# YouTube 简体字幕 · 自动续译 v2.0.1 测试版

[复制 Shadowrocket 模块地址](https://yt-autotrans-shadowrocket.c59yzsdbwv.workers.dev/hybrid/v2.0.1-test/yt-caption-auto-hans-v2.0.1-test.sgmodule) · [下载源码与测试](https://yt-autotrans-shadowrocket.c59yzsdbwv.workers.dev/hybrid/v2.0.1-test/yt-caption-auto-2.0.1-test.zip) · [回退 v2.0.0](https://yt-autotrans-shadowrocket.c59yzsdbwv.workers.dev/hybrid/v2.0.0-test/yt-caption-hybrid-hans-v2.0.0-test.sgmodule)

目标是在 YouTube 只选择一次 **自动翻译 → 繁體中文**，让播放器跟随本机返回的新字幕地址，自动从缓存继续补译，最后显示简体单语。测试重点是 iPad 上的 YouTube 能否跟随第二次及后续跳转，接受完整字幕。

## 在 iPad 上测试

1. 在小火箭 **配置 → 模块** 里停用 v2.0.0 和其他 YouTube 字幕模块，保留旧文件。点 **＋** 粘贴上方模块地址，下载并只启用 **自动续译 v2.0.1**。沿用已信任的 HTTPS 解密、当前配置和 OpenClash 出口。
2. 安装后从后台退出 YouTube 一次，重新打开有英语 CC 的长视频。从开头选一次 **字幕 → 自动翻译 → 繁體中文**。保持播放，先不要开关 CC、换语言或退出视频。如果没有字幕，等约 40 秒再保留本轮日志。
3. 出现简体后检查开头、约 12 分钟、中段和靠近结尾的对白。确认完再单独切回原英文 CC。回退时停用测试版，重新启用 v2.0.0。
4. 首次用这个版本重测旧视频时不读取 v1 或 v2.0.0 的中文缓存。测试版也会保存译文，同一视频后续可能直接读到完整字幕。想再次验证自动续译，可以选一支还没用本版翻译过的长视频。

## 看懂测试结果

在 VPN 日志筛选 `[YT Auto 2.0.1]`。只需分享这些状态行、选择字幕的时间和实际画面表现。小火箭的其他日志可能包含完整地址、签名和账号相关资料。

| 示例字段 | 表示什么 |
|---|---|
| `result=continue round=1 next=2 ready=1340/1716` | 首轮已存好 1,340 段，脚本发出下一次本机跳转 |
| `round=2 start=1 previous=1340` | 播放器实际请求了第二轮 |
| `cached=1340 google=376` | 读回 1,340 条，本轮补了 376 条 |
| `result=translated missing=0 ready=1716/1716` | 脚本已完成整轨，仍需核对播放器实播 |
| `result=partial` | 原段和分句覆盖均至少 99% 且最多缺 3 条。缺句处留空 |
| `result=preparing` | 未达上述门槛或无法核对原轨，返回准备提示 |
| `stop` | 停止原因，如限流 paused、进度停滞 no_progress、达到轮数上限 round_limit |
| `replay=forward` | 旧请求重试时，返回本轮已经生成的下一跳，不重复开工 |

只有 continue 而没有下一轮 start，说明日志尚未证实播放器跟随跳转。首轮就完成时不会发出额外跳转。手动重新开启 CC 后发生的新请求会再次从 round=1 开始，不计为自动续译。

## 处理方式

- 仅匹配 www.youtube.com 的 srv3 翻译字幕和本机临时标记。普通英文 CC 直通，其他语言沿用既有处理。调用 Shadowrocket 原生 http-request、$httpClient、$persistentStore 和 $done。模块不增加代理规则，DIRECT 由设备当前网络出站，路由器仍按自身策略转发。
- 首轮并行尝试官方译文与英文等原轨。按原始时窗核对，优先使用可对齐的官方译文。缺句从本机缓存和免密钥 Google 接口补齐，交回前使用 OpenCC 繁转简。发给 Google 的是待译文本和语言信息，不携带 YouTube 签名和账户标头。
- 中文路径每轮有进展、缓存回读完整且仍有缺句时，脚本向播放器返回带新标记的 302。播放器继续请求后，脚本再取同一原轨、核对内容与时间轴，只送译缺句。相同事务的历史标记只会转到最新一轮或复用最终结果。重复请求不会增加轮数。脚本不常驻后台，也无法强制播放器跟随重定向。
- 最多四轮（含首轮），总时间预算约 40 秒。每轮长轨补译约 7 秒，最多 24 次 POST 和 8 次 GET，合计最多 48 次 POST 和 16 次 GET，并发最多 4。YouTube 官方翻译与 Google 补译的冷却分别处理。遇到 Google 限流、进度停滞、缓存异常、原轨变化或达到预算会停止。若未完成，先保存测试日志，等限流结束后可以手动关开 CC 继续。
- 测试版有四个独立的本机译文缓存槽，译文最近保存后七天内可复用。短时间内会缓存响应供播放器重试。旧版译文不清除，服务限流等待状态在两版间共用。

## 验证范围与重新构建

v2.0.0 的 iPad 日志证实手动关开 CC 能发起新请求并读回缓存。v2.0.1 使用合成字幕、模拟播放器和网络完成离线验证。在 macOS JavaScriptCore 中，首轮得到 1,340 条，跟随新标记后只补剩余 376 条，逐条核对了 1,716 条简体字幕及起止时间。真实 iPad 是否在不切换 CC 时自动续译仍待验证。

在解压后的源码根目录执行。最后两条需要 macOS 和 Swift。

```sh
node scripts/build-simplified.cjs hybrid-auto/timedtext.js hybrid-auto/timedtext-hans.js
node --check hybrid-auto/timedtext-hans.js
node --test hybrid-auto/test/hybrid.test.cjs
swift hybrid-auto/test/JSCTrial.swift hybrid-auto/timedtext-hans.js
swift hybrid-auto/test/JSCAuto.swift hybrid-auto/timedtext-hans.js
```

参考 [yt-autotrans](https://github.com/CyberDoctor2023/yt-autotrans/tree/8c1720ff5eadbf2415d7b9bd2ceed3756cb8bf18)。[OpenCC 1.1.9](https://github.com/BYVoid/OpenCC/tree/ver.1.1.9/data/dictionary) 的繁转简词表编入脚本，原表及 Apache 2.0 许可证随源码提供。
