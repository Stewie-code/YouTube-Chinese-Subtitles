# YouTube 自动翻译字幕 · 繁中全轨准备测试版

适用于 iPad 上的 Shadowrocket。在 YouTube 选择 **字幕 → 自动翻译 → 繁體中文**。默认 `mode=single`。长轨全部准备好后显示纯繁中，原英文 CC 可单独选择。

- [直接导入 v1.0.1 测试模块](https://yt-autotrans-shadowrocket.c59yzsdbwv.workers.dev/surge-flow/v1.0.1/yt-caption-surge-flow-full.sgmodule)
- [完整源码 ZIP](https://yt-autotrans-shadowrocket.c59yzsdbwv.workers.dev/surge-flow/v1.0.1/yt-caption-surge-flow-1.0.1-test.zip)

## iPad 复测

1. 在小火箭 **配置 → 模块 → ＋** 粘贴测试模块地址。停用旧字幕模块，只启用「繁中全轨准备测试版」。保留当前已信任的 HTTPS 解密，沿用 `FINAL,DIRECT`，由 OpenClash 承担实际代理。
2. 重开约 86:29 的《Grok Q&A with Lauren Tan》，选择 **自动翻译 → 繁體中文**。如果当次能译完，直接显示完整字幕。如果还在准备，开头短暂显示 `繁中字幕準備中 671/1716` 等进度。若视频从中段继续播放，可在小火箭日志查看 `ready`。
3. 等当轮出结果后，彻底退出 YouTube，重开同一视频并重新选择繁中。当小火箭捕获到新的字幕请求时，模块从本机缓存接着补译。iPad 此前已确认彻底重开会触发新的字幕请求。`result=translated` 和 `ready=1716/1716` 表示这条原轨备齐，可以从头连续看。
4. 在开头、12:00 后、约 43:00 和约 75:00 有对白的位置检查繁中。最后切回 **英语（自动生成）** 对照原轨。iPad 实测稳定后再考虑 iPhone。

未备齐的长轨只在开头显示 6.5 秒进度，不把英语和零散繁中组成当前翻译轨。遇到 Google 限流会显示稍后再试，日志中的 `pause_s` 是本机剩余等待秒数。普通轨沿用原来的单语回退和最多三次自重载规则。

## 长轨补齐方式

小火箭先在本机返回 302，再用原生 `$httpClient` 取去掉 `tlang` 的原字幕。实际出站走 `DIRECT`，临时事务标记只用来关联本机请求。普通英文 CC 可以从 YouTube 直接加载。 [Surge 原版架构](https://github.com/CyberDoctor2023/yt-autotrans/blob/8c1720ff5eadbf2415d7b9bd2ceed3756cb8bf18/docs/architecture-and-principles.md)

长轨仍给收到原轨后的处理约 7 秒。POST 编码文本上限 16,000，每轮最多 24 个 POST，翻译请求合计并发最多 4。超时、过大和可恢复的响应错误会拆小处理，标号能可靠匹配的译文先入缓存。缓存里只剩少量缺句时，将剩余句子分成独立小批，单句的可恢复错误在同轮最多再试一次。服务器拒绝 POST 方法时可改用较短 GET，每轮最多 8 个，并发最多 2。

遇到 429、403、Sorry 页面或重定向时停止发送新批次。`Retry-After` 生效时遵守指定等待时间，服务未提供时本机暂缓 60 秒。长轨通过新字幕请求续译，播放着的同一条字幕不会半途换成另一条。 [HTTP Retry-After 规范](https://www.rfc-editor.org/rfc/rfc9110.html#name-retry-after)

## 验证范围

| 验证 | 结果 |
| --- | --- |
| 1716 条冷缓存模拟，原轨 1.4 秒，八个 POST 各 1.5 秒且成功 | 首轮 1716/1716，模拟总耗时 4.4 秒 |
| 同一 1716 条样本，反复出现原尾批超时条件 | 671 → 1266 → 1548 → 1653 → 1692 → 1707 → 1713 → 1716。达到完整前只显示准备进度 |
| 本轮从 Mac 请求实际免密钥 Google 接口 | 短样本收到 429，停止后续请求。实网大批和一次完成耗时待确认 |
| iPad 实播 | 先前已确认此视频普通英文 CC 可在中后段播放、重开会产生新字幕请求。本次完整繁中仍需确认 |

上一测试版已在 Mac 小火箭原生回环环境验证 302、原轨回取、并发语言关联和持久缓存。本次在源码目录运行 `node --test surge-flow/test/timedtext-flow.test.cjs`，覆盖完整输出、尾批补齐、限流等待、普通英文字幕和失败回退。
