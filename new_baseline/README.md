# Vibe3D + Vibe2D 新基线（2026-12-01）

## 目录结构
- `vibe3d/`：Three.js + Anime.js v4 确定性无头 WebGL2 3D 渲染基座（主力 9:16 低模微像素零 Bloom LDR 预设 + 16:9 史诗逆光剪影预设），含代表作 `aimo_scene.js` 与 `leo_full_scene.js`（10 镜完整生平史诗，128.0 BPM 静音母版）。
  - 构建离线包：`npm install && npx esbuild engine.js --bundle --format=iife --global-name=Vibe3D --outfile=dist/engine.bundle.js`
- `vibe2d/`：HTML5/SVG 确定性矢量电影 2D 渲染基座（HyperFrames 思想 + Emil 物理缓动 + 完整科普破案闭环 + 题材定制 BGM 双向卡点），含 16:9 与 9:16 竖屏代表作 `bathydevius_9x16.html` 及 `bathydevius_music_96bpm.py`。
