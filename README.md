# YouTube Chinese Subtitles

Shadowrocket 的 YouTube 中文字幕模块。

## 版本

- [v1.0.4](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases/tag/v1.0.4) **最新** · 单独补译缺句。字幕接近齐全时，先显示已经译好的简体。
- [v1.0.3](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases/tag/v1.0.3) · 选择「繁體中文」后显示简体字幕。
- [v1.0.2](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases/tag/v1.0.2) · 播放器重试字幕请求时，复用上一次的进度或译文。
- [v1.0.1](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases/tag/v1.0.1) · 加入繁体整轨准备，长字幕可从本机缓存接着翻译。

[查看全部版本](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases)

## Shadowrocket 用法

在 Shadowrocket 进入 **配置 → 模块 → ＋**，粘贴模块地址，下载并启用。 [复制最新版模块地址](https://raw.githubusercontent.com/Stewie-code/YouTube-Chinese-Subtitles/v1.0.4/surge-flow/yt-caption-surge-flow.sgmodule)

播放一支有 CC 的 YouTube 视频，选择 **字幕 → 自动翻译 → 繁體中文**，v1.0.4 会显示简体字幕。

## 源码和测试

脚本、配置和测试在 [surge-flow](surge-flow/) 目录。每个版本的设备验证范围和行为记录在 [版本说明](surge-flow/README.md)。

```sh
node --test surge-flow/test/timedtext-flow.test.cjs
```

## 来源

Shadowrocket 实现参考了 CyberDoctor2023 的 yt-autotrans 对 YouTube 字幕请求的处理流程。 [上游架构说明](https://github.com/CyberDoctor2023/yt-autotrans/blob/8c1720ff5eadbf2415d7b9bd2ceed3756cb8bf18/docs/architecture-and-principles.md)

简体输出使用 OpenCC v1.1.9 的繁转简字词表，随源码保留 Apache 2.0 许可证。 [OpenCC 许可证](vendor/opencc/LICENSE)
