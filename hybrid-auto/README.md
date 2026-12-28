# YouTube 简体字幕 · v2.1.3

[复制 Shadowrocket 模块地址](https://raw.githubusercontent.com/Stewie-code/YouTube-Chinese-Subtitles/main/youtube-chinese-subtitles.sgmodule)。地址固定，以后在小火箭里更新模块即可。

在 YouTube 选一次 **自动翻译 → 繁體中文**，显示简体单语字幕。这一版的重点是不再卡在「简体字幕准备中」。

[回退 v2.1.1](https://raw.githubusercontent.com/Stewie-code/YouTube-Chinese-Subtitles/main/hybrid-auto/yt-caption-auto-hans-v2.1.1-test.sgmodule) · [回退 v2.0.1](https://yt-autotrans-shadowrocket.c59yzsdbwv.workers.dev/hybrid/v2.0.1-test/yt-caption-auto-hans-v2.0.1-test.sgmodule) · [回退 v2.0.0](https://yt-autotrans-shadowrocket.c59yzsdbwv.workers.dev/hybrid/v2.0.0-test/yt-caption-hybrid-hans-v2.0.0-test.sgmodule)

## 相比 v2.0.1 的变化

- **自动识别字幕语言。** YouTube 有时会把含其他语言的字幕标成英文。旧版照标签告诉翻译服务，对方就把这些句子原样退回，于是一直停在 246/509。
- **赶在播放器放弃之前回复。** iPad 日志显示播放器约 9 秒后放弃字幕请求。每轮最长约 7.8 秒，播放器重试时等待并取得同一份结果。
- **原样返回的批次会拆小重试**，只译了半句的结果不采用。
- **加入微软翻译。** 两边同时开始，Google 从片头译起，微软从片尾译起。
- **有多少显示多少。** 没译出的句子显示原文。覆盖率低于 99% 时，第一句字幕上方注明进度。
- **短专有名词可以保持原样。** 「GPT-5」这类译文与原文相同的短名称算已完成。
- 原字幕请求遇到临时错误时重试一次。自动续译的总时间上限从 40 秒缩短到 14 秒。

## 使用

1. 在小火箭 **配置 → 模块** 里停用旧的 YouTube 字幕模块，再用 **＋** 添加本版地址。一次只启用一个版本。
2. 从后台退出 YouTube 一次，重新打开有 CC 的视频，选 **字幕 → 自动翻译 → 繁體中文**。
3. 本版使用新的译文缓存，旧视频首次打开会重新翻译。

## 日志

在 VPN 日志筛选 `[YT Auto 2.1.3]`。只需分享这些状态行，其他日志可能包含完整地址、签名和账号资料。

| 字段 | 表示什么 |
|---|---|
| `result=translated` | 整轨完成 |
| `result=partial` | 已显示译文，缺句处为原文 |
| `result=continue` | 本轮已保存，请播放器自动进入下一轮 |
| `result=preparing` | 续译途中取不到原字幕，只返回进度提示 |
| `google=` / `microsoft=` | 本轮各服务译出的字幕条数 |
| `google_ms=` / `microsoft_ms=` | 各服务单次请求的最短与最长耗时 |
| `failures=` | `unchanged` 原样返回，`sorry` / `blocked` 限流 |
| `ms_failures=` | 微软失败的原因，`http_` 后面是状态码，`paused` 表示仍在冷却，`unchanged` 表示译文未采用 |
| `ms_pause_s=` | 微软还要暂停多少秒，0 表示正常 |
| `official=429` | YouTube 自己的中文翻译被限流，模块改用上面两个服务 |

## 限制

- Google 与微软用的都是网页端的免密钥接口，没有服务承诺，可能限流或变更。两边同时不可用时，画面会显示原文。
- 发给它们的是待译文本和语言信息，不携带 YouTube 签名、账号标头或 Cookie。
- YouTube 一次载入整条字幕，所以首次观看仍要等翻译返回。

## 验证范围

47 项离线测试通过。另用英德混合的合成字幕连接真实的 Google 与微软接口，在 Google 限流时译完 509 条和 1,716 条字幕。v2.1.2 的 iPad 实播日志显示一支影片的 1,049 条字幕在约 4.8 秒内全部译完。v2.1.3 和更长的影片尚未在设备上验证，也未重跑需要 macOS 的 JavaScriptCore 测试。

```sh
node scripts/build-simplified.cjs hybrid-auto/timedtext.js hybrid-auto/timedtext-hans.js
node --check hybrid-auto/timedtext-hans.js
node --test hybrid-auto/test/hybrid.test.cjs
```

参考 [yt-autotrans](https://github.com/CyberDoctor2023/yt-autotrans/tree/8c1720ff5eadbf2415d7b9bd2ceed3756cb8bf18)。[OpenCC 1.1.9](https://github.com/BYVoid/OpenCC/tree/ver.1.1.9/data/dictionary) 的繁转简词表编入脚本，原表及 Apache 2.0 许可证随源码提供。
