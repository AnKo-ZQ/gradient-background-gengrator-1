/**
 * 色彩和谐算法测试
 */

import {
  hexToHsl,
  hslToHex,
  generateComplementary,
  generateAnalogous,
  generateTriadic,
  generateSplitComplementary,
  generateTetradic,
  generateSquare,
  generateMonochromatic,
  generateHarmony,
  getHarmonySchemes,
  getRecommendedHarmony,
  generateGradientColors,
  getContrastRatio,
  ColorHarmonyType,
} from '../colorHarmony';

describe('Color Harmony Algorithms', () => {
  describe('hexToHsl', () => {
    it('should convert pure red to HSL correctly', () => {
      const result = hexToHsl('#FF0000');
      expect(result.h).toBe(0);
      expect(result.s).toBe(100);
      expect(result.l).toBe(50);
    });

    it('should convert pure green to HSL correctly', () => {
      const result = hexToHsl('#00FF00');
      expect(result.h).toBe(120);
      expect(result.s).toBe(100);
      expect(result.l).toBe(50);
    });

    it('should convert pure blue to HSL correctly', () => {
      const result = hexToHsl('#0000FF');
      expect(result.h).toBe(240);
      expect(result.s).toBe(100);
      expect(result.l).toBe(50);
    });

    it('should convert white to HSL correctly', () => {
      const result = hexToHsl('#FFFFFF');
      expect(result.s).toBe(0);
      expect(result.l).toBe(100);
    });

    it('should convert black to HSL correctly', () => {
      const result = hexToHsl('#000000');
      expect(result.s).toBe(0);
      expect(result.l).toBe(0);
    });
  });

  describe('hslToHex', () => {
    it('should convert HSL to pure red correctly', () => {
      const result = hslToHex({ h: 0, s: 100, l: 50 });
      expect(result).toBe('#FF0000');
    });

    it('should convert HSL to pure green correctly', () => {
      const result = hslToHex({ h: 120, s: 100, l: 50 });
      expect(result).toBe('#00FF00');
    });

    it('should convert HSL to pure blue correctly', () => {
      const result = hslToHex({ h: 240, s: 100, l: 50 });
      expect(result).toBe('#0000FF');
    });

    it('should convert HSL to white correctly', () => {
      const result = hslToHex({ h: 0, s: 0, l: 100 });
      expect(result).toBe('#FFFFFF');
    });

    it('should convert HSL to black correctly', () => {
      const result = hslToHex({ h: 0, s: 0, l: 0 });
      expect(result).toBe('#000000');
    });
  });

  describe('generateComplementary', () => {
    it('should generate complementary colors for red', () => {
      const result = generateComplementary('#FF0000');
      expect(result).toHaveLength(2);
      expect(result[0]).toBe('#FF0000');
      // Red's complementary is cyan (approximately)
      expect(result[1]).toMatch(/^#[0-9A-F]{6}$/);
    });

    it('should generate colors with 180 degree difference', () => {
      const baseColor = '#5135FF';
      const result = generateComplementary(baseColor);
      const baseHsl = hexToHsl(baseColor);
      const compHsl = hexToHsl(result[1]);
      const hueDiff = Math.abs(compHsl.h - baseHsl.h);
      expect(hueDiff).toBe(180);
    });
  });

  describe('generateAnalogous', () => {
    it('should generate 3 analogous colors', () => {
      const result = generateAnalogous('#FF0000');
      expect(result).toHaveLength(3);
    });

    it('should include the base color in the middle', () => {
      const baseColor = '#00FF00';
      const result = generateAnalogous(baseColor);
      expect(result[1]).toBe(baseColor);
    });

    it('should respect custom angle', () => {
      const baseColor = '#FF0000';
      const result1 = generateAnalogous(baseColor, 30);
      const result2 = generateAnalogous(baseColor, 60);
      expect(result1).not.toEqual(result2);
    });
  });

  describe('generateTriadic', () => {
    it('should generate 3 triadic colors', () => {
      const result = generateTriadic('#FF0000');
      expect(result).toHaveLength(3);
    });

    it('should have 120 degree separation between colors', () => {
      const baseColor = '#5135FF';
      const result = generateTriadic(baseColor);
      const hsl1 = hexToHsl(result[0]);
      const hsl2 = hexToHsl(result[1]);
      const hsl3 = hexToHsl(result[2]);

      // 考虑色相循环，计算最小角度差
      const normalizeDiff = (diff: number) => Math.min(diff, 360 - diff);
      const diff1 = normalizeDiff(Math.abs(hsl2.h - hsl1.h));
      const diff2 = normalizeDiff(Math.abs(hsl3.h - hsl2.h));

      expect(diff1).toBe(120);
      expect(diff2).toBe(120);
    });
  });

  describe('generateSplitComplementary', () => {
    it('should generate 3 split complementary colors', () => {
      const result = generateSplitComplementary('#FF0000');
      expect(result).toHaveLength(3);
    });

    it('should include the base color as first color', () => {
      const baseColor = '#00FF00';
      const result = generateSplitComplementary(baseColor);
      expect(result[0]).toBe(baseColor);
    });
  });

  describe('generateTetradic', () => {
    it('should generate 4 tetradic colors', () => {
      const result = generateTetradic('#FF0000');
      expect(result).toHaveLength(4);
    });

    it('should include the base color as first color', () => {
      const baseColor = '#0000FF';
      const result = generateTetradic(baseColor);
      expect(result[0]).toBe(baseColor);
    });
  });

  describe('generateSquare', () => {
    it('should generate 4 square colors', () => {
      const result = generateSquare('#FF0000');
      expect(result).toHaveLength(4);
    });

    it('should have 90 degree separation between colors', () => {
      const baseColor = '#5135FF';
      const result = generateSquare(baseColor);
      const hsl1 = hexToHsl(result[0]);
      const hsl2 = hexToHsl(result[1]);
      const hsl3 = hexToHsl(result[2]);
      const hsl4 = hexToHsl(result[3]);

      // 考虑色相循环，计算最小角度差
      const normalizeDiff = (diff: number) => Math.min(diff, 360 - diff);
      expect(normalizeDiff(Math.abs(hsl2.h - hsl1.h))).toBe(90);
      expect(normalizeDiff(Math.abs(hsl3.h - hsl2.h))).toBe(90);
      expect(normalizeDiff(Math.abs(hsl4.h - hsl3.h))).toBe(90);
    });
  });

  describe('generateMonochromatic', () => {
    it('should generate 4 monochromatic colors', () => {
      const result = generateMonochromatic('#FF0000');
      expect(result).toHaveLength(4);
    });

    it('should have same hue for all colors', () => {
      const baseColor = '#00FF00';
      const result = generateMonochromatic(baseColor);
      const baseHsl = hexToHsl(baseColor);

      result.forEach(color => {
        const hsl = hexToHsl(color);
        expect(hsl.h).toBe(baseHsl.h);
      });
    });

    it('should have different lightness values', () => {
      const baseColor = '#5135FF';
      const result = generateMonochromatic(baseColor);
      const lightnesses = result.map(c => hexToHsl(c).l);
      const uniqueLightnesses = [...new Set(lightnesses)];
      expect(uniqueLightnesses.length).toBeGreaterThan(1);
    });
  });

  describe('generateHarmony', () => {
    it('should generate complementary colors', () => {
      const result = generateHarmony('#FF0000', 'complementary');
      expect(result).toHaveLength(2);
    });

    it('should generate analogous colors', () => {
      const result = generateHarmony('#FF0000', 'analogous');
      expect(result).toHaveLength(3);
    });

    it('should generate triadic colors', () => {
      const result = generateHarmony('#FF0000', 'triadic');
      expect(result).toHaveLength(3);
    });

    it('should generate split complementary colors', () => {
      const result = generateHarmony('#FF0000', 'splitComplementary');
      expect(result).toHaveLength(3);
    });

    it('should generate tetradic colors', () => {
      const result = generateHarmony('#FF0000', 'tetradic');
      expect(result).toHaveLength(4);
    });

    it('should generate square colors', () => {
      const result = generateHarmony('#FF0000', 'square');
      expect(result).toHaveLength(4);
    });

    it('should generate monochromatic colors', () => {
      const result = generateHarmony('#FF0000', 'monochromatic');
      expect(result).toHaveLength(4);
    });
  });

  describe('getHarmonySchemes', () => {
    it('should return all harmony schemes', () => {
      const result = getHarmonySchemes('#5135FF');
      expect(result).toHaveLength(7);
    });

    it('should include type, name, description and colors for each scheme', () => {
      const result = getHarmonySchemes('#5135FF');
      result.forEach(scheme => {
        expect(scheme).toHaveProperty('type');
        expect(scheme).toHaveProperty('name');
        expect(scheme).toHaveProperty('description');
        expect(scheme).toHaveProperty('colors');
        expect(scheme.colors.length).toBeGreaterThan(0);
      });
    });
  });

  describe('getRecommendedHarmony', () => {
    it('should recommend monochromatic for low saturation colors', () => {
      const result = getRecommendedHarmony('#808080');
      expect(result).toBe('monochromatic');
    });

    it('should recommend complementary for very dark colors', () => {
      const result = getRecommendedHarmony('#1A0000');
      expect(result).toBe('complementary');
    });

    it('should recommend complementary for very light colors', () => {
      const result = getRecommendedHarmony('#FFE5E5');
      expect(result).toBe('complementary');
    });

    it('should return a valid harmony type', () => {
      const validTypes: ColorHarmonyType[] = [
        'complementary', 'analogous', 'triadic', 'splitComplementary',
        'tetradic', 'square', 'monochromatic'
      ];
      const result = getRecommendedHarmony('#5135FF');
      expect(validTypes).toContain(result);
    });
  });

  describe('generateGradientColors', () => {
    it('should generate specified number of colors', () => {
      const result = generateGradientColors('#FF0000', '#0000FF', 5);
      expect(result).toHaveLength(5);
    });

    it('should include start and end colors', () => {
      const start = '#FF0000';
      const end = '#0000FF';
      const result = generateGradientColors(start, end, 4);
      expect(result[0]).toBe(start);
      expect(result[result.length - 1]).toBe(end);
    });

    it('should generate smooth transition', () => {
      const result = generateGradientColors('#FF0000', '#0000FF', 4);
      // Check that colors are different from each other
      const uniqueColors = [...new Set(result)];
      expect(uniqueColors.length).toBe(result.length);
    });
  });

  describe('getContrastRatio', () => {
    it('should return high contrast for black and white', () => {
      const result = getContrastRatio('#000000', '#FFFFFF');
      expect(result).toBeGreaterThan(20);
    });

    it('should return low contrast for similar colors', () => {
      const result = getContrastRatio('#808080', '#909090');
      expect(result).toBeLessThan(2);
    });

    it('should return 1 for identical colors', () => {
      const result = getContrastRatio('#FF0000', '#FF0000');
      expect(result).toBe(1);
    });

    it('should be symmetric', () => {
      const result1 = getContrastRatio('#FF0000', '#00FF00');
      const result2 = getContrastRatio('#00FF00', '#FF0000');
      expect(result1).toBe(result2);
    });
  });
});

// 运行测试的命令
// npm test -- colorHarmony.test.ts
