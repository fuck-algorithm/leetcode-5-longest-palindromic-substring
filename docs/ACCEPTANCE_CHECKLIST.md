# 验收检查清单（Round 2）

| AC | 项目 | 状态 | 证据/遗留 |
| --- | --- | --- | --- |
| AC-001 | TypeScript + React + D3 | PASS | build + D3 canvas |
| AC-002 | 单屏、画布优先空间预算 | PASS | E2E-001：1366×768 测量、无页面滚动 |
| AC-003 | 题目标题与链接 | PASS | 页面 title link |
| AC-004 | Hot 100 返回链接 | PASS | header Hot 100 |
| AC-005 | GitHub Star API + IndexedDB 一小时缓存/回退 | PASS | `githubStars.test.ts`；IndexedDB adapter；API 失败回退旧值 |
| AC-006 | 输入、样例、随机合法输入 | PASS | Playwright E2E-004/006 |
| AC-007 | 非法输入不更新动画 | PASS | unit `inputController` + E2E-005 |
| AC-008 | Java/Python/Go/JavaScript | PASS | `codeLanguages.test.ts` + E2E-006 |
| AC-009 | 默认 Java 与语言偏好 | PASS | 偏好 hook + localStorage；E2E 验证四语言 |
| AC-010 | 当前代码行与变量旁注 | PASS | anchor ID 映射 + E2E-006 |
| AC-011 | 画布平移缩放、居中 | PASS | pointer drag / wheel(ctrl) / controls；zoom 单测与 E2E-011 |
| AC-012 | 状态和数据流可视化 | PASS | 字符/DP 节点与 DP 依赖箭头，E2E-003 |
| AC-013 | operation、narration、固定图例、指标 | PASS | step 单测 + E2E-002/003 |
| AC-014 | 稳定 keyed join、清理和 reduced motion | PASS | renderer 分层 join；E2E-014 |
| AC-015 | 锚点代码联动 | PASS | 统一语义 ID 映射；E2E-006 |
| AC-016 | reduced-motion 信息完整 | PASS | CSS + JS 时长归零；E2E-014 |
| AC-017 | 控制、快捷键、进度条 | PASS | E2E-007~011 |
| AC-018 | 播放速度持久化 | PASS | preference hook + E2E-012 |
| AC-019 | 多算法视图切换重置 | PASS | route switch + E2E-013 |
| AC-020 | 社群二维码悬浮球及比例 | PASS | 使用真实资源 `public/assets/qrcode-community.png`；E2E-015 |
| AC-021 | Pages 工作流 | PASS（待远端成功） | `.github/workflows/deploy.yml` 含门禁及 deploy-pages |
| AC-022 | 测试覆盖率门槛 | PASS | coverage 98.11% lines / 78.94% functions / 90.41% branches |
| AC-023 | 教学动画规范 | PASS（E2E 证据范围内） | 步骤契约、keyed join、图例、reduced-motion，15/15 E2E |

## 限制

- Playwright 自动测布局基线 1366×768；1920×1080 尚无自动化比例断言。
- 尚未做 1x 全程录屏、3x 全程录屏、相邻帧图像叠加位置分析；页面交互和 reduced-motion 已由 E2E 覆盖。
- 远端 Pages 部署须等 GitHub Actions 完成后更新最终状态。
