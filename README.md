<h1 align="center">FrameWalk · 帧间漫游</h1>

<p align="center">
  <strong>看见过山车，按 V 走进画面，再按 E 坐上去。</strong><br>
  <em>Step into an animated film and explore its world in 3D.</em>
</p>

<p align="center">
  <a href="https://fangtong.github.io/framewalk/"><strong>▶ 在线试玩 · 进入荒诞乐园</strong></a><br>
  <a href="#抖音作品">看成片</a> · <a href="#快速开始">离线体验</a> · <a href="#第一次游览">游览路线</a> · <a href="分镜听审/README.md">分镜听审</a> · <a href="#开发与测试">看源码</a>
</p>

FrameWalk 用 Three.js 把 **4 部作品、159 个地点** 放进一张地图。影片播放时，点「进入场景」就能接管镜头。音乐继续，你可以走到舞台第一排、飞过校门，或回到刚才那一秒接着看。电脑和手机都能离线游览。

## 抖音作品

点击封面或片名，在抖音观看 **@曈曈100579552** 发布的成片。点「进入场景」可以直接漫游。音乐默认开启，若浏览器限制自动播放，轻点画面即可听到音乐。点右上角音符或按 **B** 可切换静音。

<table>
  <tr>
    <td width="33%" align="center" valign="top">
      <a href="https://v.douyin.com/EUc5kYrbWFo/"><img src="docs/covers/concert.jpg" width="100%" alt="在抖音观看《把明年唱给你》跨年演唱会"><br><strong>把明年唱给你</strong></a><br>
      第 39 秒，星澜把麦克风递给你。<br>
      <a href="https://fangtong.github.io/framewalk/?place=402">进入场景</a> · <a href="https://v.douyin.com/EUc5kYrbWFo/">看抖音</a>
    </td>
    <td width="33%" align="center" valign="top">
      <a href="https://v.douyin.com/IaBxV9FrWE8/"><img src="docs/covers/midnight.jpg" width="100%" alt="在抖音观看《荒诞乐园》"><br><strong>荒诞乐园</strong></a><br>
      给想象力放个假，坐上月牙下的过山车。<br>
      <a href="https://fangtong.github.io/framewalk/?place=102">进入场景</a> · <a href="https://v.douyin.com/IaBxV9FrWE8/">看抖音</a>
    </td>
    <td width="33%" align="center" valign="top">
      <a href="https://v.douyin.com/eXnSHuGj_1s/"><img src="docs/covers/school.jpg" width="100%" alt="在抖音观看《太阳当空照 · 再听一遍》"><br><strong>太阳当空照 · 再听一遍</strong></a><br>
      下班路上，影子还背着小时候的书包。<br>
      <a href="https://fangtong.github.io/framewalk/?place=203">进入场景</a> · <a href="https://v.douyin.com/eXnSHuGj_1s/">看抖音</a>
    </td>
  </tr>
</table>

想看一场演唱会怎样从剧本变成镜头？从[九幕剧本](docs/把明年唱给你-演唱会剧本.md)读到[全场 100 镜分镜表](docs/把明年唱给你-分镜.md)，再看看[镜头如何跟随歌手移动](src/live/camera.js)。分镜表里的场景跳转需要在本地构建后使用。

## 快速开始

**直接在线玩**　[打开 FrameWalk](https://fangtong.github.io/framewalk/)，或直接看[演唱会 60 秒精华](https://fangtong.github.io/framewalk/?film=encore)。首次打开会加载四个世界和配乐，请用支持 WebGL 2 的浏览器访问。

**已有离线网页**　用支持 WebGL 2 的浏览器打开 `index.html`，默认进入《荒诞乐园》。也可以打开 `荒诞乐园.html`、`稳稳地接住你.html`、`太阳当空照.html` 或 `把明年唱给你.html`。这些入口共用同一套布景、播放器和地图。只复制其中一份就能离线游览所有场景。

**直接看精华**　打开 `把明年唱给你-精华版.html` 会从导播间开始播放。手机竖着看是单独取景的 9∶16 版，横过来会换到同一时刻的 16∶9 机位。浏览器若限制自动播放，点一下播放键或声音按钮。

**从源码运行**　安装 Node.js 和 npm 后，在终端执行以下命令。若已下载并解压源码，直接在项目目录里执行最后两行。

```sh
git clone https://github.com/fangtong/framewalk.git
cd framewalk
npm ci
npm run build
```

构建后双击项目根目录里的 HTML 文件即可，无需启动服务器。手机上请用浏览器打开，文件管理器的预览可能无法运行 WebGL。仓库自带《太阳当空照》和《把明年唱给你》的成片音轨，包括演唱会精华版。构建时若找到本地原始 MP3，会优先使用 FFmpeg 制作的本地版本。

[GitHub Pages 工作流](.github/workflows/pages.yml)在推送到 `main` 后自动构建，只发布 `index.html`。地图、影片和音轨都在这个文件里。

## 第一次游览

<p align="center">
  <img src="assets/places/17.webp" width="24%" alt="白天的心愿广场，巨大的小方块伸出手掌">
  <img src="assets/places/102.webp" width="24%" alt="夜晚的荒诞乐园入口，摩天轮和霓虹招牌亮起">
  <img src="assets/places/203.webp" width="24%" alt="阳光照进明天小学，两位小伙伴在校门口等你">
  <img src="assets/places/402.webp" width="24%" alt="《把明年唱给你》演唱会的向日葵主舞台">
</p>

首页从《荒诞乐园》的午夜马戏团出发。点顶部的「心愿广场」就能去[《稳稳地接住你》](https://fangtong.github.io/framewalk/?place=17)，也可以直接打开下面的离线网页。

| 想体验什么 | 打开文件 | 第一步 |
| --- | --- | --- |
| 接过星澜的话筒 | `把明年唱给你-精华版.html` | 第 39 秒按 **V** 入场，按 **X** 换机位。 |
| 坐上烦恼过山车 | `荒诞乐园.html` | 按 **M** 展开地图，选「坐过山车」。 |
| 走进影子长街 | `太阳当空照.html` | 点「看全片」，在 **00:33** 按 **V** 走进画面。 |

| 烦恼过山车 | 唱歌的邮筒 | 逐月鲸 |
| :---: | :---: | :---: |
| ![过山车沿着月牙下的红色轨道俯冲](assets/places/135.webp) | ![红邮筒吐出一串围成爱心的信封](assets/places/141.webp) | ![蓝鲸跃出海面，越过小船和弯月](assets/places/128.webp) |
| 按 **M** 打开夜间地图，点「坐过山车」。 | 选「再寄一次信」，看信封在空中围成爱心。 | 从海面飞到鲸鱼身旁，找好角度后按 **P** 拍照。 |

想从影片里找到邮筒？打开 `荒诞乐园.html`，点右下角的「完整版」，把进度条拖到 **1 分 38 秒**，再点「进入场景」。你会落在邮筒前。播放中的原配乐会接着响，暂停或静音后进入则保持安静。

进入「影子长街」后，走近砖墙，按 **E** 重看她的脚步，再按 **V** 返回影片。想骑纸飞机，在漫游时按 **M**，选「太阳当空照」里的「坐纸飞机」。

## 操作指南

在场景中，点左上角地名打开地图。顶部始终列出另外三个世界，点「把明年唱给你」即可进入向日葵主舞台，右下角可选「看全片」或「精华 60 秒」。也可以步行到心愿广场、午夜马戏团或明天小学校门的蓝色演唱会路牌前，按 **E** 入场。手机上用左侧摇杆移动，右侧拖动环视，双指缩放，点屏幕提示互动。

| 漫游操作 | 键盘和鼠标 |
| --- | --- |
| 行走、加速 | WASD、Shift，或点击地面前往 |
| 环视、变焦 | 拖动或方向键、滚轮 |
| 切换步行和飞行 | F，部分空中场景仅可飞行 |
| 跳跃或上升、下降 | 空格、Q |
| 互动、乘坐或离开 | E，按 Esc 也可离座 |
| 地图、回到起点 | M、R |
| 演唱会切换机位 | X，或点击「换机位」 |
| 音乐、天空、全屏 | B、T、G |
| 拍照、隐藏界面、锁定鼠标 | P、H、L |

**播放短片时**，用空格暂停或继续，左右方向键跳转 5 秒，按 **V** 进入当前布景。**C** 切换歌词，**M** 静音，**F** 全屏，**L** 循环，**R** 从头播放。竖屏下可点相邻歌词跳转。

把本地音频拖入播放器即可试听，按 **O** 恢复原配乐。试听仅在浏览器内生效，不会修改素材或导出的视频。

## 影片与场景

[《把明年唱给你》](docs/把明年唱给你-演唱会剧本.md)是一场九幕跨年演唱会。打开 `把明年唱给你.html` 从向日葵主舞台入场，点「看全片」从导播台开始。播放到 02:30 按 **V** 站到第一排，按 **X** 切换到延伸台上，按 **E** 重演递麦。直接打开 `把明年唱给你.html?place=answer` 也能到达。

打开演唱会地图里的「精华 60 秒」，可以用 42 个镜头看完 27 处布景。**00:24.34** 看颜色从舞台中心漫上看台，**00:38.42** 看星澜停唱，把麦克风递给你。全场有 54 次颜色随声音铺开，52 次跟着录音中的重音，另两次配合开麦和踩踏板。精华留下了其中 24 次。

想看动作怎么改的，打开本机生成的 `把明年唱给你-动作复查.html`。第 6 段停在竖屏精华的 **00:35.783**，左边是上版，右边是新版。按 **空格** 半速播放，**← →** 逐帧查看，**1–8** 选片段。两边共用同一个视频和一条录音。点下方的「走进」可到对应舞台。另一个文件 `把明年唱给你-复盘.html` 保留全场初版与当前版本的八段创作对照。

[《太阳当空照 · 再听一遍》](docs/再听一遍.md)从成年人的回忆出发。四秒序幕后，早班地铁的玻璃映出小时候的她。

| 影片 | 时长 | 镜头数 | 在 HTML 文件地址末尾添加 |
| --- | ---: | ---: | --- |
| 稳稳地接住你 | 90.900 秒 | 31 | `?film=spring` |
| 荒诞乐园 · 短版 | 29.605 秒 | 37 | `?film=zt` |
| 荒诞乐园 · 完整版 | 190.704 秒 | 98 | `?film=full` |
| 太阳当空照 · 再听一遍 | 161.780 秒 | 70 | `?film=sun` |
| 把明年唱给你 · 跨年演唱会 | 171.689 秒 | 100 | `?film=live` |
| 把明年唱给你 · 精华 | 60.000 秒 | 42 | `?film=encore` |

《荒诞乐园》短版先用约 3.30 秒演完 Codex 出票和穿过午夜钟面的序幕，随后播放原短版录音。8 句歌词按 89 个发音时点编排，立体字跟着车厢、木马和票根运动。手机竖屏还能在画面下方跟读整句。

白天地图有 30 个地点，夜间地图有 46 个，校园有 35 个，包括明天小学和 34 处片中布景。跨年演唱会另有 48 处布景，每处可切换三个机位。打开 `index.html?place=135` 进入过山车，`index.html?place=203` 到明天小学，`index.html?film=sun&t=131.817` 暂停在两只手隔窗相贴的瞬间。

## 分镜听审

[播放器源码](src/storyboard/) · [生成器和测试](scripts/storyboard/) · [生成说明](分镜听审/README.md)

四部作品的五份分镜表共 336 镜。备好轻量版 MP4 后运行 `node scripts/storyboard/build.mjs`，打开本地 `分镜听审/index.html` 即可搜索镜头、试听和循环播放。试试《再听一遍》第 59 镜，按 **H** 看动作落点，按 **V** 切换到对应成片。GitHub Pages 只发布互动首页，分镜听审页在本地生成。

## 开发与测试

影片和漫游共用同一套三维布景。播放器按时间线选择镜头，进入漫游时用当前镜头的场景编号找到落脚点，再把相机交给用户控制。

| 想修改的内容 | 对应文件 |
| --- | --- |
| 白天镜头、夜间场景库 | [film.js](src/film.js) · [midnight.js](src/midnight.js) |
| 演唱会角色与表演 | [idol.js](src/live/idol.js) · [band.js](src/live/band.js) · [control.js](src/live/control.js) |
| 演唱会镜头、歌词、入场机位 | [story.js](src/live/story.js) · [camera.js](src/live/camera.js) · [score.js](src/live/score.js) · [tour.js](src/live/tour.js) |
| 演唱会精华剪辑和竖屏机位 | [encore.js](src/live/encore.js) · [portrait.js](src/live/portrait.js) |
| 表情、手势、拍点和乐器 | [expression.js](src/live/expression.js) · [pulse.js](src/live/pulse.js) |
| 演唱会互动播放的时间校正、成片快门 | [clock.js](src/live/clock.js) · [shutter.js](src/live/shutter.js) |
| 鼓点取色、笔触和角色保护 | [splashes.js](src/live/splashes.js) · [ink.js](src/live/ink.js) |
| 校园布景、漫游落脚点与校门 | [school.js](src/school.js) · [campus-map.js](src/campus-map.js) · [schoolyard.js](src/schoolyard.js) · [campus-rooms.js](src/campus-rooms.js) |
| 《再听一遍》录音时码、镜头、动作与歌词 | [score.js](src/sky/score.js) · [school-score.js](src/school-score.js) · [school-road.js](src/school-road.js) · [classroom.js](src/classroom.js) · [lesson-lyrics.js](src/lesson-lyrics.js) |
| Codex 序幕与音频拼接 | [invitation.js](src/invitation.js) · [overture.mjs](scripts/overture.mjs) · [letter.js](src/letter.js) · [school-audio.mjs](scripts/school-audio.mjs) |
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
# 更新校门和全部片中布景
npm run postcards -- school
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

以上命令默认导出 16∶9、60 帧每秒的 H.264 / AAC 视频。白天短片和夜间短版最大宽度为 1920，夜间完整版最大宽度为 1280，默认使用两遍编码。浏览器不支持 WebCodecs 时可用 `npm run render:raw` 逐帧导出。

《太阳当空照》在本机备好对应的 `.sound/sky.mp3` 后，运行 `npm run render:sun` 生成《再听一遍》的 1080p 和 720p 成片、封面及分镜听审页。导出时会检查声音对齐、章节和画面连续性。运行 `npm run test:sun` 可逐帧检查人物遮挡、骨骼和道具接触，复查地图与入口。

`npm run test:sun:videos` 会单独验证校园主片的两种尺寸。不带路径运行 `npm run test:videos` 会检查前两部的五份成片，验证时长、尺寸、帧数、章节、音频和完整解码。仓库保留源码及构建素材，生成的 HTML、MP4 和压缩包不随源码提交。

### 演唱会导出

执行 `npm run build:live` 可单独更新两个演唱会入口。只需封面时，构建后分别执行 `node scripts/live/cover.mjs` 和 `PORTRAIT=1 node scripts/live/cover.mjs`。两张封面的尺寸和精华版发布文案见[演唱会剧本](docs/把明年唱给你-演唱会剧本.md#60-秒精华发布文案)。

将本次排过时码的原录音放在本机 `.sound/live.mp3`。执行 `npm run render:live` 会制作 720p60 轻量版、横屏封面、舞台地图、图文剧本和分镜听审页。执行 `npm run test:live` 可复查机位、歌词、链接与成片，`npm run test:live:play` 用于实时播完整场。

精华版横屏和竖屏各导出一份 720p60 文件，共用同一条 60 秒音轨，同时生成一张星澜独唱的竖屏封面。复盘页需要保留一份时码相同的初版全场录像。请在重新导出全场前另存初版，设置 `PREVIOUS` 指向它。下面的录音偏移和逐帧检查另需 Python 3 和 NumPy。

```sh
npm run render:encore
npm run test:encore
npm run test:encore:play
npm run test:encore:wide
npm run test:live:clock
npm run test:live:motion
python3 scripts/live/quality.py
PREVIOUS=/本机路径/初版.mp4 npm run review:live
npm run test:live:review
```

### 演唱会动作复查

播放器沿屏幕刷新时间推进动作，逐步校正录音设备分块上报的时差。跳转、循环和进入舞台时可直接定位。换景前分批上传下一个舞台的静态模型，观众荧光棒和颜料粒子等动态模型在实际姿态确定后再绘制。运行 `npm run test:live:preload` 可在横竖屏分别对比七个镜头，检查连续播放与直接跳转到同一帧的画面是否一致。

离线成片按 60 fps 输出，帧内取五个真实的三维姿态，切镜时把采样范围限制在本镜头。设置 `SHUTTER=0` 可以导出单次采样的调试片。

复查前，将要对照的上版 `把明年唱给你.html` 和三份同名 MP4 留在本机 `.renders/encore/perf/before/`。上版与新版须有相同的镜头时码。当前的互动入口和三份成片放在项目根目录。运行以下命令，生成三组动作和码率报告、八段离线竖屏对照以及实播日志。

```sh
base=.renders/encore/perf
SOURCE="$base/before" REPORT="$base/before" npm run test:live:poses
python3 scripts/live/steadiness.py "$base/before"
npm run test:live:poses
python3 scripts/live/steadiness.py "$base/after" --movies . --compare "$base/before"
npm run review:motion
npm run test:motion:review
npm run test:live:screen
```

动作报告统计画面内脸部中心的位移变化，切镜处跳过。连续两次位移的向量差超过 2 像素时标记，便于逐帧回看。丢帧与等待事件由浏览器独立记录。安装 OpenCV 后还可运行 `python3 -B scripts/live/pixels.py`，直接跟踪每版 MP4 中旧版变化最大的六处脸部细节。

## 素材与致谢

- 《把明年唱给你》用本机录音，前面加 3.6 秒按键声。导播台里的选择框按 [Google 公布的模型名](https://aistudio.google.com/docs/models)编排，选中 [Gemini Neon](https://aistudio.google.com/docs/models/gemini-4-neon) 的画面是离线演出的剧情道具。

- 《稳稳地接住你》参考八八猫的[原视频](https://v.douyin.com/d4fdvE0CqIA/)，角色、布景和镜头使用 Three.js 重绘。在线和离线版本默认使用原声与逐字字幕。构建时优先读取本机的 `.sound/spring-original.m4a`，没有该文件时使用仓库内的 `assets/spring-original.m4a`。运行 `SPRING_INSTRUMENTAL=1 npm run build` 可改用项目自制的器乐配乐。片中的 GPT 菜单是剧情道具，不调用外部模型服务。
- 《荒诞乐园》使用 ZT 的同名歌曲。短版与完整版分别编排镜头和歌词，相关录音及歌词的权利归各自权利人所有。公开分发前请确认素材授权。
- 三维渲染使用 [Three.js](https://threejs.org/)，构建时会将 [Three.js 许可声明](assets/THREE-LICENSE.txt) 嵌入离线网页。
