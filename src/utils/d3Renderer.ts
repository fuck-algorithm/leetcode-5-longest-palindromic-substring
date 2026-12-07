import * as d3 from 'd3';
import { CenterExpansionStep, DPAnimationStep } from '../types';

type CellDatum = { id: string; x: number; y: number; label: string; status: string; badge: string };
type TextDatum = { id: string; x: number; y: number; text: string; className?: string };

const palette = {
  idle: { fill: '#e8efed', stroke: '#8ba39d', text: '#20332e' },
  current: { fill: '#f3c969', stroke: '#ad7610', text: '#352708' },
  compare: { fill: '#f3c969', stroke: '#ad7610', text: '#352708' },
  visited: { fill: '#b7ddd0', stroke: '#5c9a84', text: '#20332e' },
  done: { fill: '#31866b', stroke: '#17634d', text: '#fff' },
  error: { fill: '#e9b0a7', stroke: '#b74b3d', text: '#4c211b' },
};

export class D3Renderer {
  private svg: d3.Selection<SVGElement, unknown, null, undefined> | null = null;
  private width = 0;
  private height = 0;
  private reducedMotion = false;

  initialize(container: SVGElement, width: number, height: number): void {
    this.svg = d3.select(container);
    this.width = width;
    this.height = height;
    this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    this.svg.attr('viewBox', `0 0 ${width} ${height}`).attr('role', 'img');
    const defs = this.svg.append('defs');
    defs.append('marker').attr('id', 'arrow-head').attr('viewBox', '0 0 10 10').attr('refX', 8).attr('refY', 5).attr('markerWidth', 5).attr('markerHeight', 5).attr('orient', 'auto')
      .append('path').attr('d', 'M 0 0 L 10 5 L 0 10 z').attr('fill', '#31866b');
    this.svg.append('g').attr('class', 'layer-grid');
    this.svg.append('g').attr('class', 'layer-arrows');
    this.svg.append('g').attr('class', 'layer-nodes');
    this.svg.append('g').attr('class', 'layer-labels');
    this.svg.append('g').attr('class', 'layer-legend');
  }

  clear(): void {
    this.svg?.selectAll('.layer-grid,.layer-arrows,.layer-nodes,.layer-labels,.layer-legend').remove();
  }

  resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
    this.svg?.attr('viewBox', `0 0 ${width} ${height}`);
  }

  renderDPTable(step: DPAnimationStep, input: string): void {
    const svg = this.svg;
    if (!svg) return;
    const n = input.length;
    const cell = Math.max(18, Math.min(46, (this.width - 100) / Math.max(n, 1), (this.height - 120) / Math.max(n, 1)));
    const gridWidth = n * cell;
    const left = Math.max(36, (this.width - gridWidth) / 2);
    const top = Math.max(54, (this.height - gridWidth) / 2);
    const { row, col } = step.currentCell;
    const cells: CellDatum[] = [];
    for (let i = 0; i < n; i++) for (let j = i; j < n; j++) {
      const value = step.dpTable[i]?.[j];
      const isCurrent = row === i && col === j;
      const isAnswer = i >= step.currentLongestPalindrome.start && j <= step.currentLongestPalindrome.end;
      cells.push({
        id: `cell-${i}-${j}`, x: left + j * cell, y: top + i * cell,
        label: value === null || isCurrent ? '?' : value ? '✓' : '×',
        status: isCurrent ? 'current' : value === true && isAnswer ? 'done' : value === true ? 'visited' : value === false ? 'error' : 'idle',
        badge: `${i},${j}`,
      });
    }
    this.renderCells(cells, cell - 3);
    const dependencyExists = col - row >= 3 && input[row] === input[col];
    this.renderArrows(dependencyExists ? [{
      id: `dependency-${row}-${col}`,
      fromX: left + (col - 1) * cell + cell / 2,
      fromY: top + (row + 1) * cell + cell / 2,
      toX: left + col * cell + cell / 2,
      toY: top + row * cell + cell / 2,
      text: `依赖 dp[${row + 1}][${col - 1}]`,
    }] : []);
    this.renderTexts([
      { id: 'formula', x: this.width / 2, y: 22, text: 'dp[i][j] = s[i] = s[j] 且内部子串为回文', className: 'canvas-title' },
      { id: 'answer', x: this.width / 2, y: this.height - 28, text: `当前最长回文: “${step.currentLongestPalindrome.text}” · 长度 ${step.currentLongestPalindrome.text.length}` },
    ]);
    this.renderLegend();
  }

  renderCenterExpansion(step: CenterExpansionStep, input: string): void {
    const n = input.length;
    if (!this.svg) return;
    const pitch = Math.min(64, (this.width - 80) / Math.max(1, n));
    const left = (this.width - pitch * n) / 2;
    const y = this.height * 0.48;
    const cells = input.split('').map((char, index): CellDatum => {
      const pointer = index === step.leftPointer || index === step.rightPointer;
      const inAnswer = index >= step.currentLongestPalindrome.start && index <= step.currentLongestPalindrome.end;
      return {
        id: `char-${index}`, x: left + pitch * index, y, label: char,
        status: pointer ? step.expandState === 'mismatched' ? 'error' : step.expandState === 'matched' ? 'compare' : 'current' : inAnswer ? 'done' : 'idle',
        badge: String(index),
      };
    });
    const arrows: TextDatum[] = [
      { id: 'left-pointer', x: left + pitch * step.leftPointer, y: y + 52, text: 'L', className: 'pointer-label' },
      { id: 'right-pointer', x: left + pitch * step.rightPointer, y: y + 52, text: 'R', className: 'pointer-label' },
    ];
    this.renderCells(cells, Math.min(44, pitch - 8));
    this.renderArrows([]);
    this.renderTexts([
      { id: 'center', x: this.width / 2, y: 24, text: `中心 i=${step.centerIndex} · ${step.centerType === 'single' ? '奇数中心' : '偶数中心'}`, className: 'canvas-title' },
      { id: 'range', x: this.width / 2, y: y + 88, text: `比较 s[${step.leftPointer}] 与 s[${step.rightPointer}] · 当前答案 “${step.currentLongestPalindrome.text}”` },
      ...arrows,
    ]);
    this.renderLegend();
  }

  private renderCells(data: CellDatum[], size: number): void {
    const layer = this.svg?.select<SVGGElement>('.layer-nodes');
    if (!layer) return;
    const nodes = layer.selectAll<SVGGElement, CellDatum>('g.canvas-cell').data(data, d => d.id).join(
      enter => {
        const group = enter.append('g').attr('class', 'canvas-cell').attr('data-node-id', d => d.id).attr('opacity', 0);
        group.append('rect').attr('rx', 6);
        group.append('text').attr('class', 'cell-value').attr('text-anchor', 'middle');
        group.append('text').attr('class', 'cell-badge').attr('text-anchor', 'middle');
        return group;
      },
      update => update.interrupt('exit').interrupt('move'),
      exit => exit.transition('exit').duration(this.reducedMotion ? 0 : 140).attr('opacity', 0).on('end', function () { d3.select(this).remove(); }),
    );
    nodes.transition('move').duration(this.reducedMotion ? 0 : 180).attr('opacity', 1).attr('transform', d => `translate(${d.x},${d.y})`);
    nodes.select('rect').attr('width', size).attr('height', size).attr('fill', d => palette[d.status as keyof typeof palette]?.fill ?? palette.idle.fill).attr('stroke', d => palette[d.status as keyof typeof palette]?.stroke ?? palette.idle.stroke).attr('stroke-width', d => d.status === 'current' || d.status === 'compare' ? 3 : 1.5);
    nodes.select('.cell-value').attr('x', size / 2).attr('y', size / 2 + 5).attr('fill', d => palette[d.status as keyof typeof palette]?.text ?? palette.idle.text).attr('font-size', Math.min(18, size * 0.45)).text(d => d.label);
    nodes.select('.cell-badge').attr('x', size / 2).attr('y', -4).attr('fill', '#64756f').attr('font-size', 9).text(d => d.badge);
  }

  private renderArrows(data: Array<{ id: string; fromX: number; fromY: number; toX: number; toY: number; text: string }>): void {
    const layer = this.svg?.select<SVGGElement>('.layer-arrows');
    if (!layer) return;
    const arrows = layer.selectAll<SVGGElement, typeof data[number]>('g.canvas-arrow').data(data, d => d.id).join(
      enter => {
        const group = enter.append('g').attr('class', 'canvas-arrow').attr('opacity', 0);
        group.append('line').attr('stroke', '#31866b').attr('stroke-width', 2).attr('marker-end', 'url(#arrow-head)');
        group.append('text').attr('text-anchor', 'middle').attr('font-size', 9).attr('fill', '#17634d');
        return group;
      },
      update => update.interrupt('exit'),
      exit => exit.transition('exit').duration(this.reducedMotion ? 0 : 100).attr('opacity', 0).on('end', function () { d3.select(this).remove(); }),
    );
    arrows.transition('move').duration(this.reducedMotion ? 0 : 160).attr('opacity', 1);
    arrows.select('line').attr('x1', d => d.fromX).attr('y1', d => d.fromY).attr('x2', d => d.toX).attr('y2', d => d.toY);
    arrows.select('text').attr('x', d => (d.fromX + d.toX) / 2).attr('y', d => (d.fromY + d.toY) / 2 - 5).text(d => d.text);
  }

  private renderTexts(data: TextDatum[]): void {
    const layer = this.svg?.select<SVGGElement>('.layer-labels');
    if (!layer) return;
    layer.selectAll<SVGTextElement, TextDatum>('text.canvas-label').data(data, d => d.id).join(
      enter => enter.append('text').attr('class', d => `canvas-label ${d.className ?? ''}`).attr('data-label-id', d => d.id).attr('opacity', 0).attr('text-anchor', 'middle'),
      update => update.interrupt('exit'),
      exit => exit.transition('exit').duration(this.reducedMotion ? 0 : 100).attr('opacity', 0).on('end', function () { d3.select(this).remove(); }),
    ).transition('move').duration(this.reducedMotion ? 0 : 160).attr('opacity', 1).attr('x', d => d.x).attr('y', d => d.y).text(d => d.text);
  }

  private renderLegend(): void {
    const layer = this.svg?.select<SVGGElement>('.layer-legend');
    if (!layer) return;
    const items = [
      { id: 'current', label: '当前焦点', color: palette.current.fill },
      { id: 'compare', label: '比较中', color: palette.compare.fill },
      { id: 'visited', label: '已检查', color: palette.visited.fill },
      { id: 'done', label: '当前答案', color: palette.done.fill },
    ];
    const item = layer.selectAll<SVGGElement, typeof items[number]>('g.legend-item').data(items, d => d.id).join(enter => {
      const group = enter.append('g').attr('class', 'legend-item');
      group.append('rect').attr('width', 10).attr('height', 10).attr('rx', 2);
      group.append('text').attr('x', 14).attr('y', 9).attr('font-size', 10);
      return group;
    });
    const start = Math.max(8, (this.width - items.length * 90) / 2);
    item.attr('transform', (_, index) => `translate(${start + index * 90},${this.height - 14})`);
    item.select('rect').attr('fill', d => d.color);
    item.select('text').text(d => d.label).attr('fill', '#52645e');
  }
}
