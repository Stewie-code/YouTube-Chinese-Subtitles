# YouTube Chinese Subtitles

A Shadowrocket module that displays Simplified Chinese subtitles in YouTube’s native player. Select **Auto-translate → Chinese (Traditional)** to use the module, or switch back to the video’s own captions to read the original text.

[简体中文](#简体中文) · [Install](https://raw.githubusercontent.com/Stewie-code/YouTube-Chinese-Subtitles/main/youtube-chinese-subtitles.sgmodule) · [Changelog](CHANGELOG.md) · [Older releases](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases)

## When it helps

Some videos play English captions normally but show a loading error when you switch to Chinese. If the source caption track is readable, the module keeps its timing, uses YouTube’s translated captions where available, and attempts to fill gaps.

- **Traditional Chinese translation is available:** converts it to Simplified Chinese on the device and keeps the original timing.
- **YouTube’s translation is incomplete:** keeps segments that can be matched, checks the local cache for missing segments, and sends the remaining source text to Google Translate and Microsoft Translator.
- **The Chinese translation request fails:** can translate the English caption track directly. This works with creator-uploaded or auto-generated captions.

The video must have a readable caption track. The module does not generate captions from audio alone.

## Setup in Shadowrocket

1. Copy the [module link](https://raw.githubusercontent.com/Stewie-code/YouTube-Chinese-Subtitles/main/youtube-chinese-subtitles.sgmodule). This address stays the same; update the module in Shadowrocket to get a new version.
2. In Shadowrocket, open **Config → Modules → +**, paste the link, then download and enable the module. Disable older versions of the module before upgrading.
3. Make sure HTTPS decryption is enabled in your active configuration and that your device trusts the Shadowrocket certificate. Connect Shadowrocket and open a YouTube video with captions.
4. In YouTube, select **Settings → Captions → Auto-translate → Chinese (Traditional)**. The menu label stays the same, but the player displays Simplified Chinese.

## Long videos and translation progress

The progress message shows **translated segments / total source segments**. For example, `673/674` means one segment is missing; it may be anywhere in the video.

| What you see | What the module does |
| --- | --- |
| Complete subtitles | Returns the full track to YouTube, including when you seek. |
| A few missing segments | Returns the available translation right away. Missing segments show the source text. |
| A larger gap | Saves this round and may ask the player to continue automatically. If time runs out, shows the available translation, source text for the rest, and a progress note on the first line. |
| Translation service rate limit | Pauses requests to that service until the limit lifts. |

If progress stalls, turn captions off and back on, then check that Chinese (Traditional) is still selected. If the player keeps showing the same track, reopen the video. Seeking alone may not trigger a new caption request. See the [module notes](hybrid-auto/README.md) for log fields and limits.

## Caption alignment

The module reads `srv3` captions from YouTube’s `/api/timedtext` endpoint. It requests the source track and YouTube’s translation in parallel, then aligns segments by start time, duration, and text when available. It fills only the missing source segments rather than shifting the rest of the translation. Finally, it uses OpenCC dictionaries on the device to convert the result to Simplified Chinese. YouTube’s player still handles rendering and playback timing.

## Data and cache

- **Network:** Caption tracks come from YouTube. When translation is needed, the module sends the source text and language information to Google Translate and may also send them to Microsoft Translator. Neither request includes YouTube video signatures, account authorization data, or cookies.
- **Local storage:** Shadowrocket caches translations on the device. Entries can be reused for up to seven days after saving, unless replaced earlier when space runs low.
- **Reporting a problem:** Include the module version, video length, and timestamp of the problem. If you share logs, share only the relevant module status lines, not full request URLs or account information.

## References and license

[yt-autotrans](https://github.com/CyberDoctor2023/yt-autotrans/blob/8c1720ff5eadbf2415d7b9bd2ceed3756cb8bf18/docs/architecture-and-principles.md) is a design reference for the caption request flow.

The project’s original code is available under the [MIT License](LICENSE). The bundled [OpenCC](https://github.com/BYVoid/OpenCC) dictionaries and the OpenCC data embedded in generated scripts retain their [Apache 2.0 License](vendor/opencc/LICENSE).

---

## 简体中文

适用于 Shadowrocket 的 YouTube 简体中文字幕模块。在 YouTube 里选择 **自动翻译 → 繁體中文**，就能用原生播放器看简体字幕。想对照原文时，直接切回视频自带的字幕即可。

[安装模块](https://raw.githubusercontent.com/Stewie-code/YouTube-Chinese-Subtitles/main/youtube-chinese-subtitles.sgmodule) · [更新记录](CHANGELOG.md) · [旧版本](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases)

### 适用场景

有些视频的英文 CC 可以正常播放，切到中文字幕却提示「载入字幕时发生错误」。只要还能取得原字幕，模块就能沿用它的时间轴，优先采用 YouTube 已经翻译好的片段，再尝试补齐缺失的部分。

- **已有繁体译文时**，模块在设备上将它转换为简体，按原来的时间显示。
- **官方译文不完整时**，模块保留能对齐的部分，从本机缓存查找其余片段，再把仍然缺少的原文交给 Google 翻译和微软翻译。
- **中文翻译请求失败时**，模块可以直接从英文字幕生成简体中文。原字幕可以由作者上传，也可以由 YouTube 自动生成。

模块需要视频本身提供可读取的字幕轨。只有音频、没有字幕轨的视频，目前无法通过这个模块生成字幕。

### 在 Shadowrocket 中使用

1. 复制[模块链接](https://raw.githubusercontent.com/Stewie-code/YouTube-Chinese-Subtitles/main/youtube-chinese-subtitles.sgmodule)。这个地址固定不变，以后在小火箭里更新模块即可换到新版。
2. 进入 **Shadowrocket → 配置 → 模块 → ＋**，粘贴链接，下载并启用。升级时先停用旧的 YouTube 字幕模块，一次只启用一个版本。
3. 确认当前配置已开启 **HTTPS 解密**，设备已信任 Shadowrocket 的证书。连接 Shadowrocket 后，打开一支带 CC 的视频。
4. 在 YouTube 播放器里选 **设置 → 字幕 → 自动翻译 → 繁體中文**。菜单里仍写着「繁體中文」，画面上显示的是简体单语字幕。

### 长视频和字幕进度

「已译」或「简体字幕准备中」后面的数字表示**已准备好的字幕段数 / 原字幕总段数**。例如 `673/674` 表示有一段还没准备好，这一段可能出现在视频的任意位置。

| 播放时看到的情况 | 模块如何处理 |
| --- | --- |
| 全片字幕已齐 | 一次交给 YouTube 播放。拖动进度条时，播放器按时间轴定位字幕。 |
| 只差少量字幕 | 立即显示已有译文，缺句处显示原文。 |
| 仍有较大缺口 | 保存本轮译文，并尝试让播放器自动续译。时间用完时，显示已有译文，其余显示原文，并在第一句上方注明进度。 |
| 翻译服务限流 | 暂停对应服务的请求，等限制解除后再尝试补译。 |

如果进度停住，可以先关闭再打开 **CC**，再确认字幕仍选中「繁體中文」。若播放器仍显示同一份进度，重新打开视频并选择字幕。拖动进度条通常只会改变播放位置，未必会发起新的字幕请求。

日志字段和已知限制见 [模块说明](hybrid-auto/README.md)。

### 字幕如何对齐

模块处理 YouTube `/api/timedtext` 接口返回的 `srv3` 字幕。选择繁中自动翻译时，模块会并行请求原字幕和官方译文，按每段的起始时间、持续时长和文字内容判断译文是否可用。

例如，一段英文对白从 **10:00** 开始，持续 **3 秒**。如果对应的中文译文也从 10:00 开始、持续 3 秒，且能唯一匹配，模块就采用这段译文。若官方译文把前后两句话合成了一段，模块会按原字幕的时间分别处理缺句，避免后面的对白跟着错位。

最后，模块使用 OpenCC 字词表在本机完成繁转简，将文字和时间信息交还 YouTube。字幕的显示、隐藏和播放定位都由原生播放器负责。

### 数据与缓存

- **网络请求** · 字幕来自 YouTube。需要补译时，模块把待译文字和语言信息发给 Google 翻译，也可能发给微软翻译。补译请求中不附带 YouTube 视频签名、账号授权信息或 Cookie。
- **本机存储** · Shadowrocket 在设备上缓存译文，最近保存后 7 天内可复用。缓存有容量上限，空间不足时旧内容可能提前被替换。
- **问题反馈** · 请附上视频时长、所选字幕语言和出现问题的时间点。如需提供日志，只分享模块输出的状态与计数，避免公开完整请求地址和账号信息。

### 项目参考

- [yt-autotrans](https://github.com/CyberDoctor2023/yt-autotrans/blob/8c1720ff5eadbf2415d7b9bd2ceed3756cb8bf18/docs/architecture-and-principles.md) 提供了 YouTube 字幕请求处理流程的设计参考。
- [OpenCC](https://github.com/BYVoid/OpenCC) 提供繁转简字词表，随源码保留 [Apache 2.0 许可证](vendor/opencc/LICENSE)。

### 开源许可证

本项目自有代码采用 [MIT 许可证](LICENSE)。第三方内容仍适用各自的条款，包括 `vendor/opencc/` 下的 OpenCC 字词表以及打包进生成脚本的 OpenCC 数据，均沿用 [Apache 2.0 许可证](vendor/opencc/LICENSE)。
