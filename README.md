# 今日待办

一个可以在苹果设备上运行的轻量 To-do app。它是静态网页应用，不需要安装依赖，打开 `index.html` 就能用。

## 在苹果端使用

1. 把这个目录部署到 GitHub Pages、Netlify、Vercel 或任意静态服务器。
2. 在 iPhone / iPad 的 Safari 中打开页面。
3. 点分享按钮，选择“添加到主屏幕”。

数据会保存在当前设备的浏览器本地存储中。若通过 HTTPS 或本地服务器访问，应用还会注册缓存，方便离线打开。

## 本地预览

Windows 上可以双击 `start-server.bat`，然后访问：

```text
http://localhost:8000
```

同一 Wi-Fi 下的 iPhone / iPad 可以访问电脑局域网地址，例如：

```text
http://192.168.1.6:8000
```

## 线上部署

这是一个纯静态项目，部署时不需要构建命令。

- 发布目录：项目根目录
- 构建命令：留空
- 首页文件：`index.html`

推荐部署到 GitHub Pages 或 Netlify。部署成功后，在 iPhone / iPad Safari 打开线上 HTTPS 地址，再添加到主屏幕即可。
