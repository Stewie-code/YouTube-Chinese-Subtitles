# 更新记录

v2.0.1 及更早版本见 [Releases](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases)。

## v2.1.2

- **固定安装地址**：[模块链接](https://raw.githubusercontent.com/Stewie-code/YouTube-Chinese-Subtitles/main/youtube-chinese-subtitles.sgmodule)以后不再变化，在小火箭里更新模块即可换到新版。
- **提速**：Google 与微软同时开始翻译，批次更小，微软并发更多。模拟每次翻译 2.4 秒时，1,716 条字幕从约 6.5 秒降到约 4.1 秒。
- 微软请求明显偏慢、连接中断或出现服务器错误时补发一次，先返回的结果优先。
- 日志加入 `google_ms` 和 `microsoft_ms`，显示各服务的耗时。

**验证**：40 项离线测试通过，并用合成字幕连接过真实翻译接口。尚未在设备上实播。

## v2.1.1

修复字幕一直停在「简体字幕准备中」的问题。

**安装**：在小火箭停用旧的 YouTube 字幕模块，添加 [模块链接](https://raw.githubusercontent.com/Stewie-code/YouTube-Chinese-Subtitles/main/hybrid-auto/yt-caption-auto-hans-v2.1.1-test.sgmodule)。在 YouTube 选 **自动翻译 → 繁體中文**。

- 自动识别字幕语言。字幕语言标注有误或混有多种语言时也能翻译。
- 每轮在约 7.8 秒内回复，赶在播放器放弃请求之前。播放器重试时取得同一份结果。
- Google 与微软共同补译，其中一方限流时由另一方接手。
- 缺句处显示原文，不再隐藏整片字幕。只译了半句的结果不采用。

**验证**
- 设备实播：iPad 日志显示一支影片的 509 条字幕在约 6.9 秒内全部译完。其他影片和更长的影片尚未在设备上验证。
- 离线测试：37 项通过。未重跑需要 macOS 的 JavaScriptCore 测试。

**说明**：待译文本现在也可能发给微软翻译，不附带 YouTube 账号信息。两个服务用的都是免密钥接口，没有服务承诺。模块名称沿用了测试时的「测试版」字样。

回退可使用 [v2.0.1](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases/tag/v2.0.1) 或 [v2.0.0](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases/tag/v2.0.0)。

## v2.1.0

测试版，已由 v2.1.1 取代，仅保留作版本记录。

- Google 原样返回英文的批次会拆小重试。
- 加入微软翻译，在 Google 限流或较慢时一起补译。
- 缺句处显示原文，不再整片停在「简体字幕准备中」。

**已知问题**：iPad 实测仍无法译完语言标注有误的字幕，首轮约 9.2 秒，超过播放器的等待时间。请使用 v2.1.1。

35 项离线测试通过。
