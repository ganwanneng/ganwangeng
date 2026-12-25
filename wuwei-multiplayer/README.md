# 五位契约联机版

浏览器里直接玩的第一人称射击：5v5 攻守下包，真人用 6 位房间码进同一局，人不够用人机补满。不用下载安装，朋友点链接、输房间码就能打。

## 玩法

- **模式**：攻方（红队）vs 守方（蓝队），地图「莲花古城」有 A、B、C 三个包点。攻方下包并守到爆炸，或歼灭守方；守方拆包、拖到回合时间结束，或歼灭攻方。先赢 **5 个回合**的一方获胜。
- **节奏**：每回合 100 秒，开局 5 秒冻结时间买枪；下包按住 F 约 3 秒，拆包按住 F 约 7 秒，包下好后 25 秒爆炸。
- **买枪**：按 **B** 打开购买菜单。冲锋枪、步枪、狙击枪各 3 把，另有手枪和刀，每件都有 3D 模型预览和伤害说明；击杀和回合胜负给钱，死亡掉枪不掉刀。
- **联机**：房主创建房间拿到 6 位房间码，朋友输码加入（链接带 `?room=房间码` 时打开自动进房）；最多 10 名真人，空位人机补位。掉线超过 8 秒自动人机托管，同一台设备重新打开会自动重连回原位置。
- **登录**：右上角点登录，填个昵称就行，没有账号密码；昵称存在本机浏览器里，击杀播报和记分板都用这个名字。
- **其他**：进对局自动全屏，按 Esc 退出全屏打开菜单；死亡后点鼠标左键切换存活队友视角观战；封面有离线人机对战可以先练手。

### 操作

| 按键 | 作用 |
| --- | --- |
| W A S D | 移动 |
| 鼠标 | 转视角，左键射击，右键开镜（狙击枪） |
| 空格 | 跳 |
| Shift | 慢走 |
| Ctrl | 蹲 |
| R | 换弹 |
| B | 购买菜单 |
| 1 / 2 / 3 | 切主武器 / 手枪 / 刀 |
| 按住 F | 下包 / 拆包 |
| Tab | 记分板 |
| Esc | 退出全屏、打开菜单 |

手机上是触屏摇杆加按钮，同样能玩。

## 代码结构

```
client/
  index.html            页面入口
  build.mjs             客户端打包脚本
  src/
    App.tsx             联机面板（登录、建房、房间码、队伍列表）+ 同步循环
    game.js             游戏本体（Three.js 渲染、地图、武器、人机 AI、HUD）
    game-source.ts      游戏的 HTML/CSS 模板字符串
    bridge-source.js    联机桥：把游戏状态和服务器快照互相转换
    net.ts              联机桥的类型定义
    api.ts              调用服务器 action 的客户端
    main.tsx            React 入口
    theme.css           全局样式
    assets/cover.jpg    封面图
server/
  src/
    actions.ts          服务器逻辑：建房/加入/换队/开局/tick 同步
    schema.ts           数据库表（房间、玩家、命中队列）
    shared.ts           前后端共享常量（地图碰撞、武器数值、回合参数）
drizzle/                数据库迁移 SQL
space.json              原运行环境（Muse Space）的元信息
```

### 同步方式（重要）

没有用 WebSocket。每个客户端约每 0.1 秒（10Hz）发一次 `tick` 请求：上传自己的位置/朝向/开枪事件，服务器返回整个房间的快照（所有玩家、人机、比分、包的状态）。房主客户端负责模拟人机并上传人机状态；血量、金钱、比分、包的判定在服务器。延迟大约 100–300 毫秒（看各自网络），适合朋友图一乐，手感比不上商业 FPS。

服务器对外只有 7 个 action：`createRoom`、`joinRoom`、`setTeam`、`leaveRoom`、`startMatch`、`backToLobby`、`tick`，定义都在 `server/src/actions.ts`。

## 本地运行

先说实话：这份代码最初跑在 Muse 的 Space 运行时上，客户端和服务器之间那层胶水用的是 `@hatch/space-sdk`（不在 npm 上，所以 `package.json` 里没写它）。直接 `bun install && bun run build` 会因为缺这个包失败。想在自己电脑上跑，有两条路：

### 路线一：只看单机/离线部分

`client/src/game.js` + `game-source.ts` 是完整的单机游戏（人机对战），只依赖 Three.js。把它们挂到一个静态页面上、把 `GAME_HTML` 塞进页面、调用 `startGame()` 就能玩离线版，不需要服务器。

### 路线二：完整联机（自己补一层服务器）

需要把 SDK 那层换成自己的实现，改动集中在 4 个文件，游戏和房间逻辑不用动：

1. **`server/src/actions.ts`**：`defineAction` 换成普通函数。每个 action 就是一个 `(ctx, args) => snapshot` 的异步函数，`ctx.db` 是 Drizzle 的 SQLite 连接。写一个 HTTP 服务（Bun、Node 都行），收到 `POST /actions`，body 是 `{action, args}`，按名字分发到对应函数，把返回值 JSON 发回去。
2. **数据库**：用任意 SQLite，按 `drizzle/` 里的 3 个 SQL 文件建表（`rooms`、`players`、`hit_queue`），Drizzle 连上即可；`server/src/schema.ts` 不用改。
3. **`client/src/api.ts`**：`createActionClient` 换成一个十几行的 `fetch` 封装，`api.tick(args)` 就是 POST `{action: "tick", args}`。
4. **`client/src/main.tsx` / `client/build.mjs` / `App.tsx` 里的 `actionFields`**：`spaceQueryClient` 换成 `@tanstack/react-query` 自己的 `QueryClient`；打包换 Vite 或 Bun 自带 bundler（入口 `client/index.html`）；`actionFields` 宏删掉，输入框的 `maxLength` 等属性手写即可。

补完这层之后：

```bash
bun install
bun run build        # 打包客户端 + 服务器
# 然后启动你写的 HTTP 服务，托管打包好的静态文件 + /actions 接口
```

## 部署到服务器

联机需要一个**一直开着的服务器进程**：它要保存房间状态、接收每个玩家每秒 10 次的 tick、算血量和比分。部署就是把上面路线二的服务跑到一台云服务器上：

1. 租一台最便宜的云服务器（1 核 1G 就够朋友局），装 Bun 或 Node。
2. 把代码传上去，`bun install && bun run build`，用 pm2 / systemd 把服务进程常驻。
3. 前面套一个 Nginx 或 Caddy 做 HTTPS（浏览器全屏、剪贴板等功能需要 HTTPS），把域名指过去。
4. 朋友打开你的域名，输房间码就能进同一局。

也可以用 Railway、Render、Fly.io 这类平台部署，原理一样：一个常驻进程 + SQLite 文件。注意免费档休眠的平台会把房间状态弄丢，玩之前先访问一次把服务唤醒。

### 为什么不能只放 GitHub Pages

GitHub Pages 只能托管**静态网页**（HTML/CSS/JS 文件），不能运行服务器程序。联机的房间状态、玩家同步、伤害判定都得有个进程实时算，Pages 上没有这个进程，所以把代码放 GitHub 只能**开源看代码**，或者托管单机离线版；想让朋友点链接联机，必须另外有一台服务器（自己租的云服务器，或上面说的部署平台）把服务跑起来。代码开源和联机运行是两件事：前者放 GitHub，后者靠服务器。

## 许可证

MIT，见 [LICENSE](LICENSE)。随便用、随便改，改完发出来也行，保留许可证声明即可。
