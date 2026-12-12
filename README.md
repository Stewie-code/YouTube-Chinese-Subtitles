# YouTube Chinese Subtitles

通过 Shadowrocket 在 YouTube 原生播放器中显示简体中文字幕。

[下载最新版](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases/latest) · [所有版本与更新记录](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases)

## 使用方法

1. 在发布页的 **Assets** 中复制 `.sgmodule` 文件的链接。
2. 打开 **Shadowrocket → 配置 → 模块 → ＋**，粘贴链接并下载。启用模块，确认已配置并信任 HTTPS 解密证书。
3. 在 YouTube 播放有 CC 的视频，选择 **字幕 → 自动翻译 → 繁體中文**，即可查看简体字幕。

## 工作原理

模块按时间轴匹配原字幕和 YouTube 官方译文。缺失的片段优先从本机缓存恢复，其余片段交给 Google 翻译。模块使用 OpenCC 词表在设备上将繁体转为简体。

## 来源

Shadowrocket 实现参考了 CyberDoctor2023 的 yt-autotrans 对 YouTube 字幕请求的处理流程。 [上游架构说明](https://github.com/CyberDoctor2023/yt-autotrans/blob/8c1720ff5eadbf2415d7b9bd2ceed3756cb8bf18/docs/architecture-and-principles.md)

简体输出使用 OpenCC v1.1.9 的繁转简字词表，随源码保留 Apache 2.0 许可证。 [OpenCC 许可证](vendor/opencc/LICENSE)
