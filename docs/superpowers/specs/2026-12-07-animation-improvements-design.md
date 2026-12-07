# 算法演示动画完善设计

## 目标

在保留当前 LeetCode 5 演示站架构、算法和既有交互的前提下，补齐教学动画语义、稳定画布更新和画布优先布局，并清除紫色系视觉样式。

## 现状与差距

- `src/utils/d3Renderer.ts` 在每次绘制 DP/中心扩散帧时清空 SVG，节点没有稳定身份，不能追踪跨步骤变化。
- DP 网格依赖格和转移箭头含紫色；图例及状态色没有统一语义。
- `AnimationStep` 只有描述和高亮索引，缺少操作类型、教学解说与代码锚点。
- `src/App.css` 的三栏与大间距布局挤压主要画布。
- 算法和播放器已有完整快照序列，应继续由播放器重放，不在 UI 中重算算法。

## 决策

沿用当前 React + TypeScript + D3 应用，不重建脚手架。为每步增加必需的 `operation`、`narration`、`anchorIds`；算法构建阶段确定其值，并保持每步现有快照数据。渲染器初始化时只创建一次分层 SVG；数组字符和 DP 单元格以语义稳定 ID keyed join，使用有界过渡更新节点属性，退出元素以安全结束回调移除。图例和教学文本固定位置、跨帧持续渲染。采用绿色/琥珀/红色/中性色语义状态，彻底去除紫色。

将布局收敛为紧凑标题和输入/算法选择栏、画布主区域、右侧代码/步骤信息栏及单行底部控制区；小屏下适配代码栏下移，避免大留白。

## 文件边界

- `src/types/index.ts`：步骤操作枚举、步骤语义字段。
- `src/algorithms/dp.ts`、`src/algorithms/centerExpansion.ts`：生成有区别、可读且与算法动作一致的步骤说明与锚点。
- `src/utils/d3Renderer.ts`：固定图层和 keyed join；DP 网格和字符串节点复用；支持 reduced motion；无整屏清空更新。
- `src/components/VisualizationCanvas.tsx`、`src/components/StepDescription.tsx`、`src/components/DebugCodePanel.tsx`：提供步骤语义展示和绑定高亮。
- `src/App.css`：语义色与紧凑画布优先布局。
- `src/__tests__/animation.test.ts` 及新的算法步骤测试：检查语义字段、ID/帧稳定性、结果一致性。

## 验证策略

先新增失败测试，确认两种算法每个步骤有有效 operation/narration/anchorIds、步骤解说不会空缺、终态结果正确、跨帧结构 ID 稳定；再实现。随后运行 `npm test`、`npm run lint`、`npm run build`。当前 package scripts 没有覆盖率、Playwright 或 QA guard，不能据此宣称对应技能验收门禁已通过。

## Self-review

- 覆盖目标：动画语义、渲染稳定、配色、布局、代码联动与测试均有明确落点。
- YAGNI：不加入新渲染框架、算法解法、依赖或模板目录迁移。
- 代码库一致：继续复用现有 executor 快照、React 组件及 D3 renderer。
- 接口明确：步骤字段成为必需契约；渲染分层按稳定数据 ID 更新。
- 测试策略：先写步骤契约和结果回归测试，再实现并运行现有全量验证。
- 占位符扫描：无 TBD、TODO 或待用户决策项。
