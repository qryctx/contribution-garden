# 🌱 贡献花园 Contribution Garden

**把你的 GitHub 贡献图变成一片会生长的花园。**

忙碌的日子开花——十二种花：雏菊、向日葵、薰衣草、玫瑰、郁金香、莲花、绣球、鸢尾、罂粟、樱花、蒲公英、兰花千姿百态；
安静的日子土地休眠；高产的一天长成一棵大树。蝴蝶飞舞，蜜蜂巡园，
还有一只猫在栅栏边打盹。
花园是一张会动的 SVG——植物轻轻摇晃、云朵漂移、太阳缓缓转动——
就住在你的 GitHub 主页 README 里，每天自己重新生长。

![贡献花园 · 春日主题](docs/demo-spring.svg)

*上图为示例数据，你的花园会从真实贡献中生长。*

[English](README.md) · [在线生成器](https://qryctx.github.io/contribution-garden/)

## 生长规则

| 贡献 | 花园里 |
|---|---|
| 无 | 休眠的土地 |
| 少量 | 一株嫩芽 |
| 中等 | 绿叶 |
| 活跃 | 一朵郁金香 |
| 高产 | 十二种花轮换盛开 |
| 单日 20+ | 一棵大树 🌳 |

连续提交 3 天以上，太阳就会出来。断更不会受罚，土地只是安静休眠，
温和地提醒你回来浇水。

## 快速开始（2 分钟）

最快的方式：打开[在线生成器](https://qryctx.github.io/contribution-garden/)，
输入用户名、选好样式，点 **🚀 一键装到我的主页仓库**——GitHub 会打开你的
主页仓库并预填好 workflow，点 Commit 即可。

也可以手动来：

1. 在你的**主页仓库**（`你的用户名/你的用户名`）里添加
   `.github/workflows/garden.yml`：

   ```yaml
   name: Contribution Garden
   on:
     schedule: [{ cron: "17 3 * * *" }]
     workflow_dispatch:
   permissions:
     contents: write
   concurrency:
     group: contribution-garden
     cancel-in-progress: false
   jobs:
     garden:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v4
         - uses: qryctx/contribution-garden@v1
           with:
             theme: auto     # auto（随季节）| spring | summer | autumn | winter | night
             dark-output: garden-dark.svg
         - run: |
             git config user.name "github-actions[bot]"
             git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
             git add garden.svg garden-dark.svg
             git commit -m "🌱 garden update" || exit 0
             git pull --rebase origin "${{ github.ref_name }}" || true
             git push
   ```

2. 在 **Actions** 页手动运行一次（或等每天定时自动运行）。
3. 在主页 README 里加上（自动跟随访客的深/浅色主题）：

   ```html
   <picture>
     <source media="(prefers-color-scheme: dark)" srcset="garden-dark.svg">
     <img alt="我的贡献花园" src="garden.svg">
   </picture>
   ```

完成。不需要服务器、不需要注册——花园在你自己的仓库里用 GitHub
Actions 生长，每天自动更新。

## 主题

春 🌸 / 夏 🌻 / 秋 🍂 / 冬 ❄️ / 夜 🌙，夜里有月亮、星星和萤火虫，
冬天会飘雪，秋天会落叶。用 `theme: auto` 花园会随真实季节变化。

你的主力编程语言会决定点缀花的颜色——写 JavaScript 的开黄花，
写 Rust 的开橙花。连续 7 天以上有阳光徽章，今天会被虚线圈出来。

## 节日限定 🎉

用 `theme: auto`，花园会自己为节日换装：**春节** 🧧（灯笼+烟花）、
**中秋** 🌕（月亮、玉兔、月饼）、**圣诞** 🎄、**元旦** 🎆、
**万圣节** 🎃、**情人节** 💗。也可以直接指定，如 `theme: lunar`。

![春节](docs/demo-lunar.svg)

## 深色双图 🌙

加上 `dark-output: garden-dark.svg`，README 就能跟随访客的 GitHub 主题：

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="garden-dark.svg">
  <img alt="我的贡献花园" src="garden.svg">
</picture>
```

## 花园品类 🧺

不是所有人都想要花。用 `garden-type` 换一整个世界：

| 品类 | 长什么 |
|---|---|
| `flower` 🌷 花园 | 十二种花：雏菊、向日葵、薰衣草、玫瑰、郁金香、莲花、绣球、鸢尾、罂粟、樱花、蒲公英、兰花 |
| `vegetable` 🥕 菜园 | 番茄、南瓜、胡萝卜、玉米、茄子，还有稻草人 |
| `orchard` 🍎 果园 | 苹果、梨、桃子、柠檬、樱桃树，葡萄和草莓 |
| `forest` 🌲 森林 | 松树、白桦、橡树、蘑菇和蕨类 |
| `aquarium` 🐠 水族馆 | 珊瑚、海葵、海星、贝壳，小鱼游来游去 |
| `space` 🚀 太空 | 土星环、火箭、彗星、月亮和飞碟 |

![菜园](docs/demo-type-vegetable.svg)
![水族馆](docs/demo-type-aquarium.svg)

品类和主题可以任意组合：夜晚水族馆、樱花果园、糖果菜地——
6 个品类 × 10 个主题 = 60 种花园，还没算社区主题。

## 社区主题 🎨

除了五种季节主题，社区还在不断种出新样式：**sakura 樱花** 🌸、
**ocean 海洋** 🌊、**desert 沙漠** 🏜️、**candy 糖果** 🍬、
**ink 水墨** 🖋️ 已经可以直接用，把 `theme:` 换成对应名字即可。

想让自己的风格出现在大家的 README 里？一个主题只是一个 JSON 配色文件，
先在[主题画廊](https://qryctx.github.io/contribution-garden/docs/gallery.html)实时预览全部主题（社区投稿排在最前），再看[5 分钟投稿指南](docs/THEMES.md)——你的名字会一直留在主题上。

## 团队花园 👥

用户名用逗号分隔，整个团队合种一片：贡献按日期合并，等级用按人数缩放的固定阈值。

```yaml
with:
  username: alice,bob,carol
  title: "我们团队的花园"   # 可选标题
```

## 组织花园 🏢

整个组织合种一片：成员自动拉取（前 50 位可见成员，API 成本有界），
合并方式与团队花园相同：

```yaml
with:
  org: your-org
  title: "我们组织的花园"   # 可选标题
```

默认 token 只能看到公开成员；传入带 `read:org` 权限的 PAT 可包含私有成员。

## 花园墙 🌻

看看真实的花园，也可以把你的挂上去：[花园墙](docs/WALL.md)。

## 选项

| 输入 | 默认 | 说明 |
|---|---|---|
| `username` | 仓库所有者 | 为谁种花园；逗号分隔即团队花园 |
| `org` | — | 组织名：整个组织合种一片（前 50 位可见成员；优先于 `username`） |
| `title` | 用户名 / 团队名单 | 可选的花园标题 |
| `garden-type` | `flower` | `flower` / `vegetable` / `orchard` / `forest` / `aquarium` / `space` |
| `dark-output` | — | 可选的夜晚版双生图路径，配合 `<picture>` 深色模式 |
| `scale` | `quartile` | `quartile`（GitHub 配色）/ `absolute`（固定阈值 1–2/3–5/6–9/10–19/20+，可跨人比较） |
| `year` | 最近 12 个月 | 如 `2025`，种某一年的花园 |
| `lang` | `zh` | `zh` / `en`，花园内的语言 |
| `timezone` | UTC | 今天标记的时区，如 `Asia/Shanghai` |
| `theme` | `spring` | `auto`（随季节）/ 内置主题 / [社区主题](docs/THEMES.md) id |
| `output` | `garden.svg` | SVG 输出路径 |
| `token` | `${{ github.token }}` | 读取贡献日历的 token |

> 说明：默认 token 可读取公开贡献。如果主页贡献图很满但花园是空的
> （私有贡献），请传入带 `read:user` 权限的个人 token。

## 不安装先体验

打开[在线生成器](https://qryctx.github.io/contribution-garden/)，
输入任意 GitHub 用户名，选主题，下载 SVG/PNG 或复制 README 代码。

## 输出

Action 提供 `total`、`active-days`、`blooms`、`streak`、`milestones` 五个输出，
并在运行摘要里写一张统计表——可以让 workflow 对开花日或连胜里程碑做出反应。
摘要还会庆祝里程碑时刻（第一棵树、连续 30/100 天、500 次贡献……），并附一段
复制即可发的分享文案。

## 实现原理

- `src/garden.cjs`：零依赖渲染器，输入贡献数据，输出动画 SVG；
  网页生成器和 Action 共用同一套代码。
- `src/generate.mjs`：通过 GitHub GraphQL API 读取贡献日历并写出 SVG。
- 动画是 SVG 内部的纯 CSS，在 GitHub README 里也能播放，
  并尊重 `prefers-reduced-motion`。

## 参与贡献

已发布与下一步见[路线图](docs/ROADMAP.md)。


欢迎新主题、新花种和季节细节，见 [CONTRIBUTING.md](CONTRIBUTING.md)。
一个主题只是 `src/garden.cjs` 里的一组配色。

## 许可证

[MIT](LICENSE)

## 常见问题

- **花园比贡献图空**——私有贡献需要带 `read:user` 的 PAT 通过 `token:` 传入；
  默认 token 只能看到公开数据。
- **workflow 没运行**——定时任务可能被 GitHub 延迟；另外检查
  Settings → Actions → General → Workflow permissions 是否为「Read and write」。
  先在 Actions 页手动运行一次验证。
- **README 还是昨天的花园**——GitHub 图片缓存可能滞后几分钟。
- **workflow 推送被拒**——示例 workflow 已包含 rebase，确认复制的是最新版。

架构说明：[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) ·
性能：[docs/PERFORMANCE.md](docs/PERFORMANCE.md)
