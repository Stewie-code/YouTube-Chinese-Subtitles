# 版本发布

此项目的新版本在对外发布时，同一轮同步到 [GitHub Releases](https://github.com/Stewie-code/YouTube-Chinese-Subtitles/releases)。发布流程包含源码、当前版本的安装入口、版本标签、更新说明、原始模块文件与源码 ZIP，核对下载站和 GitHub 下载文件一致后再向用户交付。

1. 按该版本的环境验证范围准备说明。设备实播与离线测试分别注明。在隔离的 GitHub 仓库检出中更新源码与首页的版本列表和 Shadowrocket 用法，提交后给这一版打版本标签。公开提交使用 GitHub 的 `noreply` 邮箱。
2. 将同版脚本、模块和源码包上传到现有下载站的版本路径。用下面的命令同步 GitHub。重试时沿用原来的标签、模块和 ZIP。

```sh
python3 scripts/sync-github-release.py vX.Y.Z \
  --repo /path/to/YouTube-Chinese-Subtitles \
  --module /path/to/module.sgmodule \
  --archive /path/to/source.zip \
  --notes /path/to/release-notes.md
```

同步命令在推送前核对标签里的源码与发布包，随后推送主分支和标签、发布附带文件的 GitHub Release，并验证公开下载。
