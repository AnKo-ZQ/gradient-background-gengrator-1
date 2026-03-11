/**
 * 色轮组件
 * 支持自由选择模式和推荐选择模式
 * 高性能版本：使用离屏Canvas缓存、requestAnimationFrame、节流处理
 */

'use client';

import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { cn } from '@/lib/utils';
import {
  ColorHarmonyType,
  generateHarmony,
  getHarmonySchemes,
  getRecommendedHarmony,
  generateGradientColors,
  hexToHsl,
  hslToHex,
} from '@/lib/colorHarmony';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MousePointer2, Sparkles, Palette, Check, RefreshCw } from 'lucide-react';

export type SelectionMode = 'free' | 'recommended';

interface ColorWheelProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
  className?: string;
}

// 色轮上的颜色点
interface ColorPoint {
  id: string;
  color: string;
  angle: number;
  radius: number;
  isMain?: boolean;
}

// 使用离屏Canvas缓存色轮背景
let cachedWheelCanvas: HTMLCanvasElement | null = null;

export function ColorWheel({ colors, onColorsChange, className }: ColorWheelProps) {
  const [mode, setMode] = useState<SelectionMode>('free');
  const [mainColor, setMainColor] = useState(colors[0] || '#5135FF');
  const [secondaryColor, setSecondaryColor] = useState(colors[1] || '#FF5828');
  const [recommendedType, setRecommendedType] = useState<ColorHarmonyType>('complementary');
  const [harmonySchemes, setHarmonySchemes] = useState(() => getHarmonySchemes(mainColor));
  const [isDragging, setIsDragging] = useState(false);
  const [previewColors, setPreviewColors] = useState(colors);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const rafRef = useRef<number | null>(null);
  const isDraggingRef = useRef(false);
  const lastUpdateTimeRef = useRef(0);

  const WHEEL_SIZE = 280;
  const CENTER = WHEEL_SIZE / 2;
  const RADIUS = 120;
  const THROTTLE_MS = 16; // 约60fps

  // 同步外部colors变化
  useEffect(() => {
    setPreviewColors(colors);
    if (colors[0] && colors[0] !== mainColor) {
      setMainColor(colors[0]);
    }
    if (colors[1] && colors[1] !== secondaryColor) {
      setSecondaryColor(colors[1]);
    }
  }, [colors]);

  // 当主色变化时更新配色方案
  useEffect(() => {
    setHarmonySchemes(getHarmonySchemes(mainColor));
  }, [mainColor]);

  // 创建离屏Canvas缓存色轮背景
  const getWheelBackground = useCallback(() => {
    if (cachedWheelCanvas) return cachedWheelCanvas;

    const canvas = document.createElement('canvas');
    canvas.width = WHEEL_SIZE;
    canvas.height = WHEEL_SIZE;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // 使用更高效的绘制方式 - 使用conic gradient模拟色轮
    // 创建径向渐变从中心到边缘（饱和度渐变）
    const gradient = ctx.createRadialGradient(CENTER, CENTER, 0, CENTER, CENTER, RADIUS);
    gradient.addColorStop(0, 'white');
    gradient.addColorStop(1, 'transparent');

    // 绘制色相环
    for (let angle = 0; angle < 360; angle += 2) {
      const rad = (angle - 90) * Math.PI / 180;
      const nextRad = (angle + 2 - 90) * Math.PI / 180;

      ctx.beginPath();
      ctx.moveTo(CENTER, CENTER);
      ctx.arc(CENTER, CENTER, RADIUS, rad, nextRad);
      ctx.closePath();
      ctx.fillStyle = `hsl(${angle}, 100%, 50%)`;
      ctx.fill();
    }

    // 应用饱和度渐变遮罩
    ctx.globalCompositeOperation = 'saturation';
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WHEEL_SIZE, WHEEL_SIZE);
    ctx.globalCompositeOperation = 'source-over';

    cachedWheelCanvas = canvas;
    return canvas;
  }, []);

  // 绘制色轮（使用requestAnimationFrame）
  const drawWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 取消之前的动画帧
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
    }

    rafRef.current = requestAnimationFrame(() => {
      // 清空画布
      ctx.clearRect(0, 0, WHEEL_SIZE, WHEEL_SIZE);

      // 绘制缓存的背景
      const bgCanvas = getWheelBackground();
      if (bgCanvas) {
        ctx.drawImage(bgCanvas, 0, 0);
      }

      // 绘制颜色点
      drawColorPoints(ctx);
    });
  }, [getWheelBackground]);

  // 绘制颜色选择点
  const drawColorPoints = (ctx: CanvasRenderingContext2D) => {
    const points = getColorPoints();

    points.forEach((point) => {
      const rad = (point.angle - 90) * Math.PI / 180;
      const x = CENTER + Math.cos(rad) * (point.radius * RADIUS);
      const y = CENTER + Math.sin(rad) * (point.radius * RADIUS);

      // 绘制点外圈
      ctx.beginPath();
      ctx.arc(x, y, point.isMain ? 12 : 10, 0, Math.PI * 2);
      ctx.fillStyle = 'white';
      ctx.fill();
      ctx.strokeStyle = point.isMain ? '#333' : '#666';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 绘制点颜色
      ctx.beginPath();
      ctx.arc(x, y, point.isMain ? 8 : 6, 0, Math.PI * 2);
      ctx.fillStyle = point.color;
      ctx.fill();
    });
  };

  // 获取当前模式下的颜色点
  const getColorPoints = useMemo(() => (): ColorPoint[] => {
    const mainHsl = hexToHsl(mainColor);

    const points: ColorPoint[] = [{
      id: 'main',
      color: mainColor,
      angle: mainHsl.h,
      radius: mainHsl.s / 100,
      isMain: true,
    }];

    if (mode === 'free') {
      const secondaryHsl = hexToHsl(secondaryColor);
      points.push({
        id: 'secondary',
        color: secondaryColor,
        angle: secondaryHsl.h,
        radius: secondaryHsl.s / 100,
        isMain: false,
      });
    } else {
      const scheme = generateHarmony(mainColor, recommendedType);
      scheme.slice(1).forEach((color, index) => {
        const hsl = hexToHsl(color);
        points.push({
          id: `recommended-${index}`,
          color,
          angle: hsl.h,
          radius: hsl.s / 100,
          isMain: false,
        });
      });
    }

    return points;
  }, [mainColor, secondaryColor, mode, recommendedType]);

  // 节流更新颜色（拖动时只更新预览，不触发父组件）
  const throttledUpdateColors = useCallback((newColors: string[]) => {
    const now = Date.now();
    if (now - lastUpdateTimeRef.current < THROTTLE_MS) {
      // 节流期间只更新预览，不触发父组件更新
      setPreviewColors(newColors);
      return;
    }
    lastUpdateTimeRef.current = now;

    setPreviewColors(newColors);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      onColorsChange(newColors);
    }, 100);
  }, [onColorsChange]);

  // 处理画布交互（节流）
  const handleCanvasInteraction = useCallback((e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    let clientX: number, clientY: number;

    if ('touches' in e && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else if ('clientX' in e) {
      clientX = e.clientX;
      clientY = e.clientY;
    } else {
      return;
    }

    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const dx = x - CENTER;
    const dy = y - CENTER;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > RADIUS + 10) return;

    let angle = Math.atan2(dy, dx) * 180 / Math.PI + 90;
    if (angle < 0) angle += 360;

    const saturation = Math.min(100, (distance / RADIUS) * 100);
    const newColor = hslToHex({ h: Math.round(angle), s: Math.round(saturation), l: 50 });

    if (mode === 'free') {
      const points = getColorPoints();
      let closestPoint = points[0];
      let minDistance = Infinity;

      points.forEach((point) => {
        const rad = (point.angle - 90) * Math.PI / 180;
        const px = CENTER + Math.cos(rad) * (point.radius * RADIUS);
        const py = CENTER + Math.sin(rad) * (point.radius * RADIUS);
        const dist = Math.sqrt((x - px) ** 2 + (y - py) ** 2);

        if (dist < minDistance && dist < 30) {
          minDistance = dist;
          closestPoint = point;
        }
      });

      if (closestPoint.id === 'main') {
        setMainColor(newColor);
      } else {
        setSecondaryColor(newColor);
      }

      const c1 = closestPoint.id === 'main' ? newColor : mainColor;
      const c2 = closestPoint.id === 'secondary' ? newColor : secondaryColor;
      const gradientColors = generateGradientColors(c1, c2, 4);
      throttledUpdateColors(gradientColors);
    } else {
      setMainColor(newColor);
      const scheme = generateHarmony(newColor, recommendedType);
      throttledUpdateColors(scheme);
    }

    // 立即重绘
    drawWheel();
  }, [mode, mainColor, secondaryColor, recommendedType, getColorPoints, throttledUpdateColors, drawWheel]);

  // 处理鼠标/触摸事件
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    isDraggingRef.current = true;
    setIsDragging(true);
    handleCanvasInteraction(e);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isDraggingRef.current) {
      e.preventDefault();
      handleCanvasInteraction(e);
    }
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
    setIsDragging(false);
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    if (mode === 'free') {
      const gradientColors = generateGradientColors(mainColor, secondaryColor, 4);
      onColorsChange(gradientColors);
    } else {
      const scheme = generateHarmony(mainColor, recommendedType);
      onColorsChange(scheme);
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    isDraggingRef.current = true;
    setIsDragging(true);
    handleCanvasInteraction(e);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (isDraggingRef.current) {
      e.preventDefault();
      handleCanvasInteraction(e);
    }
  };

  const handleTouchEnd = () => {
    isDraggingRef.current = false;
    setIsDragging(false);
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    if (mode === 'free') {
      const gradientColors = generateGradientColors(mainColor, secondaryColor, 4);
      onColorsChange(gradientColors);
    } else {
      const scheme = generateHarmony(mainColor, recommendedType);
      onColorsChange(scheme);
    }
  };

  // 初始绘制和颜色点更新时重绘
  useEffect(() => {
    drawWheel();
  }, [drawWheel, mainColor, secondaryColor, mode, recommendedType]);

  // 清理
  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, []);

  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Palette className="w-5 h-5 text-primary" />
            色彩选择器
          </CardTitle>
          <div className="flex gap-1 p-1 bg-muted rounded-lg">
            <Button
              variant={mode === 'free' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setMode('free')}
              className="h-8 text-xs"
            >
              <MousePointer2 className="w-3.5 h-3.5 mr-1" />
              自由选择
            </Button>
            <Button
              variant={mode === 'recommended' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setMode('recommended')}
              className="h-8 text-xs"
            >
              <Sparkles className="w-3.5 h-3.5 mr-1" />
              推荐配色
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* 色轮画布 */}
        <div className="flex justify-center">
          <div
            ref={containerRef}
            className="relative"
            style={{ width: WHEEL_SIZE, height: WHEEL_SIZE }}
          >
            <canvas
              ref={canvasRef}
              width={WHEEL_SIZE}
              height={WHEEL_SIZE}
              className={cn(
                "touch-none select-none",
                isDragging ? "cursor-grabbing" : "cursor-crosshair"
              )}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            />
          </div>
        </div>

        {/* 模式特定控制 */}
        {mode === 'free' ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">主色</span>
              <div className="flex items-center gap-2">
                <div
                  className="w-6 h-6 rounded-full border-2 border-white shadow-md"
                  style={{ backgroundColor: mainColor }}
                />
                <span className="font-mono text-xs">{mainColor}</span>
              </div>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">副色</span>
              <div className="flex items-center gap-2">
                <div
                  className="w-6 h-6 rounded-full border-2 border-white shadow-md"
                  style={{ backgroundColor: secondaryColor }}
                />
                <span className="font-mono text-xs">{secondaryColor}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">推荐方案</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  const recommended = getRecommendedHarmony(mainColor);
                  setRecommendedType(recommended);
                  const scheme = generateHarmony(mainColor, recommended);
                  onColorsChange(scheme);
                }}
                className="h-7 text-xs"
              >
                <RefreshCw className="w-3 h-3 mr-1" />
                智能推荐
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {harmonySchemes.map((scheme) => (
                <button
                  key={scheme.type}
                  onClick={() => {
                    setRecommendedType(scheme.type);
                    onColorsChange(scheme.colors);
                  }}
                  className={cn(
                    "flex items-center gap-2 p-2 rounded-lg border text-left transition-all",
                    recommendedType === scheme.type
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  )}
                >
                  <div className="flex -space-x-1">
                    {scheme.colors.slice(0, 3).map((color, i) => (
                      <div
                        key={i}
                        className="w-4 h-4 rounded-full border border-white"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium truncate">{scheme.name}</div>
                    <div className="text-[10px] text-muted-foreground truncate">
                      {scheme.colors.length}色
                    </div>
                  </div>
                  {recommendedType === scheme.type && (
                    <Check className="w-3 h-3 text-primary flex-shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 当前颜色预览 */}
        <div className="pt-3 border-t border-border">
          <div className="text-xs text-muted-foreground mb-2">当前配色</div>
          <div className="flex gap-2">
            {previewColors.map((color, index) => (
              <div
                key={index}
                className="flex-1 h-10 rounded-lg border border-border shadow-sm"
                style={{ backgroundColor: color }}
                title={color}
              />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
