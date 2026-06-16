## 1. 架构设计

```mermaid
graph TD
    A["前端应用 (React)"] --> B["状态管理 (Zustand)"]
    B --> C["本地存储 (localStorage)"]
    A --> D["路由 (React Router)"]
    A --> E["UI组件库 (Tailwind CSS + Lucide Icons)"]
    A --> F["打印功能 (浏览器原生打印)"]
```

本项目为纯前端应用，数据存储在浏览器 localStorage 中，无需后端服务。适合小型托儿所单设备使用场景。

## 2. 技术描述

- **前端框架**：React@18 + TypeScript
- **构建工具**：Vite@5
- **样式方案**：Tailwind CSS@3
- **状态管理**：Zustand@4
- **路由**：React Router DOM@6
- **图标**：lucide-react
- **数据持久化**：localStorage（封装为持久化 store）
- **打印**：浏览器原生 window.print()，配合 @media print 样式

## 3. 路由定义

| Route | 页面 | 说明 |
|-------|------|------|
| / | 首页仪表盘 | 今日在园概览，快捷操作 |
| /children | 孩子管理 | 孩子列表，增删改查 |
| /children/:id | 孩子详情 | 单个孩子信息和接送人管理 |
| /attendance | 接送登记 | 入园/离园操作页面 |
| /daily-record | 每日记录 | 记录吃饭、午睡、尿布、吃药 |
| /parent-query | 家长查询 | 家长输入编号查询当日记录 |
| /weekly-report | 周报中心 | 生成和查看周报 |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    CHILD ||--o{ GUARDIAN : has
    CHILD ||--o{ ATTENDANCE_RECORD : has
    CHILD ||--o{ DAILY_RECORD : has
    
    CHILD {
        string id
        string name
        string code
        int age
        string gender
        string avatar
        datetime createdAt
    }
    
    GUARDIAN {
        string id
        string childId
        string name
        string relation
        string phone
    }
    
    ATTENDANCE_RECORD {
        string id
        string childId
        date date
        datetime checkInTime
        string checkInNote
        datetime checkOutTime
        string guardianId
        string guardianName
    }
    
    DAILY_RECORD {
        string id
        string childId
        date date
        string breakfast
        string lunch
        string dinner
        float napDuration
        int diaperCount
        string medication
        string notes
    }
```

### 4.2 数据实体说明

**孩子 (Child)**
- id: 唯一标识
- name: 孩子姓名
- code: 孩子编号（供家长查询使用）
- age: 年龄
- gender: 性别
- avatar: 头像（可选，用emoji表示）
- createdAt: 创建时间

**接送人 (Guardian)**
- id: 唯一标识
- childId: 关联的孩子ID
- name: 接送人姓名
- relation: 与孩子关系（爸爸/妈妈/爷爷/奶奶/其他）
- phone: 联系电话

**接送记录 (AttendanceRecord)**
- id: 唯一标识
- childId: 孩子ID
- date: 日期
- checkInTime: 入园时间
- checkInNote: 入园时家长备注
- checkOutTime: 离园时间
- guardianId: 接送人ID
- guardianName: 接送人姓名（冗余存储，便于展示）

**每日记录 (DailyRecord)**
- id: 唯一标识
- childId: 孩子ID
- date: 日期
- breakfast: 早餐情况
- lunch: 午餐情况
- dinner: 晚餐情况
- napDuration: 午睡时长（小时）
- diaperCount: 尿布更换次数
- medication: 服药情况描述
- notes: 其他备注

## 5. 状态管理设计

使用 Zustand 创建全局 store，包含：
- childrenStore: 孩子和接送人数据管理
- attendanceStore: 接送记录管理
- dailyRecordStore: 每日记录管理
- uiStore: UI 状态（当前选中日期、弹窗状态等）

所有 store 均通过 persist 中间件持久化到 localStorage。

## 6. 目录结构

```
src/
├── components/        # 通用组件
│   ├── Layout.tsx     # 页面布局
│   ├── Sidebar.tsx    # 侧边导航
│   ├── ChildCard.tsx  # 孩子卡片
│   └── ...
├── pages/             # 页面组件
│   ├── Dashboard.tsx
│   ├── Children.tsx
│   ├── ChildDetail.tsx
│   ├── Attendance.tsx
│   ├── DailyRecord.tsx
│   ├── ParentQuery.tsx
│   └── WeeklyReport.tsx
├── store/             # Zustand stores
│   ├── childrenStore.ts
│   ├── attendanceStore.ts
│   └── dailyRecordStore.ts
├── types/             # TypeScript 类型定义
│   └── index.ts
├── utils/             # 工具函数
│   ├── date.ts
│   ├── storage.ts
│   └── report.ts
├── App.tsx
├── main.tsx
└── index.css
```
