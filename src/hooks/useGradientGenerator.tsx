import { useState, useCallback, useRef, useEffect } from 'react';
import { generateRandomSVG } from '@/lib/services/gradientGenerator';
import { colorToParam } from '@/lib/utils';

export function useGradientGenerator() {
  const [colors, setColors] = useState<string[]>(['#5135FF', '#FF5828', '#F69CFF', '#FFA50F']);
  const [width, setWidth] = useState(600);
  const [height, setHeight] = useState(400);
  const [svgContent, setSvgContent] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  
  // 使用ref存储防抖定时器
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  // 使用ref存储待处理的颜色更新
  const pendingColorsRef = useRef<string[] | null>(null);

  // 本地生成SVG（无需API调用）
  const generateGradientLocal = useCallback(() => {
    setIsGenerating(true);
    try {
      // 直接使用本地函数生成SVG，避免API调用
      const svg = generateRandomSVG({ colors, width, height });
      setSvgContent(svg);
    } catch (error) {
      console.error('Error generating gradient:', error);
    } finally {
      setIsGenerating(false);
    }
  }, [colors, width, height]);

  // 通过API生成SVG（备用方案）
  const generateGradientAPI = useCallback(async () => {
    setIsGenerating(true);
    try {
      const params = new URLSearchParams();
      colors.forEach(color => params.append('colors', colorToParam(color)));
      params.append('width', width.toString());
      params.append('height', height.toString());
      const response = await fetch(`/api?${params.toString()}`);
      const svg = await response.text();
      setSvgContent(svg);
    } catch (error) {
      console.error('Error generating gradient:', error);
      // API失败时回退到本地生成
      generateGradientLocal();
    } finally {
      setIsGenerating(false);
    }
  }, [colors, width, height, generateGradientLocal]);

  // 防抖生成的包装函数
  const generateGradient = useCallback(() => {
    // 清除之前的定时器
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    
    // 设置新的定时器，延迟300ms执行
    debounceTimerRef.current = setTimeout(() => {
      generateGradientLocal();
    }, 300);
  }, [generateGradientLocal]);

  // 立即生成（用于首次加载或需要立即更新的场景）
  const generateGradientImmediate = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    generateGradientLocal();
  }, [generateGradientLocal]);

  // 优化的颜色设置函数（带防抖）
  const setColorsWithDebounce = useCallback((newColors: string[] | ((prev: string[]) => string[])) => {
    // 更新颜色状态
    setColors(prev => {
      const updated = typeof newColors === 'function' ? newColors(prev) : newColors;
      pendingColorsRef.current = updated;
      return updated;
    });
    
    // 触发防抖生成
    generateGradient();
  }, [generateGradient]);

  // 清理定时器
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const downloadGradient = useCallback(() => {
    if (!svgContent) return;
    
    const blob = new Blob([svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `gradient-${Date.now()}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [svgContent]);

  return {
    colors,
    setColors: setColorsWithDebounce,
    width,
    setWidth,
    height,
    setHeight,
    svgContent,
    isGenerating,
    generateGradient,
    generateGradientImmediate,
    downloadGradient
  };
}
