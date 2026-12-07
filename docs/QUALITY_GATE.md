# 质量门禁

## 命令

- `npm run qa:guard`
- `npm run lint`
- `npm run build`（包含 `tsc -b` 类型检查）
- `npm run test:coverage`
- `npm run test:e2e`

## 覆盖率口径

`test:coverage` 统计算法和纯逻辑模块：`src/algorithms/`、`canvasZoom`、语言映射、Star 缓存规则、输入控制、偏好解析、输入校验。DOM renderer、React hook 与 IndexedDB adapter 由 Playwright 覆盖；它们依赖浏览器 runtime，故不计入纯逻辑覆盖率门槛。最低门槛 lines/functions >=60%、branches >=50%。

## 本轮结果

2026-12-07 本地：28 项单测通过；lines 98.11%、branches 90.41%、functions 78.94%；15/15 Playwright 用例通过；lint、TypeScript build、qa:guard 通过。E2E 使用独立高位端口 54281 和单 worker，避免同机其他 Vite 服务端口冲突。
