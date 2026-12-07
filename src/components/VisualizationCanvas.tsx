import { useEffect, useRef, useState } from 'react';
import { VisualizationStep } from '../types';
import { D3Renderer } from '../utils/d3Renderer';
import { StepDescription } from './StepDescription';
import { getZoomTransform, ZoomTransform } from '../utils/canvasZoom';

interface VisualizationCanvasProps {
  step: VisualizationStep | null;
  input: string;
}

export function VisualizationCanvas({ step, input }: VisualizationCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const rendererRef = useRef<D3Renderer | null>(null);
  const [size, setSize] = useState({ width: 800, height: 500 });
  const [zoom, setZoom] = useState<ZoomTransform>({ x: 0, y: 0, scale: 1 });
  const dragRef = useRef<{ x: number; y: number; originX: number; originY: number } | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const observer = new ResizeObserver(entries => {
      const entry = entries[0];
      if (entry) setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!svgRef.current) return;
    const renderer = new D3Renderer();
    renderer.initialize(svgRef.current, 800, 500);
    rendererRef.current = renderer;
    return () => renderer.clear();
  }, []);

  useEffect(() => rendererRef.current?.resize(size.width, size.height), [size]);

  useEffect(() => {
    if (!rendererRef.current || !step) return;
    if (step.type === 'dp') rendererRef.current.renderDPTable(step, input);
    else rendererRef.current.renderCenterExpansion(step, input);
  }, [step, input, size]);

  const handleWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    const rect = event.currentTarget.getBoundingClientRect();
    setZoom(current => getZoomTransform(current, current.scale * (event.deltaY < 0 ? 1.12 : 0.89), { x: event.clientX - rect.left, y: event.clientY - rect.top }));
  };
  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = { x: event.clientX, y: event.clientY, originX: zoom.x, originY: zoom.y };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current) setZoom(current => ({ ...current, x: dragRef.current!.originX + event.clientX - dragRef.current!.x, y: dragRef.current!.originY + event.clientY - dragRef.current!.y }));
  };

  return (
    <section className="visualization-area" aria-label="算法动画画布">
      <div className="canvas-heading">
        <span>{step?.type === 'dp' ? '动态规划状态表' : '中心扩散过程'}</span>
        {step && <span className="operation-badge" data-operation={step.operation}>{step.operation}</span>}
      </div>
      <div className="viz-canvas" ref={hostRef} onWheel={handleWheel} onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={() => { dragRef.current = null; }} onPointerCancel={() => { dragRef.current = null; }}>
        <svg ref={svgRef} className="canvas-svg" style={{ transform: `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.scale})`, transformOrigin: '0 0' }} />
        <div className="canvas-zoom-controls" onPointerDown={event => event.stopPropagation()}>
          <button aria-label="放大画布" onClick={() => setZoom(current => getZoomTransform(current, current.scale * 1.2, { x: size.width / 2, y: size.height / 2 }))}>＋</button>
          <button aria-label="缩小画布" onClick={() => setZoom(current => getZoomTransform(current, current.scale / 1.2, { x: size.width / 2, y: size.height / 2 }))}>−</button>
          <button aria-label="重置画布缩放" onClick={() => setZoom({ x: 0, y: 0, scale: 1 })}>{Math.round(zoom.scale * 100)}%</button>
        </div>
      </div>
      <StepDescription operation={step?.operation ?? null} narration={step?.narration ?? null} />
    </section>
  );
}
