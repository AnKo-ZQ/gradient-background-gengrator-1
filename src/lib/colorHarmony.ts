/**
 * 色彩和谐算法库
 * 基于HSB/HSL色彩模型的配色方案生成
 * 支持：互补色、类似色、三角色、分裂互补色、四角色、单色等配色方案
 */

export type ColorHarmonyType =
  | 'complementary'    // 互补色
  | 'analogous'        // 类似色
  | 'triadic'          // 三角色
  | 'splitComplementary' // 分裂互补色
  | 'tetradic'         // 四角色（矩形）
  | 'square'           // 四角色（正方形）
  | 'monochromatic';   // 单色

export interface HarmonyScheme {
  type: ColorHarmonyType;
  name: string;
  description: string;
  colors: string[];
}

export interface HSL {
  h: number; // 色相 0-360
  s: number; // 饱和度 0-100
  l: number; // 亮度 0-100
}

/**
 * 将十六进制颜色转换为HSL
 */
export function hexToHsl(hex: string): HSL {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
  const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
  const b = parseInt(cleanHex.substring(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

/**
 * 将HSL转换为十六进制颜色
 */
export function hslToHex({ h, s, l }: HSL): string {
  const hue = h / 360;
  const saturation = s / 100;
  const lightness = l / 100;

  let r: number, g: number, b: number;

  if (saturation === 0) {
    r = g = b = lightness;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = lightness < 0.5
      ? lightness * (1 + saturation)
      : lightness + saturation - lightness * saturation;
    const p = 2 * lightness - q;

    r = hue2rgb(p, q, hue + 1 / 3);
    g = hue2rgb(p, q, hue);
    b = hue2rgb(p, q, hue - 1 / 3);
  }

  const toHex = (c: number) => {
    const hex = Math.round(c * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

/**
 * 确保色相在0-360范围内
 */
function normalizeHue(h: number): number {
  return ((h % 360) + 360) % 360;
}

/**
 * 生成互补色方案（色轮上相对的颜色）
 * 对比强烈，适合强调重点
 */
export function generateComplementary(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  const complementary = normalizeHue(hsl.h + 180);

  return [
    baseColor,
    hslToHex({ ...hsl, h: complementary }),
  ];
}

/**
 * 生成类似色方案（色轮上相邻的颜色）
 * 和谐自然，适合营造统一氛围
 */
export function generateAnalogous(baseColor: string, angle: number = 30): string[] {
  const hsl = hexToHsl(baseColor);

  return [
    hslToHex({ ...hsl, h: normalizeHue(hsl.h - angle) }),
    baseColor,
    hslToHex({ ...hsl, h: normalizeHue(hsl.h + angle) }),
  ];
}

/**
 * 生成三角色方案（色轮上等边三角形的三个顶点）
 * 色彩丰富且平衡，适合活泼的设计
 */
export function generateTriadic(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);

  return [
    baseColor,
    hslToHex({ ...hsl, h: normalizeHue(hsl.h + 120) }),
    hslToHex({ ...hsl, h: normalizeHue(hsl.h + 240) }),
  ];
}

/**
 * 生成分裂互补色方案（互补色两侧的颜色）
 * 对比强烈但比互补色更柔和
 */
export function generateSplitComplementary(baseColor: string, angle: number = 30): string[] {
  const hsl = hexToHsl(baseColor);
  const complementary = hsl.h + 180;

  return [
    baseColor,
    hslToHex({ ...hsl, h: normalizeHue(complementary - angle) }),
    hslToHex({ ...hsl, h: normalizeHue(complementary + angle) }),
  ];
}

/**
 * 生成四角色方案（矩形）
 * 色彩丰富，适合复杂设计
 */
export function generateTetradic(baseColor: string, angle: number = 60): string[] {
  const hsl = hexToHsl(baseColor);

  return [
    baseColor,
    hslToHex({ ...hsl, h: normalizeHue(hsl.h + angle) }),
    hslToHex({ ...hsl, h: normalizeHue(hsl.h + 180) }),
    hslToHex({ ...hsl, h: normalizeHue(hsl.h + 180 + angle) }),
  ];
}

/**
 * 生成四角色方案（正方形）
 * 四种颜色均匀分布在色轮上
 */
export function generateSquare(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);

  return [
    baseColor,
    hslToHex({ ...hsl, h: normalizeHue(hsl.h + 90) }),
    hslToHex({ ...hsl, h: normalizeHue(hsl.h + 180) }),
    hslToHex({ ...hsl, h: normalizeHue(hsl.h + 270) }),
  ];
}

/**
 * 生成单色方案（同一色相的不同明度和饱和度）
 * 简洁统一，适合简约设计
 */
export function generateMonochromatic(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);

  return [
    hslToHex({ ...hsl, l: Math.max(20, hsl.l - 30) }),
    hslToHex({ ...hsl, l: Math.max(40, hsl.l - 15) }),
    baseColor,
    hslToHex({ ...hsl, l: Math.min(80, hsl.l + 15) }),
  ];
}

/**
 * 根据基础颜色和配色类型生成配色方案
 */
export function generateHarmony(
  baseColor: string,
  type: ColorHarmonyType
): string[] {
  switch (type) {
    case 'complementary':
      return generateComplementary(baseColor);
    case 'analogous':
      return generateAnalogous(baseColor);
    case 'triadic':
      return generateTriadic(baseColor);
    case 'splitComplementary':
      return generateSplitComplementary(baseColor);
    case 'tetradic':
      return generateTetradic(baseColor);
    case 'square':
      return generateSquare(baseColor);
    case 'monochromatic':
      return generateMonochromatic(baseColor);
    default:
      return [baseColor];
  }
}

/**
 * 获取所有配色方案信息
 */
export function getHarmonySchemes(baseColor: string): HarmonyScheme[] {
  const schemes: { type: ColorHarmonyType; name: string; description: string }[] = [
    {
      type: 'complementary',
      name: '互补色',
      description: '色轮上相对的颜色，对比强烈，适合强调重点',
    },
    {
      type: 'analogous',
      name: '类似色',
      description: '色轮上相邻的颜色，和谐自然，适合营造统一氛围',
    },
    {
      type: 'triadic',
      name: '三角色',
      description: '色轮上等边三角形的三个顶点，色彩丰富且平衡',
    },
    {
      type: 'splitComplementary',
      name: '分裂互补色',
      description: '互补色两侧的颜色，对比强烈但更柔和',
    },
    {
      type: 'tetradic',
      name: '四角色（矩形）',
      description: '四种颜色形成矩形，色彩丰富，适合复杂设计',
    },
    {
      type: 'square',
      name: '四角色（正方形）',
      description: '四种颜色均匀分布在色轮上，平衡且多样',
    },
    {
      type: 'monochromatic',
      name: '单色',
      description: '同一色相的不同明度，简洁统一，适合简约设计',
    },
  ];

  return schemes.map((scheme) => ({
    ...scheme,
    colors: generateHarmony(baseColor, scheme.type),
  }));
}

/**
 * 计算两个颜色之间的对比度
 * 基于WCAG标准
 */
export function getContrastRatio(color1: string, color2: string): number {
  const getLuminance = (hex: string) => {
    const cleanHex = hex.replace('#', '');
    const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
    const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
    const b = parseInt(cleanHex.substring(4, 6), 16) / 255;

    const toLinear = (c: number) =>
      c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

    const R = toLinear(r);
    const G = toLinear(g);
    const B = toLinear(b);

    return 0.2126 * R + 0.7152 * G + 0.0722 * B;
  };

  const l1 = getLuminance(color1);
  const l2 = getLuminance(color2);

  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);

  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * 根据基础颜色智能推荐最佳配色方案
 * 考虑颜色的特性和视觉效果
 */
export function getRecommendedHarmony(baseColor: string): ColorHarmonyType {
  const hsl = hexToHsl(baseColor);

  // 根据色相选择最适合的配色方案
  // 暖色调（红、橙、黄）适合类似色或分裂互补色
  // 冷色调（蓝、绿、紫）适合互补色或三角色
  // 中性色适合单色或互补色

  if (hsl.s < 20) {
    // 低饱和度颜色，推荐单色方案
    return 'monochromatic';
  }

  if (hsl.l < 20 || hsl.l > 80) {
    // 过暗或过亮的颜色，推荐互补色增加对比
    return 'complementary';
  }

  // 根据色相范围推荐
  if (hsl.h >= 0 && hsl.h < 60) {
    // 红色到黄色（暖色），推荐类似色
    return 'analogous';
  } else if (hsl.h >= 60 && hsl.h < 150) {
    // 黄色到绿色，推荐三角色
    return 'triadic';
  } else if (hsl.h >= 150 && hsl.h < 250) {
    // 绿色到蓝色，推荐互补色
    return 'complementary';
  } else if (hsl.h >= 250 && hsl.h < 330) {
    // 蓝色到紫色，推荐分裂互补色
    return 'splitComplementary';
  } else {
    // 紫色到红色，推荐四角色
    return 'tetradic';
  }
}

/**
 * 生成渐变推荐色
 * 根据两个颜色生成平滑过渡的中间色
 */
export function generateGradientColors(color1: string, color2: string, steps: number = 4): string[] {
  const hsl1 = hexToHsl(color1);
  const hsl2 = hexToHsl(color2);

  const colors: string[] = [];

  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);

    // 处理色相的循环（例如从350到10）
    let h1 = hsl1.h;
    let h2 = hsl2.h;

    if (Math.abs(h2 - h1) > 180) {
      if (h2 > h1) {
        h1 += 360;
      } else {
        h2 += 360;
      }
    }

    const h = normalizeHue(Math.round(h1 + (h2 - h1) * t));
    const s = Math.round(hsl1.s + (hsl2.s - hsl1.s) * t);
    const l = Math.round(hsl1.l + (hsl2.l - hsl1.l) * t);

    colors.push(hslToHex({ h, s, l }));
  }

  return colors;
}
