# 动画规格：LeetCode 5 最长回文子串

## 数据结构与算法

两种方案共享输入字符串的固定水平字符轴；动态规划方案额外绘制上三角 DP 表。动画序列由 `DPAlgorithmExecutor` 与 `CenterExpansionExecutor` 在输入变更时预先计算，播放器只按索引展示快照，不在渲染阶段重新运行算法。

## 可观察状态

| 方案 | 主结构 | 辅助状态 | 稳定 ID 规则 | 语义代码锚点 |
| --- | --- | --- | --- | --- |
| 动态规划 | 字符串索引、上三角 DP 单元格 | 当前最长回文区间、当前单元格 | `char-{index}`、`cell-{i}-{j}` | `init-dp`、`set-len1`、`check-char-neq`、`transfer`、`check-update`、`update-start`、`return` |
| 中心扩散 | 字符串索引 | 当前中心类型、左右指针、已知最长回文 | `char-{index}`、`center-single-{index}`、`center-double-{index}` | `loop-center`、`expand-odd`、`expand-even`、`while-cond1`、`while-cond2`、`expand-left`、`expand-right`、`update-start`、`update-end`、`return` |

字符主轴按 `x = centeredOrigin + index × pitch` 计算，Y 坐标固定；DP 单元格按 `x = gridOrigin + j × cell`、`y = gridTop + i × cell` 计算。步进不重排或重新随机布局。

## 步骤语义

每一快照有一个 `operation`、一句 `narration` 和至少一个 `anchorIds`。操作包括 `init`（初始化）、`read`（读取中心/状态）、`compare`（字符或边界比较）、`move`（指针外扩）、`match`（匹配）、`update`（写 DP/更新答案）及 `done`（搜索完成）。DP 焦点为当前上三角单元格；中心扩散焦点最多为左右两个比较字符。最终最长回文持续显示为结果区域。DP 递推说明需区分短子串基例与一般转移：长度 2/3 时内部为空或单字符，长度更长时才查询内部 DP 格。

## 状态与图例

图例固定为“当前焦点”琥珀、“比较中”琥珀、“已检查”浅绿、“当前答案”深绿。未计算/未处理使用低饱和灰绿；字符不匹配使用红色并配合 `×` 或说明文字。颜色不是唯一信息：字符索引 badge、单元格 `? / ✓ / ×` 和当前焦点描边共同表达状态。页面无紫色系颜色。

## 画布图层与更新

画布初始化后建立 `.layer-grid`、`.layer-arrows`、`.layer-nodes`、`.layer-labels`、`.layer-legend`。节点和标签以稳定 ID 进行 D3 keyed join；新增元素淡入，位置/状态更新复用 DOM，退出元素通过命名过渡 `end` 回调删除，同 ID 再现时中断退出。DP 状态转移关系在描述文案中明确解释依赖单元格。步骤徽标、解说、图例与答案信息持续可读。

## 动效与无障碍

常规位置/透明度过渡约 140–180ms，短于播放器一步的停留时间；切换新帧先中断同名过渡。`prefers-reduced-motion: reduce` 时 D3 过渡时长为 0，CSS 动画/过渡关闭，内容及语义仍更新。

## 验证状态（2026-12-08）

- 单元测试覆盖：操作字段、按状态生成的因果解说、重复字符/边界输入下相邻步骤不复读、单条解说不超过 120 字、代码锚点、步骤编号、终态结果、DP 快照隔离；`stepSemantics.test.ts` 对失配、中心类型、内部格与外层格的指代有专门断言。
- Playwright 验证：15/15 用例通过，覆盖首屏教学层、DP 步进解说、四语言代码高亮、布局、键盘/进度、reduced-motion 与外链资源。
- `npm run qa:full` 通过；本轮覆盖率 lines 97.19%、branches 90.14%、functions 80.95%。
- 本文记录项目动画约定与本地回归，不等同于对全部 AC-001～AC-023、独立缺陷审查和 B1-B7 的整体验收结论。
