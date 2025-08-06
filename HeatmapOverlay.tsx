import React from 'react';
import { SuspiciousRegion } from '../tensorflow/mammogramAnalysis';

interface HeatmapOverlayProps {
  heatmap: number[][];
  regions: SuspiciousRegion[];
  imageWidth: number;
  imageHeight: number;
}

const HeatmapOverlay: React.FC<HeatmapOverlayProps> = ({
  heatmap,
  regions,
  imageWidth,
  imageHeight
}) => {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !heatmap.length) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size to match image
    canvas.width = imageWidth;
    canvas.height = imageHeight;

    // Clear canvas
    ctx.clearRect(0, 0, imageWidth, imageHeight);

    // Draw heatmap
    const heatmapSize = heatmap.length;
    const scaleX = imageWidth / heatmapSize;
    const scaleY = imageHeight / heatmapSize;

    for (let i = 0; i < heatmapSize; i++) {
      for (let j = 0; j < heatmapSize; j++) {
        const intensity = heatmap[i][j];
        if (intensity > 0.1) { // Only draw significant values
          const alpha = Math.min(intensity * 0.6, 0.6);
          const red = Math.floor(255 * intensity);
          const green = Math.floor(255 * (1 - intensity));
          
          ctx.fillStyle = `rgba(${red}, ${green}, 0, ${alpha})`;
          ctx.fillRect(
            j * scaleX,
            i * scaleY,
            scaleX,
            scaleY
          );
        }
      }
    }

    // Draw suspicious regions
    regions.forEach((region, index) => {
      ctx.strokeStyle = region.type === 'mass' ? '#EF4444' : '#F97316';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      
      ctx.strokeRect(
        region.x,
        region.y,
        region.width,
        region.height
      );

      // Add label
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.fillRect(region.x, region.y - 20, 60, 18);
      
      ctx.fillStyle = 'white';
      ctx.font = '12px Arial';
      ctx.fillText(
        `${(region.probability * 100).toFixed(0)}%`,
        region.x + 5,
        region.y - 8
      );
    });

  }, [heatmap, regions, imageWidth, imageHeight]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'contain'
      }}
    />
  );
};

export default HeatmapOverlay;