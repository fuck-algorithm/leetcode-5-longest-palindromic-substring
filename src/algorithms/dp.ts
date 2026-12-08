import { DPAnimationStep, StepOperation } from '../types';

export class DPAlgorithmExecutor {
  execute(input: string): DPAnimationStep[] {
    const n = input.length;
    if (n === 0) return [];

    const steps: DPAnimationStep[] = [];
    // 用 null 表示"未计算"，true 表示"是回文"，false 表示"不是回文"
    const dp: (boolean | null)[][] = Array.from({ length: n }, () => Array(n).fill(null));
    let longestStart = 0;
    let longestEnd = 0;

    // 步骤1：算法开始
    steps.push(this.createStep(
      input, dp, -1, -1, 'checking', longestStart, longestEnd, [],
      `算法开始：创建 ${n}×${n} 的 DP 表格，dp[i][j] 表示 s[i..j] 是否为回文`
    ));

    // 步骤2：说明状态转移方程
    steps.push(this.createStep(
      input, dp, -1, -1, 'checking', longestStart, longestEnd, [],
      `状态转移方程：dp[i][j] = (s[i] == s[j]) && dp[i+1][j-1]`
    ));

    // 阶段1：初始化所有单字符（长度=1）
    steps.push(this.createStep(
      input, dp, -1, -1, 'checking', longestStart, longestEnd, [],
      `阶段1：初始化长度为1的子串（对角线），单字符一定是回文`
    ));

    for (let i = 0; i < n; i++) {
      // 步骤：选择单元格
      steps.push(this.createStep(
        input, dp, i, i, 'checking', longestStart, longestEnd, [i],
        `检查 dp[${i}][${i}]：子串 "${input[i]}" (位置 ${i})`
      ));

      // 步骤：设置值
      dp[i]![i] = true;
      steps.push(this.createStep(
        input, dp, i, i, 'palindrome', longestStart, longestEnd, [i],
        `dp[${i}][${i}] = true：单字符 "${input[i]}" 一定是回文`
      ));
    }

    // 阶段2：检查长度为2的子串
    if (n >= 2) {
      steps.push(this.createStep(
        input, dp, -1, -1, 'checking', longestStart, longestEnd, [],
        `阶段2：检查长度为2的子串，只需比较两个字符是否相同`
      ));

      for (let i = 0; i < n - 1; i++) {
        const j = i + 1;
        
        // 步骤：选择单元格
        steps.push(this.createStep(
          input, dp, i, j, 'checking', longestStart, longestEnd, [i, j],
          `检查 dp[${i}][${j}]：子串 "${input.slice(i, j + 1)}" (位置 ${i} 到 ${j})`
        ));

        // 步骤：比较字符
        steps.push(this.createStep(
          input, dp, i, j, 'checking', longestStart, longestEnd, [i, j],
          `比较 s[${i}]="${input[i]}" 和 s[${j}]="${input[j]}"`
        ));

        const isPalindrome = input[i] === input[j];
        dp[i]![j] = isPalindrome;

        if (isPalindrome) {
          steps.push(this.createStep(
            input, dp, i, j, 'palindrome', longestStart, longestEnd, [i, j],
            `s[${i}]="${input[i]}" = s[${j}]="${input[j]}"，匹配！dp[${i}][${j}] = true`
          ));

          if (1 > longestEnd - longestStart) {
            longestStart = i;
            longestEnd = j;
            steps.push(this.createStep(
              input, dp, i, j, 'palindrome', longestStart, longestEnd, [i, j],
              `发现更长回文 "${input.slice(i, j + 1)}"（长度 2），更新最长回文`
            ));
          }
        } else {
          steps.push(this.createStep(
            input, dp, i, j, 'not-palindrome', longestStart, longestEnd, [i, j],
            `s[${i}]="${input[i]}" ≠ s[${j}]="${input[j]}"，不匹配，dp[${i}][${j}] = false`
          ));
        }
      }
    }

    // 阶段3：检查长度>=3的子串
    if (n >= 3) {
      steps.push(this.createStep(
        input, dp, -1, -1, 'checking', longestStart, longestEnd, [],
        `阶段3：检查长度≥3的子串，需要首尾相同且内部是回文`
      ));

      for (let len = 3; len <= n; len++) {
        // 步骤：开始新长度
        steps.push(this.createStep(
          input, dp, -1, -1, 'checking', longestStart, longestEnd, [],
          `检查所有长度为 ${len} 的子串`
        ));

        for (let i = 0; i <= n - len; i++) {
          const j = i + len - 1;
          const indices: number[] = [];
          for (let k = i; k <= j; k++) indices.push(k);

          // 步骤：选择单元格
          steps.push(this.createStep(
            input, dp, i, j, 'checking', longestStart, longestEnd, indices,
            `检查 dp[${i}][${j}]：子串 "${input.slice(i, j + 1)}" (位置 ${i} 到 ${j})`
          ));

          // 步骤：检查首尾字符
          steps.push(this.createStep(
            input, dp, i, j, 'checking', longestStart, longestEnd, [i, j],
            `第一步：比较首尾字符 s[${i}]="${input[i]}" 和 s[${j}]="${input[j]}"`
          ));

          if (input[i] !== input[j]) {
            dp[i]![j] = false;
            steps.push(this.createStep(
              input, dp, i, j, 'not-palindrome', longestStart, longestEnd, indices,
              `s[${i}]="${input[i]}" ≠ s[${j}]="${input[j]}"，首尾不同，dp[${i}][${j}] = false`
            ));
            continue;
          }

          // 首尾相同，检查内部
          steps.push(this.createStep(
            input, dp, i, j, 'checking', longestStart, longestEnd, [i, j],
            `s[${i}]="${input[i]}" = s[${j}]="${input[j]}"，首尾相同！`
          ));

          // 步骤：查看内部子串
          const innerIndices: number[] = [];
          for (let k = i + 1; k <= j - 1; k++) innerIndices.push(k);
          
          steps.push(this.createStep(
            input, dp, i + 1, j - 1, 'checking', longestStart, longestEnd, innerIndices,
            `第二步：检查内部 dp[${i + 1}][${j - 1}]，即 "${input.slice(i + 1, j)}" 是否为回文`
          ));

          const innerIsPalindrome = dp[i + 1]![j - 1];
          
          steps.push(this.createStep(
            input, dp, i + 1, j - 1, innerIsPalindrome ? 'palindrome' : 'not-palindrome', 
            longestStart, longestEnd, innerIndices,
            `dp[${i + 1}][${j - 1}] = ${innerIsPalindrome}，内部${innerIsPalindrome ? '是' : '不是'}回文`
          ));

          const isPalindrome = innerIsPalindrome === true;
          dp[i]![j] = isPalindrome;

          if (isPalindrome) {
            steps.push(this.createStep(
              input, dp, i, j, 'palindrome', longestStart, longestEnd, indices,
              `首尾相同 + 内部是回文 → dp[${i}][${j}] = true`
            ));

            if (len - 1 > longestEnd - longestStart) {
              longestStart = i;
              longestEnd = j;
              steps.push(this.createStep(
                input, dp, i, j, 'palindrome', longestStart, longestEnd, indices,
                `发现更长回文 "${input.slice(i, j + 1)}"（长度 ${len}），更新最长回文`
              ));
            }
          } else {
            steps.push(this.createStep(
              input, dp, i, j, 'not-palindrome', longestStart, longestEnd, indices,
              `首尾相同但内部不是回文 → dp[${i}][${j}] = false`
            ));
          }
        }
      }
    }

    // 最终步骤：算法结束
    steps.push(this.createStep(
      input, dp, longestStart, longestEnd, 'palindrome', longestStart, longestEnd,
      Array.from({ length: longestEnd - longestStart + 1 }, (_, k) => longestStart + k),
      `算法结束！最长回文子串是 "${input.slice(longestStart, longestEnd + 1)}"，长度为 ${longestEnd - longestStart + 1}`
    ));

    // 更新所有步骤的 stepNumber 和 totalSteps
    const totalSteps = steps.length;
    for (let i = 0; i < steps.length; i++) {
      steps[i]!.stepNumber = i + 1;
      steps[i]!.totalSteps = totalSteps;
    }

    return steps;
  }

  private createStep(
    input: string,
    dp: (boolean | null)[][],
    row: number,
    col: number,
    cellState: 'checking' | 'palindrome' | 'not-palindrome',
    longestStart: number,
    longestEnd: number,
    highlightedIndices: number[],
    description: string
  ): DPAnimationStep {
    const operation: StepOperation = row < 0 && col < 0
      ? (description.startsWith('算法结束') ? 'done' : 'init')
      : description.includes('发现更长回文')
        ? 'update'
        : description.includes('比较') || description.includes('首尾')
          ? 'compare'
          : description.includes('= true') || description.includes('= false') || description.includes('状态转移')
            ? 'update'
            : 'read';
    const anchorIds = operation === 'done'
      ? ['return']
      : description.includes('发现更长回文')
        ? ['update-start']
        : description.includes('阶段') || description.includes('状态转移') || description.startsWith('算法开始')
          ? ['init-dp']
          : row === col
            ? ['set-len1']
            : (col - row + 1 >= 4 && input[row] === input[col] ? ['transfer'] : ['check-char-neq']);

    return {
      type: 'dp',
      stepNumber: 0, // 稍后更新
      totalSteps: 0, // 稍后更新
      operation,
      narration: this.createNarration(input, row, col, cellState, longestStart, longestEnd, description),
      anchorIds,
      description,
      highlightedIndices,
      currentLongestPalindrome: {
        start: longestStart,
        end: longestEnd,
        text: input.slice(longestStart, longestEnd + 1),
      },
      dpTable: dp.map(r => [...r]) as boolean[][],
      currentCell: { row: Math.max(0, row), col: Math.max(0, col) },
      cellState,
    };
  }

  private createNarration(
    input: string,
    row: number,
    col: number,
    cellState: 'checking' | 'palindrome' | 'not-palindrome',
    longestStart: number,
    longestEnd: number,
    description: string,
  ): string {
    const longest = input.slice(longestStart, longestEnd + 1);
    if (description.startsWith('算法开始')) {
      return `先为每个子串预留判断格；dp[i][j] 记录位置 i 到 j 是否对称，较长子串会复用更短子串的结果。`;
    }
    if (description.startsWith('状态转移方程')) {
      return `长度为 2 和 3 时，去掉两端后只剩空串或单字符，天然是回文，只需两端相同；更长子串还要查内部格是否为回文。`;
    }
    if (description.startsWith('阶段')) {
      return description.includes('长度为1')
        ? `先填表格对角线：单个字符正反相同，必定是回文，这是后续判断的最小基例。`
        : description.includes('长度为2')
          ? `长度为 2 时没有内部字符，只需比较左右两端；相同才是回文。`
          : `从长度为 3 的子串开始，回文必须同时满足两端相同、内部子串也是回文。`;
    }
    if (description.startsWith('检查所有长度')) {
      const length = Number(description.match(/长度为 (\d+)/)?.[1] ?? 0);
      return `现在统一检查长度为 ${length} 的子串；较短长度已经先算好，因此需要的内部状态可直接查表。`;
    }
    if (description.startsWith('算法结束')) {
      return `表格已完成，最长回文子串是「${longest}」，长度为 ${longest.length}；返回这段对应的原字符串。`;
    }
    if (row < 0 || col < 0) return description;

    const substring = input.slice(row, col + 1);
    const length = col - row + 1;
    const cell = `dp[${row}][${col}]`;
    if (description.includes('内部 dp[') && description.includes('是否为回文')) {
      const outerStart = row - 1;
      const outerEnd = col + 1;
      const inner = input.slice(row, col + 1);
      return `去掉外层两端「${input[outerStart]}」和「${input[outerEnd]}」后，内部子串是「${inner || '空串'}」；查 dp[${row}][${col}]，决定外层能否成为回文。`;
    }
    if (description.startsWith('检查 dp[')) {
      return `查看 ${cell}，它代表子串「${substring}」是否为回文；先确定这一个格子，再根据字符和内部状态填写。`;
    }
    if (description.startsWith('比较') || description.startsWith('第一步：比较')) {
      return `比较子串「${substring}」的两端「${input[row]}」和「${input[col]}」；若不同，${cell} 可直接判为 false。`;
    }
    if (description.includes('首尾不同') || description.includes('不匹配')) {
      return `子串「${substring}」两端字符不相同，无法左右对称；因此 ${cell} = false，不必再检查内部。`;
    }
    if (description.startsWith('dp[') && description.includes('内部')) {
      const innerIsPalindrome = cellState === 'palindrome';
      const outer = input.slice(row - 1, col + 2);
      return `当前格 ${cell} 对应的内部子串「${substring}」${innerIsPalindrome ? '是' : '不是'}回文；因此外层「${outer}」的内部条件为 ${innerIsPalindrome}。`;
    }
    if (description.includes('发现更长回文')) {
      return `确认「${substring}」是回文且比已保存答案更长；将它记录为当前最长结果，之后只在发现更长时替换。`;
    }
    if (description.includes('内部是回文，dp[')) {
      return `两端字符相同，且内部格已判为 true；所以 ${cell} = true，外层子串「${substring}」也是回文。`;
    }
    if (description.includes('首尾相同 + 内部是回文')) {
      return `「${substring}」的两端相同，且内部也已确认为回文；所以 ${cell} = true，整个子串也是回文。`;
    }
    if (description.includes('内部不是回文，dp[')) {
      return `两端字符相同，但内部格已判为 false；所以 ${cell} = false，外层子串「${substring}」仍不是回文。`;
    }
    if (description.includes('首尾相同但内部不是回文')) {
      return `虽然「${substring}」两端相同，但内部不是回文；所以 ${cell} = false，外层仍不对称。`;
    }
    if (row === col || length === 1) {
      return `位置 ${row} 的单字符「${input[row]}」天然是回文；将 ${cell} 设为 true，作为更长子串的基础。`;
    }
    if (description.includes('匹配！')) {
      return `子串「${substring}」的两端相同，${cell} 可记为 true；随后再比较它与当前最长答案的长度。`;
    }
    if (description.includes('不匹配')) {
      return `子串「${substring}」的两端不同，${cell} = false；回文必须从左右两边读起来相同。`;
    }
    if (description.includes('= true') || description.includes('= false')) {
      return `${cell} 已记为 ${description.includes('= true') ? 'true' : 'false'}，供后续更长子串查询；当前最长答案是「${longest}」。`;
    }
    return description;
  }

  getAlgorithmName(): string {
    return '动态规划';
  }

  getAlgorithmType(): 'dp' {
    return 'dp';
  }
}
