import { existsSync, readFileSync } from 'node:fs';

const requiredDocs = [
  'QUALITY_GATE.md', 'TEST_PLAN.md', 'ACCEPTANCE_CHECKLIST.md',
  'ACCEPTANCE_REPORT_TEMPLATE.md', 'PROGRESSIVE_DELIVERY.md',
  'PLAYWRIGHT_CASES.md', 'ANIMATION_SPEC.md',
];
const errors = [];
for (const file of requiredDocs) if (!existsSync(`docs/${file}`)) errors.push(`缺少 docs/${file}`);
if (!existsSync('public/assets/qrcode-community.png')) errors.push('缺少真实社群二维码 public/assets/qrcode-community.png');
if (!existsSync('tests/e2e/acceptance.spec.ts')) errors.push('缺少 Playwright 验收用例');
const check = readFileSync('src/types/index.ts', 'utf8');
for (const field of ['operation:', 'narration:', 'anchorIds:']) if (!check.includes(field)) errors.push(`步骤契约缺少 ${field}`);
const renderer = readFileSync('src/utils/d3Renderer.ts', 'utf8');
if (!renderer.includes('.data(data, d => d.id).join')) errors.push('renderer 未使用 keyed join');
if (renderer.includes('selectAll(\'*\').remove()') && (renderer.includes('renderDPTable') || renderer.includes('renderCenterExpansion'))) errors.push('渲染过程中存在全屏清空');
if (errors.length) {
  console.error(errors.map(error => `FAIL: ${error}`).join('\n'));
  process.exit(1);
}
console.log(`qa:guard PASS — ${requiredDocs.length} 文档、步骤语义、keyed join、二维码与 E2E 文件存在`);
