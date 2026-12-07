# 算法演示动画完善实施计划

> **执行要求：** 按步骤先测试后实现；每步完成后运行指定验证。任务列表使用 checkbox。

**目标：** 按 leetcode-skills 的 AC-023 与画布优先原则，完善最长回文子串演示动画的步骤语义、稳定渲染和紧凑布局。

**架构：** 用户输入由现有执行器生成不可变步骤快照，播放器继续按索引重放；扩充 `VisualizationStep` 统一的操作/解说/代码锚点契约；D3 renderer 按稳定 ID 更新已有 SVG 图层；React 层同步展示徽标、解说和代码行；CSS 将主视图空间优先分配给画布。复用现有 React、D3、Vitest，无新增依赖。

**技术栈：** React 18、TypeScript 5.6、D3 7、Vitest 2、Vite 5。

**风险：**
- DP 与中心扩散各自字段不同，语义映射可能误导代码行 → 用状态映射测试与人工抽查多种关键帧。
- 现有 renderer 在切帧时全量重绘，改为 D3 join 可能出现遗漏的旧元素 → 设置稳定 `data-*` ID、测试连续切帧后节点数与内容，并测试跳步。
- 现有页面组件布局与动画规范差距较大 → 只收紧外层及工作区核心规则，保留具体组件既有功能，运行 lint/build。

---

## Pre-Planning Analysis

**Feature:** LeetCode 5 动画可视化完善。  
**Scope:** 单个应用内的类型/算法快照、D3 渲染、展示层与布局，属于相关联的单一子系统。  
**Files Create:** `src/__tests__/stepSemantics.test.ts`、`docs/superpowers/specs/2026-12-07-animation-improvements-design.md`、本计划。  
**Files Modify:** `src/types/index.ts`、`src/algorithms/dp.ts`、`src/algorithms/centerExpansion.ts`、`src/utils/d3Renderer.ts`、`src/components/VisualizationCanvas.tsx`、`src/components/StepDescription.tsx`、`src/components/DebugCodePanel.tsx`、`src/App.css`。  
**Tasks:** 3。  
**Order:** 步骤契约与 RED 测试 → 算法语义和渲染层 → 教学 UI、布局及全量验证。  
**Risks:** renderer join 生命周期、步骤描述绑定代码行偏差、现有结构超出参考模板全部门禁能力。

### Task 1: 步骤契约与失败测试

**Depends on:** None  
**Files:**
- Modify: `src/types/index.ts:4-23`（基础步骤接口及 DP 子类型）
- Create: `src/__tests__/stepSemantics.test.ts`
- Modify: `src/__tests__/animation.test.ts`（仅追加测试时才修改）

- [ ] **Step 1: 扩展 AnimationStep — 强制每个算法步骤携带可展示语义**

`src/types/index.ts` 的 `AnimationStep` 增加 `operation` 字符串联合（`init | read | compare | move | match | update | done`）、`narration: string`、`anchorIds: string[]`；其余步骤类型保持现状。

- [ ] **Step 2: 创建语义契约测试 — 先暴露现有步骤缺少字段的问题**

测试调用两个 executor 对 `babad`、`cbbd` 和单字符输入生成步骤，断言所有步骤 `operation` 非空、`narration` 可读且不等于通用占位文案、`anchorIds` 非空且属于各算法代码锚点集合；断言终态答案正确，步骤号与总数连续。追加一个 DP 快照测试确认任意时刻 `dpTable` 是当步快照，不被后续计算篡改。

- [ ] **Step 3: 验证 RED 阶段 — 确认测试因缺少新契约而失败**

Run: `npm test -- --run src/__tests__/stepSemantics.test.ts`  
Expected:
  - Exit code: 非 0（测试新增后、实现前）
  - Output 包含步骤语义字段断言失败，不是测试加载错误

---

### Task 2: 算法语义与 keyed D3 renderer

**Depends on:** Task 1  
**Files:**
- Modify: `src/algorithms/dp.ts:3-237`
- Modify: `src/algorithms/centerExpansion.ts:3-303`
- Modify: `src/utils/d3Renderer.ts:4-506`
- Test: `src/__tests__/stepSemantics.test.ts`

- [ ] **Step 1: 为 DP 执行器添加语义映射 — 让每个快照对应唯一的可读动作**

在 `createStep` 里按步骤事件生成稳定操作类型、动作+对象+原因/结果解说与代码锚点。按照状态区分初始化、检查/比较、单元格写入、最长答案更新和结束；同一个 `description` 允许作为 narration 的有意义补充，但不可使用“处理中/继续”。代码锚点使用 DebugCodePanel 已有 ID：`init-dp`、`set-len1`、`check-char-neq`、`transfer`、`check-update`、`update-start`、`return` 等。

- [ ] **Step 2: 为中心扩散执行器添加语义映射 — 解释中心比较、移动与答案更新**

在 `createStep` 里按 `detailedState` 映射语义字段；锚点绑定 `loop-center`、`expand-odd`、`expand-even`、`while-cond1`、`while-cond2`、`expand-left`、`expand-right`、`update-start`、`update-end`、`return`。边界及初始状态不得被误报为字符比较。

- [ ] **Step 3: 重构 D3Renderer.initialize 与 layer — 初始化一次并保留稳定图层**

创建 `.layer-grid`、`.layer-edges`、`.layer-nodes`、`.layer-arrows`、`.layer-labels`，以及 defs marker。`renderDPTable` 与 `renderCenterExpansion` 均更新对应 layer，不调用 clear；单元 ID 使用 `cell-i-j`，字符 ID 使用 `char-i`，中心进度使用 `center-single-i` / `center-double-i`。每次更新先 interrupt 命名过渡，reduced-motion 时 duration 为 0。

- [ ] **Step 4: 更新节点 data join — 让当前焦点、已访问与结果保持轨迹**

用 D3 `.data(data, d => d.id).join(enter, update, exit)`。enter 创建结构，update 只改属性和文本，exit 在命名过渡 `end` 回调内移除并允许同 ID 回归时中断 exit。所有 DP 转移箭头用绿色/中性色，并标注“依赖 dp[i+1][j-1]”；状态不再使用紫色。固定 SVG 图例持续可见。

- [ ] **Step 5: 验证算法与渲染 — 确认结果、步骤字段及 TypeScript 正常**

Run: `npm test -- --run src/__tests__/stepSemantics.test.ts src/__tests__/algorithm.test.ts src/__tests__/dp.test.ts src/__tests__/centerExpansion.test.ts && npm run build`  
Expected:
  - Exit code: 0
  - Output 包含 Vitest 全部通过，build 成功，无 TypeScript 错误

---

### Task 3: 教学层、代码联动与画布布局

**Depends on:** Task 2  
**Files:**
- Modify: `src/components/VisualizationCanvas.tsx:5-41`
- Modify: `src/components/StepDescription.tsx:1-12`
- Modify: `src/components/DebugCodePanel.tsx:284-353`
- Modify: `src/App.css:1-700`
- Test: `src/__tests__/stepSemantics.test.ts`

- [ ] **Step 1: 展示操作徽标与解说 — 使步骤教学信息常驻可读**

`StepDescription` 接受 `operation`、`narration`、description 和 step number，显示 operation 语义标签与 narration；保留 description 作为详细补充，不增加行高大于 2 行的布局。

- [ ] **Step 2: 按 anchorIds 联动代码 — 让当前步骤突出正确代码行**

DebugCodePanel 使用当前 step 的 `anchorIds` 定位主高亮代码行。删除通过算法状态自行猜测主执行行的逻辑；关键变量旁注保留。非锚点步骤不得显示伪造的行号焦点。

- [ ] **Step 3: 紧凑化根布局与工作区 — 将首屏优先留给 SVG 画布**

修改 CSS：顶部栏收至 44–52px、单行标题；输入/算法选择栏单行紧凑；主区按 `minmax(0, 1fr) clamp(320px, 24vw, 400px)` 排列并 `min-height:0`；画布 SVG 宽高 100%；底部控制单行；页面外层 padding/gap 只用 4/8/12/16px；窄屏代码栏下移并限制高度。清除全文件紫色系颜色值，保留已有绿色、琥珀、红色语义。

- [ ] **Step 4: 验证步骤切换展示 — 保证徽标、解说与代码行同步更新**

增加/扩充单测检查 operation 标签映射有定义，anchorIds 能解析到对应的代码行 ID；在浏览器不可用的当前测试配置中，通过组件纯映射单测覆盖绑定逻辑。

- [ ] **Step 5: 执行全量项目验证 — 确认当前仓库可构建并维持原有算法**

Run: `npm test -- --run && npm run lint && npm run build`  
Expected:
  - Exit code: 0
  - Output 包含 Vitest 全部通过、ESLint 无错误、Vite build 成功

- [ ] **Step 6: 检查阻塞门禁与最终验收状态 — 不把缺失工具描述为通过**

Run: `node -e "const p=require('./package.json'); console.log(JSON.stringify({scripts:p.scripts,playwright:!!p.devDependencies?.['@playwright/test'],coverage:!!p.devDependencies?.['@vitest/coverage-v8']},null,2))" && git status --short`  
Expected:
  - Exit code: 0
  - 明确记录 Playwright、coverage、qa:guard 如未配置则无法满足技能完整 B1-B7；对当前实际执行的 lint/type-check/build/unit tests 给出结果
