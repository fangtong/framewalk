<h1 align="center">FrameWalk · 帧间漫游</h1>

<p align="center">
  <strong>走进画面，成为故事的一部分。</strong><br>
  <em>Step into the frame. Become part of the story.</em>
</p>

<p align="center">
  <img src="assets/places/17.webp" width="48%" alt="白天的心愿广场，巨大的小方块伸出手掌">
  <img src="assets/places/102.webp" width="48%" alt="夜晚的荒诞乐园入口，摩天轮和霓虹招牌亮起">
</p>

FrameWalk 是一个用 Three.js 搭建的交互式音乐世界。短片里的过山车开过眼前时，按下 **V**，就能走进那一幕，再按 **E** 坐上车。音乐继续播放，镜头由你控制。

两座乐园共有 **76 个可探索的地点**。白天从心愿广场出发，去坐摩天轮，或到小方块的手心看看。夜里从午夜马戏团入园，乘黑猫夜班车，去海上追一头鲸。

## 快速开始

**已有离线网页**　用支持 WebGL 2 的浏览器打开 `index.html` 或 `荒诞乐园.html`。两份网页都内嵌了场景、地图缩略图和音频，单独复制其中一份就能离线游览两个世界。

**从源码运行**　安装 Node.js 和 npm 后，在终端执行以下命令。若已下载并解压源码，直接在项目目录里执行最后两行。

```sh
git clone https://github.com/fangtong/framewalk.git
cd framewalk
npm ci
npm run build
```

构建后双击项目根目录里的 HTML 文件即可，无需启动服务器。手机上请用浏览器打开，文件管理器的预览可能无法运行 WebGL。

## 第一次游览

| 烦恼过山车 | 唱歌的邮筒 | 逐月鲸 |
| :---: | :---: | :---: |
| ![过山车沿着月牙下的红色轨道俯冲](assets/places/135.webp) | ![红邮筒吐出一串围成爱心的信封](assets/places/141.webp) | ![蓝鲸跃出海面，越过小船和弯月](assets/places/128.webp) |
| 按 **M** 打开夜间地图，点「坐过山车」。 | 选「再寄一次信」，看信封在空中围成爱心。 | 从海面飞到鲸鱼身旁，找好角度后按 **P** 拍照。 |

想从影片里找到邮筒？打开 `荒诞乐园.html`，点右下角的「完整版」，把进度条拖到 **1 分 38 秒**，再点「进入场景」。你会落在邮筒前。播放中的原配乐会接着响，暂停或静音后进入则保持安静。

## 操作指南

在场景中，点左上角地名打开地图，点旁边的按钮切换世界。手机上用左侧摇杆移动，右侧拖动环视，双指缩放，点屏幕提示互动。

| 漫游操作 | 键盘和鼠标 |
| --- | --- |
| 行走、加速 | WASD、Shift，或点击地面前往 |
| 环视、变焦 | 拖动或方向键、滚轮 |
| 切换步行和飞行 | F，部分空中场景仅可飞行 |
| 跳跃或上升、下降 | 空格、Q |
| 互动、乘坐或离开 | E，按 Esc 也可离座 |
| 地图、回到起点 | M、R |
| 音乐、天空、全屏 | B、T、G |
| 拍照、隐藏界面、锁定鼠标 | P、H、L |

**播放短片时**，用空格暂停或继续，左右方向键跳转 5 秒，按 **V** 进入当前布景。**C** 切换歌词，**M** 静音，**F** 全屏，**L** 循环，**R** 从头播放。竖屏下可点相邻歌词跳转。

把本地音频拖入播放器即可试听，按 **O** 恢复原配乐。试听仅在浏览器内生效，不会修改素材或导出的视频。

## 影片与场景

| 影片 | 时长 | 镜头数 | 在 HTML 文件地址末尾添加 |
| --- | ---: | ---: | --- |
| 稳稳地接住你 | 90.900 秒 | 31 | `?film=spring` |
| 荒诞乐园 · 短版 | 29.605 秒 | 37 | `?film=zt` |
| 荒诞乐园 · 完整版 | 190.704 秒 | 98 | `?film=full` |

《荒诞乐园》短版先用约 3.30 秒演完 Codex 出票和穿过午夜钟面的序幕，随后播放原短版录音。8 句歌词按 89 个发音时点编排，立体字跟着车厢、木马和票根运动。手机竖屏还能在画面下方跟读整句。

白天地图有 30 个地点，夜间地图有 46 个。完整版覆盖全部夜间地点。也可以直接指定目的地，如 `index.html?place=135` 进入过山车场景，`index.html?place=141` 进入邮筒场景。

## 开发与测试

影片和漫游共用同一套三维布景。播放器按时间线选择镜头，进入漫游时用当前镜头的场景编号找到落脚点，再把相机交给用户控制。

| 想修改的内容 | 对应文件 |
| --- | --- |
| 白天镜头、夜间场景库 | [film.js](src/film.js) · [midnight.js](src/midnight.js) |
| Codex 序幕与音频拼接 | [invitation.js](src/invitation.js) · [overture.mjs](scripts/overture.mjs) |
| 节拍、剪辑、歌词与字幕 | [score.js](src/score.js) · [captions.js](src/captions.js) · [marquee.js](src/marquee.js) |
| 地图、漫游、碰撞 | [visit.js](src/visit.js) · [roam.js](src/roam.js) · [collision.js](src/collision.js) |
| 游乐设施、林间场景和主歌表演 | [rides.js](src/rides.js) · [wildwood.js](src/wildwood.js) · [verse.js](src/verse.js) · [songbook.js](src/songbook.js) |
| 列车、天文台、深海礼堂和花车 | [menagerie.js](src/menagerie.js) · [astral.js](src/astral.js) · [floats.js](src/floats.js) |
| 播放器、漫游界面、片中模型名称 | [app.js](src/app.js) · [shell.html](src/shell.html) · [roam.html](src/roam.html) · [roam.css](src/roam.css) · [models.js](src/models.js) |

运行 `npm test` 会重新构建，并通过 Playwright 调用本机 Chrome，检查离线渲染、播放与跳转、场景互动和触屏布局。截图和视频导出也需要 Chrome。

修改场景后可以只更新对应的地图缩略图。省略编号会重拍全部地点。最后一次构建会把新缩略图嵌入网页。

```sh
npm run build
npm run postcards -- 135 141
npm run build
```

## 导出视频

安装 FFmpeg 和 FFprobe，先运行 `npm run build`。以下命令适用于 macOS 和 Linux 的常用 shell，输出默认写入 `.renders/`。

```sh
# 仅在改动序幕音效或录音后，重新拼接短版音轨并构建网页
npm run overture
npm run build

# 截取短版的四帧画面
STORY=zt npm run stills -- 1.6 8.2 12.6 19.4

# 分别导出白天短片、夜间短版和夜间完整版
STORY=spring WIDTH=1920 npm run render
STORY=zt WIDTH=1920 RATE=36 npm run render
STORY=full npm run render

# 导出并检查夜间短版的 720p 文件
STORY=zt WIDTH=1280 RATE=5.6 npm run render
npm run test:videos -- .renders/荒诞乐园-轻量版.mp4
```

默认导出 16∶9、60 帧每秒的 H.264 / AAC 视频。两部短片最大宽度为 1920，完整版最大宽度为 1280，默认使用两遍编码。浏览器不支持 WebCodecs 时可用 `npm run render:raw` 逐帧导出。

不带路径运行 `npm run test:videos` 会检查根目录的五份成片，验证时长、尺寸、帧数、章节、音频和完整解码。仓库保留源码及构建素材，生成的 HTML、MP4 和压缩包不随源码提交。

## 素材与致谢

- 《稳稳地接住你》参考八八猫的[原视频](https://v.douyin.com/d4fdvE0CqIA/)，角色、布景和镜头使用 Three.js 重绘，器乐配乐为本项目生成。片中的 GPT 菜单是剧情道具，不调用外部模型服务。
- 《荒诞乐园》使用 ZT 的同名歌曲。短版与完整版分别编排镜头和歌词，相关录音及歌词的权利归各自权利人所有。公开分发前请确认素材授权。
- 三维渲染使用 [Three.js](https://threejs.org/)，构建时会将 [Three.js 许可声明](assets/THREE-LICENSE.txt) 嵌入离线网页。
