import { useState, useCallback, useRef, useEffect } from 'react';
import { generateRandomSVG } from '@/lib/services/gradientGenerator';

export function useGradientGenerator() {
  const [colors, setColors] = useState<string[]>(['#5135FF', '#FF5828', '#F69CFF', '#FFA50F']);
  const [width, setWidth] = useState(600);
  const [height, setHeight] = useState(400);
  const [svgContent, setSvgContent] = useState<string>('');
  const [isGenerating] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const generateLocalGradient = useCallback(() => {
    try {
      const svg = generateRandomSVG({ colors, width, height });
      setSvgContent(svg);
    } catch (error) {
      console.error('Error generating local gradient:', error);
    }
  }, [colors, width, height]);

  const generateGradient = useCallback(() => {
    generateLocalGradient();
  }, [generateLocalGradient]);

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      generateLocalGradient();
    }, 30);
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [colors, width, height, generateLocalGradient]);

  useEffect(() => {
    generateLocalGradient();
  }, [generateLocalGradient]);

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
    setColors,
    width,
    setWidth,
    height,
    setHeight,
    svgContent,
    isGenerating,
    generateGradient,
    downloadGradient
  };
}