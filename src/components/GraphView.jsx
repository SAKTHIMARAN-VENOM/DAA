import React, { useRef, useEffect, useState } from 'react';
import ForceGraph2D from 'react-force-graph-2d';

// A predefined beautiful color palette optimized for dark mode
const COLORS = [
  '#ef4444', // red
  '#3b82f6', // blue
  '#10b981', // green
  '#f59e0b', // amber
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#84cc16', // lime
  '#f97316', // orange
  '#6366f1', // indigo
];

export const GraphView = ({ graphData, colorAssignment, title }) => {
  const fgRef = useRef();
  const [dimensions, setDimensions] = useState({ width: 400, height: 300 });
  const containerRef = useRef();

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight
        });
      }
    };
    
    // Initial size
    handleResize();

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (fgRef.current && graphData.nodes.length > 0) {
      // Small timeout to allow nodes to settle, then zoom to fit
      setTimeout(() => {
        fgRef.current.zoomToFit(400, 20);
      }, 500);
    }
  }, [graphData]);

  // Format the graph data compatible with force-graph
  const data = {
    nodes: graphData.nodes.map(n => ({ 
      id: n.id, 
      colorIndex: colorAssignment ? colorAssignment[n.id] : -1 
    })),
    links: graphData.links.map(l => ({ 
      source: l.source, 
      target: l.target 
    }))
  };

  return (
    <div className="flex flex-col h-full w-full">
      {title && (
        <h3 className="text-center font-bold text-slate-200 mb-2 py-1 tracking-wider bg-slate-800/50 rounded-md">
          {title}
        </h3>
      )}
      <div 
        ref={containerRef} 
        className="flex-grow rounded-xl overflow-hidden glass shadow-inner relative"
        style={{ minHeight: '300px' }}
      >
        <ForceGraph2D
          ref={fgRef}
          width={dimensions.width}
          height={dimensions.height}
          graphData={data}
          nodeCanvasObject={(node, ctx, globalScale) => {
            const label = `${node.id}`;
            const fontSize = 14 / globalScale;
            ctx.font = `${fontSize}px Sans-Serif`;
            
            // Draw circle
            ctx.beginPath();
            ctx.arc(node.x, node.y, 6, 0, 2 * Math.PI, false);
            
            if (node.colorIndex === -1) {
              ctx.fillStyle = '#64748b'; // uncolored gray
            } else {
              ctx.fillStyle = COLORS[node.colorIndex % COLORS.length];
            }
            ctx.fill();
            
            // Draw outline
            ctx.lineWidth = 1;
            ctx.strokeStyle = '#0f172a';
            ctx.stroke();

            // Setup label text
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#ffffff';
            ctx.fillText(label, node.x, node.y);
          }}
          linkColor={() => 'rgba(255,255,255,0.2)'}
          linkWidth={1.5}
          backgroundColor="rgba(0,0,0,0)" // Transparent to show glassmorphism
        />
      </div>
    </div>
  );
};
