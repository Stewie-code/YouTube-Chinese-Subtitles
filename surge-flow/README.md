# YouTube 全轨字幕 · 繁中入口显示简体

适用于 iPad 的 Shadowrocket。YouTube 选择 **字幕 → 自动翻译 → 繁體中文**，完整译文在本机转换后显示为简体单语。选择日文仍显示日文，其他自动翻译语言按各自的目标处理。普通英文 CC 可单独选择。

- [导入 v1.0.3 简体输出测试版](https://yt-autotrans-shadowrocket.c59yzsdbwv.workers.dev/surge-flow/v1.0.3/yt-caption-surge-flow-hans-v1.0.3.sgmodule)
- [下载完整源码与词表](https://yt-autotrans-shadowrocket.c59yzsdbwv.workers.dev/surge-flow/v1.0.3/yt-caption-surge-flow-1.0.3-test.zip)

## iPad 复测

1. 停用旧字幕模块。在小火箭 **配置 → 模块 → ＋** 粘贴上方地址，只启用这个版本。沿用原先的 `FINAL,DIRECT`、已信任的 HTTPS 解密和 OpenClash 出口。
2. 从后台彻底退出 YouTube，再打开原来已补齐的那条长视频。选择 **自动翻译 → 繁體中文**，在开头和中后段检查显示的字形。如果命中整轨繁中缓存，日志会出现 `cached=1716`、`ready=1716/1716`、`post=0` 和 `output=hans`。
3. 选 **日文** 对照，译文应显示为日文。再选 **英语（自动生成）** 检查原字幕。若繁中入口仍显示「简体字幕准备中」，待当轮出结果后，彻底退出 YouTube 再开同一视频，继续补剩余句子。iPad 实播确认后再考虑其它设备。

## 简体输出与缓存

转换限于 **`zh-Hant` 系列与 `zh-TW`** 的自动翻译目标。模块仍使用原先的本机 302、原轨回取和繁中补译。译文缓存沿用同一个视频、源语言、繁中目标和原句指纹。长轨收齐后只转换准备交回播放器的文字，已译缓存仍保存繁中，时间点、时长和字幕窗口沿用原轨的处理结果。

采用 OpenCC **ver.1.1.9 的繁转简字词表**。转换随脚本在设备上运行。源码 ZIP 带有原字词表和许可证。 [OpenCC 繁转简配置](https://github.com/BYVoid/OpenCC/blob/ver.1.1.9/data/config/t2s.json)

全轨未齐时，繁中入口显示简体准备进度。同一原轨、同一个重试标记仍可在约 30 秒内复用结果。复测时彻底退出 YouTube，便可让新版建立自己的事务结果。译文继续使用前一版的有界缓存，最多四个槽，最近保存后七天内可复用。

长轨仍按约 7 秒的处理时限，最多 24 个 POST，并发上限 4。可恢复的失败批次可以拆小，限流时等待。普通英文 CC 和其他目标走原来的请求与回退流程。原轨格式为 srv3。

## 验证与重新构建

- **iPad 已有实测**。上一版全轨模块已能显示繁中。新版在同一台 iPad 上的简体输出、日文对照及原英文 CC 仍需实播复测。
- **本地模拟**。全轨 1716 条命中繁中缓存时，本机转换后 1716 条均为简体，时间戳一致，补译请求为 0。覆盖日文和其他语言相同输出、普通英文 CC、未补齐进度、同标记重试以及大轨缓存重建。

```sh
node scripts/build-simplified.cjs surge-flow/timedtext-flow.js surge-flow/timedtext-flow-hans.js
node --test surge-flow/test/timedtext-flow.test.cjs
```
