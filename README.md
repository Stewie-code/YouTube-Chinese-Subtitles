# YouTube Chinese Subtitles

适用于 Shadowrocket 的 YouTube 中文字幕模块。影片有原字幕时，在 YouTube 选「自动翻译 → 繁體中文」，即可使用当前版本的中文字幕。

**当前测试版 v1.0.4** 显示简体字幕。 [下载模块和源码](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases/tag/v1.0.4)

## 版本记录

| 版本 | 中文字幕 | 主要改动 | 下载 |
| --- | --- | --- | --- |
| [v1.0.4](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases/tag/v1.0.4) | 简体 | 单句补译和少量缺句时播放 | [模块](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases/download/v1.0.4/yt-caption-surge-flow-hans-v1.0.4.sgmodule) · [源码包](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases/download/v1.0.4/yt-caption-surge-flow-1.0.4-test.zip) |
| [v1.0.3](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases/tag/v1.0.3) | 简体 | 繁体入口显示简体 | [模块](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases/download/v1.0.3/yt-caption-surge-flow-hans-v1.0.3.sgmodule) · [源码包](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases/download/v1.0.3/yt-caption-surge-flow-1.0.3-test.zip) |
| [v1.0.2](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases/tag/v1.0.2) | 繁体 | 保留播放器重试时的字幕结果 | [模块](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases/download/v1.0.2/yt-caption-surge-flow-v1.0.2.sgmodule) · [源码包](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases/download/v1.0.2/yt-caption-surge-flow-1.0.2-test.zip) |
| [v1.0.1](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases/tag/v1.0.1) | 繁体 | 繁体整轨准备和缓存续译 | [模块](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases/download/v1.0.1/yt-caption-surge-flow-full.sgmodule) · [源码包](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases/download/v1.0.1/yt-caption-surge-flow-1.0.1-test.zip) |

[查看全部发布](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases)

## 在 iPad 安装

1. 复制 [当前版本的模块地址](https://raw.githubusercontent.com/Stewie-code/YouTube-Chinese-Subtitles/v1.0.4/surge-flow/yt-caption-surge-flow.sgmodule)。
2. 在小火箭进入 **配置 → 模块**，停用旧的 YouTube 字幕模块。点 **＋**，粘贴地址，选择 **下载**，再启用新模块。
3. 使用已配置并信任的 HTTPS 解密。打开一支有 CC 的 YouTube 视频，选择 **字幕 → 自动翻译 → 繁體中文**。

这个模块使用 Shadowrocket 原生请求脚本处理字幕。译文会缓存在设备上，新字幕请求可以接着补译。发布页面的源码和模块均按版本保存。

## 源码和测试

脚本、配置和测试在 [surge-flow](surge-flow/) 目录。每个版本的设备验证范围和行为记录在 [版本说明](surge-flow/README.md)。

```sh
node --test surge-flow/test/timedtext-flow.test.cjs
```

## 来源

Shadowrocket 实现参考了 CyberDoctor2023 的 yt-autotrans 对 YouTube 字幕请求的处理流程。 [上游架构说明](https://github.com/CyberDoctor2023/yt-autotrans/blob/8c1720ff5eadbf2415d7b9bd2ceed3756cb8bf18/docs/architecture-and-principles.md)

简体输出使用 OpenCC v1.1.9 的繁转简字词表，随源码保留 Apache 2.0 许可证。 [OpenCC 许可证](vendor/opencc/LICENSE)
