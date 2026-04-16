# 咕咕院LOL擂台赛管理系统

一个完整的周赛擂台赛管理系统，支持选手报名、签到、赛程管理和排位分系统。

## 功能特性

### 选手端
- 🏆 选手自主报名
- ✅ 当周签到
- 📊 个人战绩查看
- 🏅 排位分展示

### 管理端
- 🔐 管理员登录
- 📅 赛程设置
- 👥 选手管理
- 📝 比赛结果录入
- 💰 赏金设置

## 技术栈

- **前端**: React 18 + TailwindCSS + Vite
- **后端**: Node.js + Express
- **数据库**: SQLite
- **实时通信**: Socket.IO

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 启动开发服务器

```bash
npm start
```

这将同时启动前端（:5173）和后端（:3001）。

### 3. 访问应用

打开浏览器访问 http://localhost:5173

### 4. 管理员登录

- 账号: `admin`
- 密码: `admin123`

## 比赛规则

### 擂主规则
- 5分卡不能成为擂主
- 4分卡数量不能超过2人

### 挑战者规则
- 挑战者不能比擂主分数高1分及以上
- 挑战者队综合分数不能比擂主高2分及以上

### 排位分系统
- 胜利: +15~+25分
- 失败: -5~-15分

## 目录结构

```
├── src/                 # React前端源码
│   ├── components/     # 可复用组件
│   ├── pages/          # 页面组件
│   └── context/        # React Context
├── server/             # Express后端
│   ├── routes/         # API路由
│   └── db.js          # 数据库配置
└── public/            # 静态资源
```

## API接口

### 认证
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/verify` - 验证Token

### 选手
- `GET /api/players` - 获取选手列表
- `GET /api/players/:id` - 获取选手详情

### 赛程
- `GET /api/matches` - 获取赛程列表
- `POST /api/matches/signup` - 报名参赛
- `DELETE /api/matches/signup` - 取消报名

### 管理
- `POST /api/admin/matches` - 创建/更新赛程
- `POST /api/admin/matches/:id/result` - 录入比赛结果
- `POST /api/admin/players/:id/score` - 更新选手分数

## License

MIT
