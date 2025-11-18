
import React, { useEffect, useState } from 'react';

// Let TypeScript know that mermaid exists on the window object
declare global {
  interface Window {
    mermaid: any;
  }
}

interface DiagramProps {
  diagramCode: string;
  id: string; // Unique ID for rendering
}

export const Diagram: React.FC<DiagramProps> = ({ diagramCode, id }) => {
  const [svgContent, setSvgContent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const render = async () => {
      try {
        // Reset state for re-renders
        setError(null);
        setSvgContent(null);
        
        const { svg } = await window.mermaid.render(id, diagramCode);
        setSvgContent(svg);

      } catch (e) {
        console.error('Mermaid render error:', e);
        setError('Failed to render diagram. The AI may have provided invalid syntax.');
      }
    };
    
    if (diagramCode && typeof window.mermaid !== 'undefined') {
      render();
    }
  }, [diagramCode, id]);

  if (error) {
    return <div className="p-2 text-sm text-red-300 bg-red-500/20 rounded-md">{error}</div>;
  }

  if (!svgContent) {
    return <div className="text-sm text-gray-400 animate-pulse">Generating diagram...</div>;
  }

  return (
    <div 
      className="mermaid-diagram-container animate-fade-in-fast"
      dangerouslySetInnerHTML={{ __html: svgContent }}
    />
  );
};
