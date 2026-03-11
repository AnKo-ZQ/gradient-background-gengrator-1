import {
  hexToHsl,
  hslToHex,
  getComplementary,
  getAnalogous,
  getSplitComplementary,
  getTriadic,
  getTetradic,
  getMonochromatic,
  getAllHarmonies,
  getRecommendedColor
} from './colorUtils';

describe('Color Utility Functions', () => {
  describe('hexToHsl', () => {
    it('should convert red hex to HSL correctly', () => {
      const result = hexToHsl('#FF0000');
      expect(result.h).toBe(0);
      expect(result.s).toBe(100);
      expect(result.l).toBe(50);
    });

    it('should convert green hex to HSL correctly', () => {
      const result = hexToHsl('#00FF00');
      expect(result.h).toBe(120);
      expect(result.s).toBe(100);
      expect(result.l).toBe(50);
    });

    it('should convert blue hex to HSL correctly', () => {
      const result = hexToHsl('#0000FF');
      expect(result.h).toBe(240);
      expect(result.s).toBe(100);
      expect(result.l).toBe(50);
    });
  });

  describe('hslToHex', () => {
    it('should convert red HSL to hex correctly', () => {
      const result = hslToHex({ h: 0, s: 100, l: 50 });
      expect(result).toBe('#FF0000');
    });

    it('should convert green HSL to hex correctly', () => {
      const result = hslToHex({ h: 120, s: 100, l: 50 });
      expect(result).toBe('#00FF00');
    });

    it('should convert blue HSL to hex correctly', () => {
      const result = hslToHex({ h: 240, s: 100, l: 50 });
      expect(result).toBe('#0000FF');
    });

    it('should round-trip conversion correctly', () => {
      const original = '#5135FF';
      const hsl = hexToHsl(original);
      const hex = hslToHex(hsl);
      const hsl2 = hexToHsl(hex);
      expect(hsl2.h).toBe(hsl.h);
      expect(hsl2.s).toBe(hsl.s);
      expect(hsl2.l).toBe(hsl.l);
    });
  });

  describe('Color Harmonies', () => {
    const testColor = '#FF0000';

    it('should generate complementary color', () => {
      const result = getComplementary(testColor);
      expect(result).toBe('#00FFFF');
    });

    it('should generate analogous colors', () => {
      const result = getAnalogous(testColor);
      expect(result.length).toBe(2);
      expect(typeof result[0]).toBe('string');
      expect(result[0]).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(typeof result[1]).toBe('string');
      expect(result[1]).toMatch(/^#[0-9A-Fa-f]{6}$/);
    });

    it('should generate split complementary colors', () => {
      const result = getSplitComplementary(testColor);
      expect(result.length).toBe(2);
      result.forEach(color => {
        expect(typeof color).toBe('string');
        expect(color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      });
    });

    it('should generate triadic colors', () => {
      const result = getTriadic(testColor);
      expect(result.length).toBe(2);
      result.forEach(color => {
        expect(typeof color).toBe('string');
        expect(color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      });
    });

    it('should generate tetradic colors', () => {
      const result = getTetradic(testColor);
      expect(result.length).toBe(3);
      result.forEach(color => {
        expect(typeof color).toBe('string');
        expect(color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      });
    });

    it('should generate monochromatic colors', () => {
      const result = getMonochromatic(testColor);
      expect(result.length).toBe(2);
      result.forEach(color => {
        expect(typeof color).toBe('string');
        expect(color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      });
    });

    it('should generate all harmonies', () => {
      const result = getAllHarmonies(testColor);
      expect(result.length).toBe(6);
      expect(result[0].name).toBe('互补色');
      expect(result[1].name).toBe('邻近色');
      expect(result[2].name).toBe('分裂互补');
      expect(result[3].name).toBe('三色组');
      expect(result[4].name).toBe('四色组');
      expect(result[5].name).toBe('单色');
    });

    it('should get recommended color', () => {
      const result = getRecommendedColor(testColor);
      expect(typeof result).toBe('string');
      expect(result).toMatch(/^#[0-9A-Fa-f]{6}$/);
    });
  });

  describe('Edge Cases', () => {
    it('should handle white color', () => {
      const result = hexToHsl('#FFFFFF');
      expect(result.l).toBe(100);
    });

    it('should handle black color', () => {
      const result = hexToHsl('#000000');
      expect(result.l).toBe(0);
    });

    it('should handle gray color', () => {
      const result = hexToHsl('#808080');
      expect(result.s).toBe(0);
      expect(result.l).toBe(50);
    });
  });
});
