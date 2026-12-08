import { CenterExpansionDetailedState, CenterExpansionStep, StepOperation } from '../types';

export class CenterExpansionExecutor {
  execute(input: string): CenterExpansionStep[] {
    const n = input.length;
    if (n === 0) return [];

    const steps: CenterExpansionStep[] = [];
    let longestStart = 0;
    let longestEnd = 0;

    // 步骤1：算法开始，初始化
    steps.push(this.createStep(
      input, -1, 'single', -1, -1,
      'init', longestStart, longestEnd,
      `算法开始：字符串 "${input}" 长度为 ${n}，将遍历所有可能的中心点`,
      0, n - 1
    ));

    // 遍历所有可能的中心
    for (let center = 0; center < n; center++) {
      // 单字符中心 expand(s, i, i)
      this.expandFromCenter(
        input, center, center, 'single', steps,
        longestStart, longestEnd, (s, e) => { longestStart = s; longestEnd = e; }
      );

      // 双字符中心 expand(s, i, i+1)
      if (center < n - 1) {
        this.expandFromCenter(
          input, center, center + 1, 'double', steps,
          longestStart, longestEnd, (s, e) => { longestStart = s; longestEnd = e; }
        );
      }
    }

    // 最终步骤：算法结束
    steps.push(this.createStep(
      input, -1, 'single', longestStart, longestEnd,
      'complete', longestStart, longestEnd,
      `算法结束！最长回文子串是 "${input.slice(longestStart, longestEnd + 1)}"，长度为 ${longestEnd - longestStart + 1}`,
      longestStart, longestEnd
    ));

    // 更新所有步骤的 totalSteps 和 stepNumber
    const totalSteps = steps.length;
    steps.forEach((step, idx) => {
      step.stepNumber = idx + 1;
      step.totalSteps = totalSteps;
    });

    return steps;
  }

  private expandFromCenter(
    input: string,
    initLeft: number,
    initRight: number,
    centerType: 'single' | 'double',
    steps: CenterExpansionStep[],
    longestStart: number,
    longestEnd: number,
    updateLongest: (start: number, end: number) => void
  ): void {
    const n = input.length;
    const centerIndex = initLeft;
    
    let left = initLeft;
    let right = initRight;

    // 步骤：开始处理新的中心点
    steps.push(this.createStep(
      input, centerIndex, centerType, left, right,
      'select-center', longestStart, longestEnd,
      centerType === 'single'
        ? `选择中心点 i=${centerIndex}，调用 expand(s, ${left}, ${right})，以 "${input[left]}" 为中心`
        : `选择中心点 i=${centerIndex}，调用 expand(s, ${left}, ${right})，以 "${input[left]}${input[right]}" 为中心`,
      left, right
    ));

    // 步骤：初始化左右指针
    steps.push(this.createStep(
      input, centerIndex, centerType, left, right,
      'init-pointers', longestStart, longestEnd,
      `初始化指针：left=${left}, right=${right}`,
      left, right
    ));

    // 步骤：检查初始中心是否匹配
    const initialMatched = input[left] === input[right];
    
    steps.push(this.createStep(
      input, centerIndex, centerType, left, right,
      'comparing', longestStart, longestEnd,
      `比较 s[${left}]="${input[left]}" 和 s[${right}]="${input[right]}"`,
      left, right
    ));

    if (!initialMatched) {
      // 双字符中心不匹配，直接结束
      steps.push(this.createStep(
        input, centerIndex, centerType, left, right,
        'mismatched', longestStart, longestEnd,
        `s[${left}]="${input[left]}" ≠ s[${right}]="${input[right]}"，不匹配，结束此中心的扩展`,
        left, right
      ));
      return;
    }

    // 初始中心匹配
    steps.push(this.createStep(
      input, centerIndex, centerType, left, right,
      'matched', longestStart, longestEnd,
      centerType === 'single'
        ? `s[${left}]="${input[left]}" 单字符，一定是回文`
        : `s[${left}]="${input[left]}" = s[${right}]="${input[right]}"，匹配！`,
      left, right
    ));

    // 检查是否需要更新最长回文
    const currentLen = right - left + 1;
    const longestLen = longestEnd - longestStart + 1;
    
    if (currentLen > longestLen) {
      // 更新最长回文
      steps.push(this.createStep(
        input, centerIndex, centerType, left, right,
        'update-longest', left, right,
        `发现更长回文 "${input.slice(left, right + 1)}"（长度 ${currentLen} > ${longestLen}），更新最长回文`,
        left, right
      ));
      longestStart = left;
      longestEnd = right;
      updateLongest(left, right);
    }

    // 向两边扩展
    let expandCount = 0;
    while (true) {
      const newLeft = left - 1;
      const newRight = right + 1;
      
      // 步骤：准备扩展
      steps.push(this.createStep(
        input, centerIndex, centerType, left, right,
        'prepare-expand', longestStart, longestEnd,
        `准备向两边扩展：left=${left}→${newLeft}, right=${right}→${newRight}`,
        left, right
      ));

      // 检查边界
      if (newLeft < 0) {
        steps.push(this.createStep(
          input, centerIndex, centerType, left, right,
          'boundary', longestStart, longestEnd,
          `left=${newLeft} < 0，到达左边界，停止扩展`,
          left, right
        ));
        break;
      }
      
      if (newRight >= n) {
        steps.push(this.createStep(
          input, centerIndex, centerType, left, right,
          'boundary', longestStart, longestEnd,
          `right=${newRight} >= ${n}，到达右边界，停止扩展`,
          left, right
        ));
        break;
      }

      // 更新指针
      left = newLeft;
      right = newRight;
      expandCount++;

      // 步骤：移动指针
      steps.push(this.createStep(
        input, centerIndex, centerType, left, right,
        'move-pointers', longestStart, longestEnd,
        `第 ${expandCount} 次扩展：移动指针到 left=${left}, right=${right}`,
        left, right
      ));

      // 步骤：比较字符
      steps.push(this.createStep(
        input, centerIndex, centerType, left, right,
        'comparing', longestStart, longestEnd,
        `比较 s[${left}]="${input[left]}" 和 s[${right}]="${input[right]}"`,
        left, right
      ));

      const matched = input[left] === input[right];

      if (matched) {
        steps.push(this.createStep(
          input, centerIndex, centerType, left, right,
          'matched', longestStart, longestEnd,
          `s[${left}]="${input[left]}" = s[${right}]="${input[right]}"，匹配！回文扩展为 "${input.slice(left, right + 1)}"`,
          left, right
        ));

        // 检查是否需要更新最长回文
        const newLen = right - left + 1;
        const currentLongestLen = longestEnd - longestStart + 1;
        
        if (newLen > currentLongestLen) {
          steps.push(this.createStep(
            input, centerIndex, centerType, left, right,
            'update-longest', left, right,
            `发现更长回文 "${input.slice(left, right + 1)}"（长度 ${newLen} > ${currentLongestLen}），更新最长回文`,
            left, right
          ));
          longestStart = left;
          longestEnd = right;
          updateLongest(left, right);
        }
      } else {
        steps.push(this.createStep(
          input, centerIndex, centerType, left, right,
          'mismatched', longestStart, longestEnd,
          `s[${left}]="${input[left]}" ≠ s[${right}]="${input[right]}"，不匹配，停止扩展`,
          left, right
        ));
        break;
      }
    }

    // 步骤：此中心扩展结束
    const finalLeft = Math.max(0, left);
    const finalRight = Math.min(n - 1, right);
    
    steps.push(this.createStep(
      input, centerIndex, centerType, finalLeft, finalRight,
      'center-complete', longestStart, longestEnd,
      `中心 ${centerIndex} (${centerType === 'single' ? '单字符' : '双字符'}) 扩展完成`,
      finalLeft, finalRight
    ));
  }

  private createStep(
    input: string,
    centerIndex: number,
    centerType: 'single' | 'double',
    left: number,
    right: number,
    state: 'init' | 'select-center' | 'init-pointers' | 'comparing' | 'matched' | 'mismatched' | 'prepare-expand' | 'move-pointers' | 'boundary' | 'update-longest' | 'center-complete' | 'complete',
    longestStart: number,
    longestEnd: number,
    description: string,
    highlightStart: number,
    highlightEnd: number
  ): CenterExpansionStep {
    const indices: number[] = [];
    for (let k = Math.max(0, highlightStart); k <= Math.min(input.length - 1, highlightEnd); k++) {
      indices.push(k);
    }

    // 映射新状态到原有类型系统
    let expandState: 'expanding' | 'matched' | 'mismatched' | 'boundary';
    switch (state) {
      case 'matched':
      case 'update-longest':
        expandState = 'matched';
        break;
      case 'mismatched':
        expandState = 'mismatched';
        break;
      case 'boundary':
        expandState = 'boundary';
        break;
      default:
        expandState = 'expanding';
    }

    const operationByState: Record<CenterExpansionDetailedState, StepOperation> = {
      init: 'init',
      'select-center': 'read',
      'init-pointers': 'init',
      comparing: 'compare',
      matched: 'match',
      mismatched: 'compare',
      'prepare-expand': 'read',
      'move-pointers': 'move',
      boundary: 'done',
      'update-longest': 'update',
      'center-complete': 'done',
      complete: 'done',
    };
    const operation = operationByState[state]!;
    const anchorByState: Record<CenterExpansionDetailedState, string> = {
      init: 'init-result',
      'select-center': 'loop-center',
      'init-pointers': 'expand-odd',
      comparing: 'while-cond2',
      matched: 'while-cond2',
      mismatched: 'while-cond2',
      'prepare-expand': 'while-cond1',
      'move-pointers': 'expand-left',
      boundary: 'while-cond1',
      'update-longest': 'update-start',
      'center-complete': 'max-len',
      complete: 'return',
    };

    return {
      type: 'center-expansion',
      stepNumber: 0, // 稍后更新
      totalSteps: 0, // 稍后更新
      operation,
      narration: this.createNarration(input, centerIndex, centerType, left, right, state, longestStart, longestEnd, description),
      anchorIds: [state === 'init-pointers' && centerType === 'double' ? 'expand-even' : anchorByState[state]!],
      description,
      highlightedIndices: indices,
      currentLongestPalindrome: {
        start: longestStart,
        end: longestEnd,
        text: input.slice(longestStart, longestEnd + 1),
      },
      centerIndex: Math.max(0, centerIndex),
      centerType,
      leftPointer: Math.max(0, left),
      rightPointer: Math.min(input.length - 1, right),
      expandState,
      detailedState: state, // 保存详细状态用于UI展示
    };
  }

  private createNarration(
    input: string,
    centerIndex: number,
    centerType: 'single' | 'double',
    left: number,
    right: number,
    state: CenterExpansionDetailedState,
    longestStart: number,
    longestEnd: number,
    description: string,
  ): string {
    const center = centerType === 'single'
      ? `字符 ${centerIndex}「${input[centerIndex]}」`
      : `字符 ${centerIndex} 和 ${centerIndex + 1} 之间`;
    const candidate = input.slice(left, right + 1);
    const answer = input.slice(longestStart, longestEnd + 1);

    switch (state) {
      case 'init':
        return `先把每个字符及相邻字符之间都当作候选中心；回文一定会围绕其中一个中心对称，因此逐个检查就不会漏掉答案。`;
      case 'select-center':
        return `现在检查${center}；奇数长度回文围绕一个字符，偶数长度回文则围绕两个字符之间。`;
      case 'init-pointers':
        return `左右指针从${centerType === 'single' ? '同一个中心字符' : '中心两侧的相邻字符'}出发，接下来比较这段范围的两端。`;
      case 'comparing':
        return `比较位置 ${left} 的「${input[left]}」和位置 ${right} 的「${input[right]}」；只有两端相同，这段子串才可能是回文。`;
      case 'matched':
        return centerType === 'single' && left === right
          ? `「${input[left]}」只有一个字符，天然是回文；从它向外比较，才能找到更长的对称子串。`
          : `两端都是「${input[left]}」，所以「${candidate}」保持对称；可以继续检查更外侧的一对字符。`;
      case 'mismatched':
        return `位置 ${left} 的「${input[left]}」与位置 ${right} 的「${input[right]}」不相同；对称性已被破坏，这个中心不能再向外扩展。`;
      case 'prepare-expand':
        return `当前候选范围是「${candidate}」；下一步向左、向右各看一个字符，确认回文是否还能变长。`;
      case 'move-pointers':
        return `左右指针各向外移动一格，准备检查位置 ${left} 和 ${right}；这样每次只验证紧邻候选范围的新字符。`;
      case 'boundary':
        return `再向外会越过字符串边界，已经没有成对字符可比较；因此以${center}为中心的搜索到此结束。`;
      case 'update-longest':
        return `「${candidate}」长度为 ${candidate.length}，比之前保存的结果更长；把它记为当前最长答案「${candidate}」。`;
      case 'center-complete':
        return `以${center}为中心的扩展已经停止；当前全局最长回文仍是「${answer}」，接下来换下一个中心继续寻找更长答案。`;
      case 'complete':
        return `所有奇数和偶数中心都检查完了；最长回文子串是「${answer}」，长度为 ${answer.length}。`;
      default:
        return description;
    }
  }

  getAlgorithmName(): string {
    return '中心扩散';
  }

  getAlgorithmType(): 'center-expansion' {
    return 'center-expansion';
  }
}
