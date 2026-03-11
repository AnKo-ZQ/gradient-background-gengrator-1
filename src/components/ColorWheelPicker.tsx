'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { hexToHsl, hslToHex, getRecommendedColor, getAllHarmonies, ColorHarmony } from '@/lib/colorUtils';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ColorWheelPickerProps {
  color1: string;
  color2: string;
  onChange: (color1: string, color2: string) => void;
  mode?: 'free' | 'recommended';
  onModeChange?: (mode: 'free' | 'recommended') => void;
}

export function ColorWheelPicker({
  color1,
  color2,
  onChange,
  mode = 'free',
  onModeChange
}: ColorWheelPickerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDragging1 = useRef(false);
  const isDragging2 = useRef(false);
  const [harmonies, setHarmonies] = useState<ColorHarmony[]>([]);
  
  const wheelSize = 280;
  const radius = wheelSize / 2 - 20;
  const centerX = wheelSize / 2;
  const centerY = wheelSize / 2;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    for (let angle = 0; angle < 360; angle++) {
      const startAngle = (angle - 0.5) * Math.PI / 180;
      const endAngle = (angle + 0.5) * Math.PI / 180;
      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
      
      for (let sVal = 0; sVal <= 100; sVal += 5) {
        const color = hslToHex({ h: angle, s: 100, l: 50 });
        gradient.addColorStop(sVal / 100, color);
      }

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();
    }

    const centerGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
    centerGradient.addColorStop(0, '#ffffff');
    centerGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.fillStyle = centerGradient;
    ctx.fill();
  }, [centerX, centerY, radius]);

  useEffect(() => {
    if (color1) {
      setHarmonies(getAllHarmonies(color1));
    }
  }, [color1]);

  const getColorAtPosition = useCallback((x: number, y: number) => {
    const dx = x - centerX;
    const dy = y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance > radius) return null;

    let angle = Math.atan2(dy, dx);
    angle = (angle * 180 / Math.PI + 90 + 360) % 360;
    const s = Math.min(100, (distance / radius) * 100);
    const l = 50;

    return hslToHex({ h: angle, s, l });
  }, [centerX, centerY, radius]);

  const getPositionFromColor = useCallback((color: string) => {
    const hsl = hexToHsl(color);
    const angle = (hsl.h - 90) * Math.PI / 180;
    const distance = (hsl.s / 100) * radius;
    
    return {
      x: centerX + distance * Math.cos(angle),
      y: centerY + distance * Math.sin(angle)
    };
  }, [centerX, centerY, radius]);

  const getEventPosition = useCallback((e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;
    
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  }, []);

  const startDragging = useCallback((e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const { x, y } = getEventPosition(e);
    
    const pos1 = getPositionFromColor(color1);
    const pos2 = getPositionFromColor(color2);
    
    const dist1 = Math.sqrt((x - pos1.x) ** 2 + (y - pos1.y) ** 2);
    const dist2 = Math.sqrt((x - pos2.x) ** 2 + (y - pos2.y) ** 2);

    if (dist1 < 24) {
      isDragging1.current = true;
    } else if (dist2 < 24 && mode === 'free') {
      isDragging2.current = true;
    } else {
      const color = getColorAtPosition(x, y);
      if (color) {
        if (mode === 'free') {
          if (dist1 <= dist2) {
            isDragging1.current = true;
            onChange(color, color2);
          } else {
            isDragging2.current = true;
            onChange(color1, color);
          }
        } else {
          isDragging1.current = true;
          onChange(color, getRecommendedColor(color));
        }
      }
    }
  }, [color1, color2, mode, onChange, getEventPosition, getPositionFromColor, getColorAtPosition]);

  const handleMove = useCallback((e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (!isDragging1.current && !isDragging2.current) return;

    const { x, y } = getEventPosition(e);
    const color = getColorAtPosition(x, y);
    if (!color) return;

    if (isDragging1.current) {
      const newColor2 = mode === 'recommended' ? getRecommendedColor(color) : color2;
      onChange(color, newColor2);
    } else if (isDragging2.current && mode === 'free') {
      onChange(color1, color);
    }
  }, [color1, color2, mode, onChange, getEventPosition, getColorAtPosition]);

  const stopDragging = useCallback(() => {
    isDragging1.current = false;
    isDragging2.current = false;
  }, []);

  const handleHarmonyClick = (harmonyColor: string) => {
    onChange(color1, harmonyColor);
  };

  const pos1 = getPositionFromColor(color1);
  const pos2 = getPositionFromColor(color2);

  return (
    <div className="space-y-6">
      {onModeChange && (
        <div className="flex gap-2">
          <Button
            variant={mode === 'free' ? 'default' : 'outline'}
            onClick={() => onModeChange('free')}
            className="flex-1"
          >
            自由选择
          </Button>
          <Button
            variant={mode === 'recommended' ? 'default' : 'outline'}
            onClick={() => {
              onModeChange('recommended');
              onChange(color1, getRecommendedColor(color1));
            }}
            className="flex-1"
          >
            推荐选择
          </Button>
        </div>
      )}

      <div className="flex justify-center">
        <div className="relative" style={{ width: wheelSize, height: wheelSize }}>
          <canvas
            ref={canvasRef}
            width={wheelSize}
            height={wheelSize}
            className="rounded-full cursor-crosshair select-none touch-none"
            onMouseDown={startDragging}
            onMouseMove={handleMove}
            onMouseUp={stopDragging}
            onMouseLeave={stopDragging}
            onTouchStart={startDragging}
            onTouchMove={handleMove}
            onTouchEnd={stopDragging}
          />
          
          <div
            className="absolute w-7 h-7 rounded-full border-4 border-white shadow-lg transform -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            style={{
              left: pos1.x,
              top: pos1.y,
              backgroundColor: color1,
              boxShadow: '0 4px 12px rgba(0,0,0,0.4), 0 0 0 3px white'
            }}
          />
          
          <div
            className="absolute w-7 h-7 rounded-full border-4 border-white shadow-lg transform -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            style={{
              left: pos2.x,
              top: pos2.y,
              backgroundColor: color2,
              boxShadow: '0 4px 12px rgba(0,0,0,0.4), 0 0 0 3px white'
            }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">颜色 1</label>
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-lg border-2 border-border"
              style={{ backgroundColor: color1 }}
            />
            <input
              type="text"
              value={color1.toUpperCase()}
              readOnly
              className="flex-1 px-3 py-2 bg-muted rounded-lg font-mono text-sm"
            />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">颜色 2</label>
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-lg border-2 border-border"
              style={{ backgroundColor: color2 }}
            />
            <input
              type="text"
              value={color2.toUpperCase()}
              readOnly
              className="flex-1 px-3 py-2 bg-muted rounded-lg font-mono text-sm"
            />
          </div>
        </div>
      </div>

      {mode === 'recommended' && harmonies.length > 0 && (
        <div className="space-y-3">
          <label className="text-sm font-medium text-muted-foreground">推荐配色方案</label>
          <div className="space-y-2">
            {harmonies.map((harmony, index) => (
              <div key={index} className="space-y-2">
                <div className="text-xs text-muted-foreground">{harmony.name}</div>
                <div className="flex gap-2">
                  {harmony.colors.map((color, colorIndex) => (
                    <button
                      key={colorIndex}
                      onClick={() => handleHarmonyClick(color)}
                      className={cn(
                        "w-10 h-10 rounded-lg border-2 transition-all hover:scale-110",
                        color === color2 ? "border-primary" : "border-transparent"
                      )}
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
