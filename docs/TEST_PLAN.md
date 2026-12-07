# 测试计划

## 单元测试

Vitest 测算法步骤语义、DP 快照、输入约束和不更新非法输入、语言映射锚点、速度/语言偏好解析、GitHub Star TTL 与失败回退、画布缩放变换。运行 `npm run test:coverage`，门槛 lines/functions >=60%、branches >=50%。

## Playwright（15 条必过）

运行 `npm run test:e2e`，实际 Chromium 验收首屏空间预算、步骤层、两种算法、样例/非法输入、四语言、键盘、拖动进度、播放暂停、reset、缩放、偏好持久化、reduced-motion、二维码 hover 与比例。完整用例编号见 `PLAYWRIGHT_CASES.md`；trace 与失败截图由 Playwright 在 `test-results/` 输出。

## 人工浏览器证据

1366×768 两算法首屏截图：`docs/evidence/center-expansion-1366x768.png` 与 `docs/evidence/dp-1366x768.png`。E2E-001 自动测量 1366×768 与 1920×1080 下的 chrome、画布卡片、SVG 高度比例及页面滚动。

## 全量工程验证

`npm run qa:guard && npm run lint && npm run build && npm run test:coverage && npm run test:e2e`。
