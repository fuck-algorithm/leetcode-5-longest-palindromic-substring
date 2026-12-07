import { StepOperation } from '../types';

interface StepDescriptionProps {
  operation: StepOperation | null;
  narration: string | null;
}

const operationLabels: Record<StepOperation, string> = {
  init: '初始化',
  read: '读取',
  compare: '比较',
  move: '移动',
  match: '匹配',
  update: '更新',
  done: '完成',
};

export function StepDescription({ operation, narration }: StepDescriptionProps) {
  return (
    <section className="step-description" aria-live="polite">
      <div className="step-description-heading">
        <strong>执行说明</strong>
        {operation && <span className="operation-badge" data-operation={operation}>{operationLabels[operation]}</span>}
      </div>
      <p>{narration ?? '选择样例开始观察算法状态变化。'}</p>
    </section>
  );
}
