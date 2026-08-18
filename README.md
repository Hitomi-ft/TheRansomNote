# 📰 THE RANSOM NOTE · 报纸拼贴勒索信生成器

纯前端 Canvas 实现的「报纸剪贴勒索信」生成器：输入文字，选择字体、报纸材质、混乱程度，一键生成**像从不同报纸上剪下来拼贴而成**的勒索信图片，并可下载 PNG、保存/预览存档。

> 🖥 纯静态网页 · 零依赖 · 零构建 · 数据不出浏览器

---

## ✨ 功能特性

| 功能 | 说明 |
| --- | --- |
| 🔤 英文字体 ×10 | Times New Roman / Georgia / Courier New / Impact / Arial Black / Playfair Display / Oswald / Special Elite / Permanent Marker / Caveat（多选时每个字母随机轮换字体） |
| 📰 报纸材质 ×5 | 经典报纸 / 泛黄旧报 / 光滑杂志 / 牛皮纸 / 彩色小报，每种 3 个色调变体 |
| ✂️ 拼贴粒度 | 每字母 / 每单词 / 每整行 |
| ↔️ 对齐方式 | 左对齐 / 居中 / 右对齐 |
| 🎲 混乱程度 | 旋转抖动、位置漂移、纸张混沌度（纸片随机换报纸+色调）、纸片大小随机（字号随纸片缩放） |
| 🖋 墨水颜色 | 黑 / 红 / 蓝 / 黑蓝，主色 + 主色密度 + 辅色双色概率混排 |
| 🎞 种子随机 | 排版由种子驱动：改分辨率等非画面设置**不会**打乱画面；`R` / 「换种随机」才重掷 |
| 💾 存档 | 保存当前文字+全部设置+缩略图到浏览器本地（`TheRansomNote.saves`），随时预览/删除，旧存档自动迁移 |
| ⬇️ 导出 | 1× / 2× / 3× 分辨率，下载 `TheRansomNote-宽x高.png` |
| ⚡ 即时生效 | 任何设置改动防抖自动重新生成 |

**快捷键**：`R` = 换一种随机排版（在输入框打字时不会触发）

---

## 🚀 本地运行

### 方式一：一键启动（Windows）

双击 **`启动.bat`**：

1. 自动检测 8090 端口是否已有服务；
2. 依次尝试 `py -3` → `python` → `node server.js` 启动静态服务；
3. 等待 2 秒后自动打开浏览器 → **http://127.0.0.1:8090**。

服务运行在最小化窗口「TheRansomNote-Server」中，关闭该窗口即停止。

### 方式二：手动命令

```bash
# Python（推荐）
py -3 -m http.server 8090 --bind 127.0.0.1
# 或
python -m http.server 8090

# 没有 Python？用 Node（零依赖备用服务器）
node server.js

# 自定义端口
set PORT=9000 && node server.js
```

然后浏览器访问 **http://127.0.0.1:8090**（或对应端口）。

---

## 🌐 发布部署

项目是纯静态前端（HTML + CSS + JS），**无需构建**，把以下三个文件上传到任意静态托管即可：

```
index.html
styles.css
app.js
```

可选平台：**GitHub Pages / Netlify / Vercel / Cloudflare Pages**（均支持拖拽上传）或自有 nginx/Apache 静态目录。

> ⚠️ 部署时无需上传 `server.js`、`启动.bat`、`smoke.test.js`（仅本地运行/开发用）。
> ⚠️ Google Fonts 需要联网加载，离线时自动回退系统字体，功能不受影响。

---

## 🕹 使用指南

1. **输入文字**：多行文本框，换行 = 新拼贴行，超宽自动折行；
2. **勾选字体**：可多选，多选时每个字母随机轮换；
3. **调整混乱**：旋转 / 漂移 / 纸张混沌 / 大小随机四根滑杆；
4. **选材质与墨色**：5 种报纸材质 + 主/辅墨色 + 密度；
5. **生成与导出**：设置全部即时生效；满意后点「⬇ 下载 PNG」；
6. **不满意**：按 `R` 或点「🎲 换种随机」换个排版；
7. **存档**：点「💾 保存此信」，之后在列表里点条目即可一键恢复当时的效果。

---

## 📁 项目结构

```
TheRansomNote/
├── index.html      # 页面结构（控制面板 + 预览区）
├── styles.css      # 报纸报头风格样式（含吸顶报头与预览列）
├── app.js          # 核心逻辑：Canvas 渲染、种子随机、即时生效、存档
├── server.js       # Node.js 备用静态服务器（零依赖）
├── 启动.bat        # Windows 一键启动脚本
├── smoke.test.js   # Node 冒烟测试（桩 DOM/Canvas，开发用）
└── README.md       # 本说明
```

---

## 🛠 技术栈

- 原生 HTML / CSS / JavaScript（ES6+），零第三方依赖
- HTML5 Canvas 2D：程序化生成纸张纹理（噪点/纤维/水渍/色块）、锯齿剪裁边缘、UV 随机采样、种子随机数（LCG）
- Web Storage：存档（`TheRansomNote.saves`，含旧键自动迁移）
- Google Fonts（在线加载，离线自动回退）

---

## 🧪 开发测试

```bash
node --check app.js     # 语法检查
node smoke.test.js      # 冒烟测试（生成、对齐、墨色、混沌、种子确定性、存档迁移、快捷键等 13 项）
```

---

## 📜 License

MIT — 自由使用、修改、发布。
