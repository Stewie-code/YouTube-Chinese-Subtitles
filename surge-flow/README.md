# YouTube 全轨字幕 · 繁中入口显示简体

适用于 iPad 的 Shadowrocket。YouTube 选择 **字幕 → 自动翻译 → 繁體中文**，译文在本机转换后显示为简体单语。其他自动翻译语言按各自的目标处理。普通英文 CC 可单独选择。

- [导入 v1.0.4 简体输出测试版](https://yt-autotrans-shadowrocket.c59yzsdbwv.workers.dev/surge-flow/v1.0.4/yt-caption-surge-flow-hans-v1.0.4.sgmodule)
- [下载完整源码与词表](https://yt-autotrans-shadowrocket.c59yzsdbwv.workers.dev/surge-flow/v1.0.4/yt-caption-surge-flow-1.0.4-test.zip)

## iPad 复测

1. 停用旧字幕模块。在小火箭 **配置 → 模块 → ＋** 粘贴上方地址，只启用这个版本。沿用原先的 `FINAL,DIRECT`、已信任的 HTTPS 解密和 OpenClash 出口。
2. 从后台彻底退出 YouTube，再打开 Variety 的 **《Sadie Sink Talks Her Little Known Singing Skills, 'Stranger Things 5' & Brendan Fraser》**（27:31）。选择 **自动翻译 → 繁體中文**，在有对白处确认是否出现简体字幕。
3. 查看 `[YT Surge Flow 1.0.4]` 的一行结果。`result=translated ready=674/674` 表示已补齐。`result=partial ready=673/674` 表示已交回 673 条简体，缺句的位置留空。`failures` 只记录失败类型。准备阶段的提示仅在开头显示，复测时可结合日志判断当轮结果。

## 简体输出与缓存

转换限于 **`zh-Hant` 系列与 `zh-TW`** 的自动翻译目标。模块仍使用原先的本机 302、原轨回取和繁中补译。译文缓存沿用同一个视频、源语言、繁中目标和原句指纹。交回播放器时由本机转换字形，已译缓存保存繁中。字幕时间点、时长和窗口使用原轨的处理结果。

采用 OpenCC **ver.1.1.9 的繁转简字词表**。转换随脚本在设备上运行。源码 ZIP 带有原字词表和许可证。 [OpenCC 繁转简配置](https://github.com/BYVoid/OpenCC/blob/ver.1.1.9/data/config/t2s.json)

剩余至多 3 条时逐句补译，单句请求使用原句内容。覆盖率达到 99% 且最多缺 3 条时，先返回已译简体，缺句留空。缺口较大时继续显示准备进度。同一原轨、同一重试标记可在约 30 秒内复用完整结果或已译字幕。新字幕请求从缓存接着补译。译文缓存仍是最多四个有界槽，最近保存后七天内可复用。

长轨仍按约 7 秒的处理时限，最多 24 个 POST，并发上限 4。可恢复的失败批次可以拆小，限流时等待。普通英文 CC 和其他目标走原来的请求与回退流程。原轨格式为 srv3。

## 验证与重新构建

- **iPad 旧版实测**。该影片的简体路径连续两轮为 673/674。俄语和乌克兰语都达到 674/674 且显示字幕。旧日志只确认缺了一条，缺句的具体失败类型待新日志确认。
- **v1.0.4 本地模拟**。单句持续失败时交回 673 条简体，同标记重试复用该结果。单句返回有效译文后交回 674 条。限流等待、明显缺口继续准备、普通英文 CC 和其他语言也通过回归检查。新版 iPad 实播仍待确认。

```sh
node scripts/build-simplified.cjs surge-flow/timedtext-flow.js surge-flow/timedtext-flow-hans.js
node --test surge-flow/test/timedtext-flow.test.cjs
```
