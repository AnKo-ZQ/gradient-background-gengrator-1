# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview, interactive color wheel, and intelligent color harmony recommendations.

## Features

- **Interactive Color Wheel**: Visual color selection with two modes:
  - **Free Selection Mode**: Manually select two colors on the wheel to create custom gradients
  - **Recommended Mode**: AI-powered color harmony suggestions based on color theory
- **Color Harmony Algorithms**: 7 professional color schemes based on HSL color model:
  - **Complementary**: Colors opposite on the color wheel (high contrast)
  - **Analogous**: Adjacent colors on the wheel (harmonious)
  - **Triadic**: Three colors evenly spaced (balanced & vibrant)
  - **Split Complementary**: Complementary color's neighbors (contrast with variety)
  - **Tetradic (Rectangle)**: Four colors forming a rectangle (rich & complex)
  - **Square**: Four colors evenly spaced (balanced diversity)
  - **Monochromatic**: Same hue with different lightness (elegant & simple)
- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Custom Color Palettes**: Add up to 8 colors to create unique gradients
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Color Harmony Algorithm

This application implements professional color theory algorithms based on the HSL (Hue, Saturation, Lightness) color model:

### Algorithm Overview

1. **Color Space Conversion**: Converts HEX colors to HSL for intuitive manipulation
2. **Harmony Calculation**: Applies geometric relationships on the color wheel
3. **Smart Recommendations**: Automatically suggests the best harmony type based on the selected color's characteristics

### Supported Color Harmonies

| Type | Angle | Description | Best For |
|------|-------|-------------|----------|
| Complementary | 180° | Opposite colors | High contrast, emphasis |
| Analogous | 30° | Adjacent colors | Natural, cohesive feel |
| Triadic | 120° | Equilateral triangle | Vibrant, balanced |
| Split Complementary | 180°±30° | Complementary neighbors | Contrast with nuance |
| Tetradic | 60° & 180° | Rectangle formation | Complex, rich palettes |
| Square | 90° | Square formation | Diverse, balanced |
| Monochromatic | 0° | Same hue, different lightness | Minimalist, elegant |

### Smart Recommendation Logic

The system analyzes the base color's properties:
- **Low saturation (< 20%)** → Recommends Monochromatic
- **Very dark/light colors** → Recommends Complementary for contrast
- **Warm colors (0-60°)** → Recommends Analogous
- **Yellow-Green (60-150°)** → Recommends Triadic
- **Green-Blue (150-250°)** → Recommends Complementary
- **Blue-Purple (250-330°)** → Recommends Split Complementary
- **Purple-Red (330-360°)** → Recommends Tetradic

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
npm install
# or
yarn install
```

### Development

Run the Next.js development server:

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

### Testing

Run the test suite to verify color harmony algorithms:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:coverage
```

The test suite includes 46 test cases covering:
- Color space conversions (HEX ↔ HSL)
- All 7 color harmony algorithms
- Gradient generation
- Contrast ratio calculations
- Smart recommendation logic

### Preview

Preview the application locally on the Cloudflare runtime:

```bash
npm run preview
# or
yarn preview
```

### Deploy

Deploy the application to Cloudflare:

```bash
npm run deploy
# or
yarn deploy
```

## Custom Domain

The deployed application is available at:

**gbg.nuclearrockstone.xyz**

Configure your DNS and Cloudflare settings accordingly (add the appropriate CNAME/A records and route the domain to your Cloudflare deployment).

## API Usage

Generate gradients programmatically using the REST API:

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

### Parameters:
- `colors`: Hex colors with `hex_` prefix (e.g., `hex_FF0000` for red)
- `width`: Image width in pixels (100-2000)
- `height`: Image height in pixels (100-2000)

### Example Response:
Returns an SVG image with the specified gradient.

## Project Structure

```
src/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Main page
├── components/
│   ├── ui/                # UI components (Button, Card, Input)
│   └── ColorWheel.tsx     # Interactive color wheel component
├── hooks/
│   └── useGradientGenerator.tsx  # Gradient generation hook
├── lib/
│   ├── services/
│   │   └── gradientGenerator.ts  # SVG generation logic
│   ├── __tests__/
│   │   └── colorHarmony.test.ts  # Color algorithm tests
│   ├── colorHarmony.ts    # Color harmony algorithms
│   ├── constants.ts       # Color presets
│   └── utils.ts           # Utility functions
```

## Technologies

- **Framework**: Next.js 15 with App Router
- **Styling**: Tailwind CSS 4
- **UI Components**: Radix UI + Custom components
- **Color Theory**: Custom HSL-based algorithms
- **Testing**: Jest + ts-jest
- **Deployment**: Cloudflare Workers via OpenNext

## Learn More

To learn more about the technologies used:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API
- [Color Theory Basics](https://en.wikipedia.org/wiki/Color_theory) - understand color harmony principles
- [HSL Color Model](https://en.wikipedia.org/wiki/HSL_and_HSV) - learn about HSL color space

## License

This project is open source and available under the MIT License.
