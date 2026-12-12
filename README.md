# YouTube Chinese Subtitles

通过 Shadowrocket 在 YouTube 原生播放器中显示简体中文字幕。

模块按时间轴匹配原字幕与 YouTube 官方译文。缺失的译文优先从本机缓存读取，其余片段由 Google 翻译补齐。模块使用 OpenCC 词表在设备上将繁体转为简体。

## 版本

- [v2.0.1](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases/tag/v2.0.1) **独立测试版** · 尝试自动续译，使用独立的中文缓存。
- [v2.0.0](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases/tag/v2.0.0) **原版** · 优先使用 YouTube 官方译文，缺句自动补译。
- [v1.0.4](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases/tag/v1.0.4) · 单独补译缺句。字幕接近齐全时，先显示已经译好的简体。
- [v1.0.3](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases/tag/v1.0.3) · 选择「繁體中文」后显示简体字幕。
- [v1.0.2](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases/tag/v1.0.2) · 播放器重试字幕请求时，复用上一次的进度或译文。
- [v1.0.1](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases/tag/v1.0.1) · 加入繁体整轨准备，长字幕可从本机缓存接着翻译。

[查看全部版本](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases)

## Shadowrocket 用法

[复制自动续译测试版模块地址](https://yt-autotrans-shadowrocket.c59yzsdbwv.workers.dev/hybrid/v2.0.1-test/yt-caption-auto-hans-v2.0.1-test.sgmodule) · [v2.0.1 测试说明](hybrid-auto/README.md)

在 Shadowrocket 进入 **配置 → 模块 → ＋**，粘贴模块地址，下载并只启用一版。 [复制 v2.0.0 模块地址](https://raw.githubusercontent.com/Stewie-code/YouTube-Chinese-Subtitles/v2.0.0/hybrid/yt-caption-hybrid-hans-v2.0.0-test.sgmodule)

播放一支有 CC 的 YouTube 视频，选择 **字幕 → 自动翻译 → 繁體中文**，播放器会显示简体字幕。

## 源码和测试

v2.0.1 在 [hybrid-auto](hybrid-auto/) 目录，自动续译已通过离线测试，iPad 实播待验证。v2.0.0 原文件保留在 [hybrid](hybrid/) 目录。

```sh
node --test hybrid-auto/test/hybrid.test.cjs hybrid/test/hybrid.test.cjs
```

## 来源

Shadowrocket 实现参考了 CyberDoctor2023 的 yt-autotrans 对 YouTube 字幕请求的处理流程。 [上游架构说明](https://github.com/CyberDoctor2023/yt-autotrans/blob/8c1720ff5eadbf2415d7b9bd2ceed3756cb8bf18/docs/architecture-and-principles.md)

简体输出使用 OpenCC v1.1.9 的繁转简字词表，随源码保留 Apache 2.0 许可证。 [OpenCC 许可证](vendor/opencc/LICENSE)
