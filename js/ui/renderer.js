/**
 * Moonlight Elixirs — Crisp SVG Potion Flask Renderer, Pour Animator & Sparkle Particle Canvas
 */

import { COLOR_LABELS } from '../engine/levels.js';
import { isBottleComplete, isBottleLocked, isLayerHidden } from '../engine/rules.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const UNLOCKABLE_STYLES = new Set(['apothecary', 'vial', 'decanter', 'jar', 'crescent']);
const LIGHT_POTION_COLORS = new Set(['gold', 'mint', 'teal', 'rose', 'amber', 'sapphire', 'starlight']);
const SAFE_COLOR_RE = /^[a-z]+$/;

function own(obj, key, fallback = '') {
  return typeof key === 'string' && Object.hasOwn(obj, key) ? obj[key] : fallback;
}

function safeColor(colorId) {
  return typeof colorId === 'string' && SAFE_COLOR_RE.test(colorId) ? colorId : 'ruby';
}

function getSymbolStyle(colorId) {
  if (colorId === 'starlight') {
    return { fill: '#2b2148', halo: 'rgba(255, 255, 255, 0.55)' };
  }
  if (LIGHT_POTION_COLORS.has(colorId)) {
    return { fill: '#1c1426', halo: 'rgba(255, 255, 255, 0.45)' };
  }
  return { fill: '#ffffff', halo: 'rgba(14, 10, 24, 0.65)' };
}

function createAlchemySymbolNode(colorId, x, y, size = 12, extraClass = 'liquid-symbol', dataIndex = null) {
  const { fill, halo } = getSymbolStyle(colorId);
  const scale = (size / 12).toFixed(3);
  const attrs = {
    class: extraClass,
    transform: `translate(${x}, ${y}) scale(${scale})`,
    fill,
    stroke: halo,
    'stroke-width': '2',
    'paint-order': 'stroke',
    'stroke-linejoin': 'round',
    'stroke-linecap': 'round',
  };
  if (dataIndex !== null) attrs['data-layer-index'] = dataIndex;
  const g = el('g', attrs);

  switch (colorId) {
    case 'ruby':
      g.appendChild(
        el('path', {
          d: 'M0 4.6 C-3.6 2 -5.4 -0.4 -5.4 -2.3 A2.9 2.9 0 0 1 0 -3.2 A2.9 2.9 0 0 1 5.4 -2.3 C5.4 -0.4 3.6 2 0 4.6 Z',
        })
      );
      break;
    case 'sapphire':
      g.appendChild(el('polygon', { points: '0,-5.4 4.5,0 0,5.4 -4.5,0' }));
      break;
    case 'emerald':
      g.appendChild(el('circle', { cx: 0, cy: -2.4, r: 2.2 }));
      g.appendChild(el('circle', { cx: -2.3, cy: 1.0, r: 2.1 }));
      g.appendChild(el('circle', { cx: 2.3, cy: 1.0, r: 2.1 }));
      g.appendChild(el('path', { d: 'M-0.8 1.6 L0.8 1.6 L1.3 5.2 L-1.3 5.2 Z' }));
      break;
    case 'amber':
      g.appendChild(el('circle', { cx: 0, cy: 0, r: 2.4 }));
      g.appendChild(
        el('path', {
          d: 'M0 -5.6 L0.9 -3.3 L-0.9 -3.3 Z M0 5.6 L0.9 3.3 L-0.9 3.3 Z M-5.6 0 L-3.3 -0.9 L-3.3 0.9 Z M5.6 0 L3.3 -0.9 L3.3 0.9 Z M-4.0 -4.0 L-1.9 -2.8 L-2.8 -1.9 Z M4.0 -4.0 L2.8 -1.9 L1.9 -2.8 Z M-4.0 4.0 L-2.8 1.9 L-1.9 2.8 Z M4.0 4.0 L1.9 2.8 L2.8 1.9 Z',
        })
      );
      break;
    case 'amethyst':
      g.appendChild(
        el('path', {
          d: 'M1.8 -5.1 A5.1 5.1 0 1 0 4.8 3.2 A4.1 4.1 0 1 1 1.8 -5.1 Z',
        })
      );
      break;
    case 'teal':
      g.appendChild(
        el('path', {
          d: 'M-5.2 -2.2 Q-2.6 -4.2 0 -2.2 T5.2 -2.2 L5.2 -0.6 Q2.6 -2.6 0 -0.6 T-5.2 -0.6 Z M-5.2 1.4 Q-2.6 -0.6 0 1.4 T5.2 1.4 L5.2 3.0 Q2.6 1.0 0 3.0 T-5.2 3.0 Z',
        })
      );
      break;
    case 'rose':
      g.appendChild(el('circle', { cx: 0, cy: -2.8, r: 1.9 }));
      g.appendChild(el('circle', { cx: 2.66, cy: -0.86, r: 1.9 }));
      g.appendChild(el('circle', { cx: 1.65, cy: 2.26, r: 1.9 }));
      g.appendChild(el('circle', { cx: -1.65, cy: 2.26, r: 1.9 }));
      g.appendChild(el('circle', { cx: -2.66, cy: -0.86, r: 1.9 }));
      break;
    case 'coral':
      g.appendChild(el('polygon', { points: '0,-4.9 4.9,4.1 -4.9,4.1' }));
      break;
    case 'indigo':
      g.appendChild(
        el('path', {
          d: 'M0 -5.5 L1.45 -1.45 L5.5 0 L1.45 1.45 L0 5.5 L-1.45 1.45 L-5.5 0 L-1.45 -1.45 Z',
        })
      );
      break;
    case 'mint':
      g.appendChild(
        el('path', {
          d: 'M0 -5.2 L2.0 -2.9 L0 -0.6 L-2.0 -2.9 Z M0 0.6 L2.0 2.9 L0 5.2 L-2.0 2.9 Z M-2.9 -2.0 L-0.6 0 L-2.9 2.0 L-5.2 0 Z M2.9 -2.0 L5.2 0 L2.9 2.0 L0.6 0 Z',
        })
      );
      break;
    case 'plum':
      g.appendChild(el('circle', { cx: 0, cy: 0, r: 4.1 }));
      break;
    case 'gold':
      g.appendChild(
        el('polygon', {
          points: '0,-5.3 1.45,-1.75 5.25,-1.55 2.2,0.85 3.25,4.6 0,2.45 -3.25,4.6 -2.2,0.85 -5.25,-1.55 -1.45,-1.75',
        })
      );
      break;
    case 'starlight':
    default:
      g.appendChild(
        el('path', {
          d: 'M0 -5.4 L1.25 -1.25 L5.4 0 L1.25 1.25 L0 5.4 L-1.25 1.25 L-5.4 0 L-1.25 -1.25 Z',
        })
      );
      break;
  }

  return g;
}

/**
 * Unlockable & special SVG bottle geometries in viewBox="0 0 100 220".
 * All rest cleanly on y=206 so shelf alignment and pouring geometry stay exact.
 */
const BOTTLE_SHAPES = {
  apothecary: {
    bodyPath:
      'M36 46 L64 46 L64 74 C80 86 88 106 88 142 C88 186 72 206 50 206 C28 206 12 186 12 142 C12 106 20 86 36 74 Z',
    rimRect: { x: 29, y: 38, w: 42, h: 10, rx: 5 },
    corkRect: { x: 37, y: 17, w: 26, h: 25, rx: 6 },
    highlightPath: 'M24 114 C19 132 19 156 26 176',
    highlightDot: 'M28 98 C26 101 25 104 25 106',
    liquidTopY: 78,
    liquidBottomY: 204,
    ribbonY: 136,
    crestY: 64,
    bandX: 11,
    bandW: 78,
  },
  vial: {
    bodyPath:
      'M26 42 L74 42 L74 176 C74 195 64 206 50 206 C36 206 26 195 26 176 Z',
    rimRect: { x: 20, y: 34, w: 60, h: 10, rx: 5 },
    corkRect: { x: 31, y: 15, w: 38, h: 23, rx: 6 },
    highlightPath: 'M34 62 L34 174',
    highlightDot: 'M34 50 L34 54',
    liquidTopY: 64,
    liquidBottomY: 204,
    ribbonY: 130,
    crestY: 54,
    bandX: 23,
    bandW: 54,
  },
  decanter: {
    bodyPath:
      'M37 46 L63 46 L63 72 L88 112 L82 186 L62 206 L38 206 L18 186 L12 112 L37 72 Z',
    rimRect: { x: 30, y: 38, w: 40, h: 10, rx: 4 },
    corkRect: { x: 38, y: 17, w: 24, h: 25, rx: 5 },
    highlightPath: 'M22 116 L26 178',
    highlightDot: 'M31 86 L25 100',
    liquidTopY: 78,
    liquidBottomY: 204,
    ribbonY: 140,
    crestY: 62,
    bandX: 11,
    bandW: 78,
  },
  jar: {
    bodyPath:
      'M28 52 L72 52 L72 68 C84 74 88 86 88 104 L88 182 C88 198 76 206 50 206 C24 206 12 198 12 182 L12 104 C12 86 16 74 28 68 Z',
    rimRect: { x: 22, y: 44, w: 56, h: 11, rx: 5 },
    corkRect: { x: 30, y: 24, w: 40, h: 24, rx: 6 },
    highlightPath: 'M22 96 L22 178',
    highlightDot: 'M22 82 L22 87',
    liquidTopY: 74,
    liquidBottomY: 204,
    ribbonY: 138,
    crestY: 63,
    bandX: 11,
    bandW: 78,
  },
  crescent: {
    bodyPath:
      'M38 46 L62 46 L62 72 C84 84 92 116 88 152 C84 186 68 206 48 206 C24 206 10 184 12 146 C14 114 28 96 38 72 Z',
    rimRect: { x: 31, y: 38, w: 38, h: 10, rx: 5 },
    corkRect: { x: 39, y: 17, w: 22, h: 25, rx: 6 },
    highlightPath: 'M22 126 C18 148 21 172 30 186',
    highlightDot: 'M29 108 C27 112 25 116 24 118',
    liquidTopY: 78,
    liquidBottomY: 204,
    ribbonY: 138,
    crestY: 63,
    bandX: 11,
    bandW: 78,
  },
  thimble: {
    bodyPath:
      'M18 118 L82 118 L84 180 C84 198 70 206 50 206 C30 206 16 198 16 180 Z',
    rimRect: { x: 12, y: 110, w: 76, h: 9, rx: 4 },
    corkRect: null,
    highlightPath: 'M24 134 L24 182',
    highlightDot: 'M24 124 L24 128',
    liquidTopY: 128,
    liquidBottomY: 204,
    ribbonY: 164,
    crestY: 112,
    bandX: 15,
    bandW: 70,
  },
  cauldron: {
    bodyPath:
      'M26 74 L74 74 L73 90 C88 102 93 128 89 162 C85 192 70 206 50 206 C30 206 15 192 11 162 C7 128 12 102 27 90 Z',
    rimRect: { x: 18, y: 65, w: 64, h: 11, rx: 5 },
    corkRect: { x: 29, y: 44, w: 42, h: 23, rx: 6 },
    highlightPath: 'M21 128 C18 152 21 174 30 188',
    highlightDot: 'M24 112 C23 116 22 119 22 121',
    liquidTopY: 96,
    liquidBottomY: 204,
    ribbonY: 146,
    crestY: 82,
    bandX: 10,
    bandW: 80,
  },
  vat: {
    viewBoxW: 148,
    viewBoxH: 220,
    bodyPath:
      'M52 44 L96 44 L98 62 C122 74 134 102 134 138 C134 180 114 196 74 196 C34 196 14 180 14 138 C14 102 26 74 50 62 Z',
    rimRect: { x: 40, y: 34, w: 68, h: 11, rx: 5 },
    corkRect: { x: 52, y: 14, w: 44, h: 24, rx: 6 },
    highlightPath: 'M30 106 C24 128 25 154 35 174',
    highlightDot: 'M35 88 C32 92 31 96 30 99',
    liquidTopY: 66,
    liquidBottomY: 194,
    ribbonY: 130,
    crestY: 56,
    bandX: 14,
    bandW: 120,
    cradle: true,
  },
};

function getEffectiveBottleShape(bottle, styleId) {
  if (bottle.pourOnly) return BOTTLE_SHAPES.vat;
  if (bottle.stagingOnly) return BOTTLE_SHAPES.thimble;
  if (bottle.blend) return BOTTLE_SHAPES.cauldron;
  if (typeof styleId === 'string' && UNLOCKABLE_STYLES.has(styleId) && Object.hasOwn(BOTTLE_SHAPES, styleId)) {
    return BOTTLE_SHAPES[styleId];
  }
  return BOTTLE_SHAPES.apothecary;
}

function el(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  return node;
}

/**
 * Computes balanced 1-, 2-, or 3-row layout and responsive bottle dimensions for iPad, Split View & phone screens.
 */
export function computeLayoutMetrics(bottleCount, stageWidth, stageHeight, hasGiantVat = false) {
  const safeCount = Math.max(1, Math.floor(Number(bottleCount) || 1));
  const safeW = Math.max(240, stageWidth || 360);
  const safeH = Math.max(160, stageHeight || 400);

  const stagePadX = 12;
  const shelfPadX = safeW <= 500 ? 8 : 20;
  const innerRowW = Math.max(180, safeW - stagePadX - shelfPadX * 2);

  const stagePadV = 20;
  const shelfPadTop = safeH <= 460 ? 8 : 14;
  const shelfPadBot = safeH <= 460 ? 16 : 20;
  const rowPadV = shelfPadTop + shelfPadBot;

  const candidates = [1];
  if (safeCount >= 4) candidates.push(2);
  if (safeCount >= 7) candidates.push(3);

  let best = null;
  for (const rows of candidates) {
    const maxPerRow = Math.ceil(safeCount / rows);
    const rowGap =
      rows === 1
        ? 0
        : rows === 2
          ? Math.max(22, Math.min(36, Math.floor(safeH * 0.045)))
          : Math.max(12, Math.min(26, Math.floor(safeH * 0.03)));

    const effectiveCols = maxPerRow + (hasGiantVat ? 0.48 : 0);
    const gap = Math.max(6, Math.min(30, Math.floor(innerRowW / (maxPerRow * 5.2))));
    const maxWByWidth = (innerRowW - gap * Math.max(0, maxPerRow - 1)) / effectiveCols;

    const availRowH = Math.max(
      56,
      (safeH - stagePadV - rows * rowPadV - (rows - 1) * rowGap) / rows
    );
    const maxHByHeight = rows === 1 ? Math.min(availRowH, safeH * 0.78) : availRowH;
    const maxWByHeight = maxHByHeight / 2.2;

    const fitW = Math.floor(Math.min(118, maxWByWidth, maxWByHeight));
    const bottleW = Math.max(24, fitW);
    const bottleH = Math.floor(bottleW * 2.2);

    const cand = {
      rows,
      maxPerRow,
      bottleW,
      bottleH,
      gap,
      rowGap,
      shelfPadX,
      shelfPadTop,
      shelfPadBot,
    };

    if (!best) {
      best = cand;
    } else if (cand.bottleW >= best.bottleW + 4 || (best.bottleW < 46 && cand.bottleW > best.bottleW)) {
      best = cand;
    }
  }

  return best;
}

/**
 * Shared SVG builder for both live shelf slots and Twist Discovery popup previews.
 */
function buildBottleSvg(bottle, idPrefix, options) {
  const { styleId, showSymbols = false, forceShowCork = false } = options;
  const shape = getEffectiveBottleShape(bottle, styleId);
  const vbW = shape.viewBoxW || 100;
  const vbH = shape.viewBoxH || 220;
  const cx = vbW / 2;
  const clipId = `${idPrefix}-clip`;
  const corkGradId = `${idPrefix}-cork`;
  const starGradId = `${idPrefix}-star`;

  const svg = el('svg', {
    class: 'bottle-svg',
    viewBox: `0 0 ${vbW} ${vbH}`,
    'aria-hidden': 'true',
  });

  // Defs
  const defs = el('defs');
  const clipPath = el('clipPath', { id: clipId });
  clipPath.appendChild(el('path', { d: shape.bodyPath }));
  defs.appendChild(clipPath);

  const corkGrad = el('linearGradient', { id: corkGradId, x1: '0', y1: '0', x2: '1', y2: '0' });
  corkGrad.appendChild(el('stop', { offset: '0%', 'stop-color': '#92623f' }));
  corkGrad.appendChild(el('stop', { offset: '45%', 'stop-color': '#c79367' }));
  corkGrad.appendChild(el('stop', { offset: '100%', 'stop-color': '#784d2f' }));
  defs.appendChild(corkGrad);

  const starGrad = el('linearGradient', { id: starGradId, x1: '0', y1: '0', x2: '1', y2: '1' });
  starGrad.appendChild(el('stop', { offset: '0%', 'stop-color': '#d4f1ff' }));
  starGrad.appendChild(el('stop', { offset: '52%', 'stop-color': '#f5d5ff' }));
  starGrad.appendChild(el('stop', { offset: '100%', 'stop-color': '#fff0b3' }));
  defs.appendChild(starGrad);

  svg.appendChild(defs);

  // 1. Wooden Cork (shown when complete or when Corked Empty Reserve is locked)
  if (shape.corkRect) {
    const corkGroup = el('g', { class: 'bottle-cork' });
    if (forceShowCork) {
      corkGroup.style.opacity = '1';
      corkGroup.style.transform = 'translateY(0)';
    }
    corkGroup.appendChild(
      el('rect', {
        x: shape.corkRect.x,
        y: shape.corkRect.y,
        width: shape.corkRect.w,
        height: shape.corkRect.h,
        rx: shape.corkRect.rx,
        fill: `url(#${corkGradId})`,
        stroke: 'rgba(60,34,16,0.45)',
        'stroke-width': '1.5',
      })
    );
    corkGroup.appendChild(
      el('rect', {
        x: shape.corkRect.x + 5,
        y: shape.corkRect.y + 4,
        width: 5,
        height: shape.corkRect.h - 8,
        rx: 2.5,
        fill: 'rgba(255,230,200,0.28)',
      })
    );
    svg.appendChild(corkGroup);
  }

  // 2. Liquid layers clipped strictly to glass interior
  const liqGroup = el('g', { 'clip-path': `url(#${clipId})`, class: 'liquid-group' });
  const capacity = Math.max(1, Math.min(16, Math.floor(Number(bottle.capacity) || 4)));
  const totalFillH = shape.liquidBottomY - shape.liquidTopY;
  const unitH = totalFillH / capacity;
  const safeBottleNum = Number.isFinite(Number(bottle.id)) ? Math.abs(Math.floor(Number(bottle.id))) : 0;

  for (let i = 0; i < bottle.layers.length; i++) {
    const colorId = bottle.layers[i];
    const safeCol = safeColor(colorId);
    const isHidden = isLayerHidden(bottle, i);
    const segBottom = shape.liquidBottomY - i * unitH;
    const segTop = segBottom - unitH;

    const fillVal = isHidden
      ? 'var(--mystery-bg)'
      : colorId === 'starlight'
        ? `url(#${starGradId})`
        : `var(--p-${safeCol})`;

    // Tiny +1px overlap prevents hairline seams between identical layers
    const rect = el('rect', {
      class: 'liquid-segment',
      'data-layer-index': i,
      x: 4,
      y: segTop - 0.5,
      width: vbW - 8,
      height: unitH + 1.2,
      fill: fillVal,
    });
    liqGroup.appendChild(rect);

    if (isHidden) {
      liqGroup.appendChild(
        el('line', {
          x1: 10,
          y1: segTop,
          x2: vbW - 10,
          y2: segTop,
          stroke: 'var(--mystery-stroke)',
          'stroke-width': '1.2',
          'stroke-dasharray': '4 3',
        })
      );
      liqGroup.appendChild(
        el('line', {
          x1: 10,
          y1: segBottom,
          x2: vbW - 10,
          y2: segBottom,
          stroke: 'var(--mystery-stroke)',
          'stroke-width': '1.2',
          'stroke-dasharray': '4 3',
        })
      );
      const q = el('text', {
        class: 'mystery-q',
        x: cx,
        y: segTop + unitH / 2 + 1,
      });
      q.textContent = '?';
      liqGroup.appendChild(q);
    } else {
      const prevColor = i > 0 ? bottle.layers[i - 1] : null;
      const prevHidden = i > 0 ? isLayerHidden(bottle, i - 1) : false;
      if (i > 0 && (prevColor !== colorId || prevHidden)) {
        liqGroup.appendChild(
          el('line', {
            x1: 10,
            y1: segBottom,
            x2: vbW - 10,
            y2: segBottom,
            stroke: 'rgba(0,0,0,0.14)',
            'stroke-width': '1',
          })
        );
      }

      const symSize = capacity >= 6 ? 10.5 : 12.5;
      if (colorId === 'starlight') {
        liqGroup.appendChild(
          createAlchemySymbolNode('starlight', cx, segTop + unitH / 2, symSize, 'starlight-glyph', i)
        );
      } else if (showSymbols) {
        liqGroup.appendChild(
          createAlchemySymbolNode(safeCol, cx, segTop + unitH / 2, symSize, 'liquid-symbol', i)
        );
      }
    }
  }

  // Meniscus surface glow on topmost liquid layer
  if (bottle.layers.length > 0) {
    const topIdx = bottle.layers.length - 1;
    const topColor = safeColor(bottle.layers[topIdx]);
    const topY = shape.liquidBottomY - bottle.layers.length * unitH;
    const isTopHidden = isLayerHidden(bottle, topIdx);

    liqGroup.appendChild(
      el('ellipse', {
        class: 'liquid-meniscus',
        cx,
        cy: topY,
        rx: vbW * 0.38,
        ry: 4.5,
        fill: isTopHidden ? 'rgba(255,255,255,0.22)' : `var(--p-${topColor}-hi)`,
        opacity: '0.72',
      })
    );

    if (bottle.layers.length >= 2) {
      liqGroup.appendChild(
        el('circle', {
          cx: cx - 14 + ((safeBottleNum * 7) % 10),
          cy: shape.liquidBottomY - unitH * 0.7,
          r: 2.6,
          fill: 'rgba(255,255,255,0.28)',
        })
      );
      liqGroup.appendChild(
        el('circle', {
          cx: cx + 10 - ((safeBottleNum * 5) % 8),
          cy: shape.liquidBottomY - unitH * 1.45,
          r: 1.9,
          fill: 'rgba(255,255,255,0.24)',
        })
      );
    }
  }
  svg.appendChild(liqGroup);

  // 2b. Heavy Brass & Timber Cradle + Graduation Ticks for Grand Elixir Vat
  if (shape.cradle) {
    const cradleGroup = el('g', { class: 'vat-cradle' });
    cradleGroup.appendChild(
      el('path', {
        d: 'M24 180 L18 206 L36 206 L44 190 Z',
        fill: '#8b5e34',
        stroke: '#f3c677',
        'stroke-width': '1.6',
        'stroke-linejoin': 'round',
      })
    );
    cradleGroup.appendChild(
      el('path', {
        d: 'M124 180 L130 206 L112 206 L104 190 Z',
        fill: '#8b5e34',
        stroke: '#f3c677',
        'stroke-width': '1.6',
        'stroke-linejoin': 'round',
      })
    );
    cradleGroup.appendChild(
      el('path', {
        d: 'M20 176 Q74 202 128 176',
        fill: 'none',
        stroke: '#f3c677',
        'stroke-width': '3.5',
        'stroke-linecap': 'round',
      })
    );
    cradleGroup.appendChild(
      el('path', {
        d: 'M18 140 Q74 152 130 140',
        fill: 'none',
        stroke: 'rgba(243, 198, 119, 0.45)',
        'stroke-width': '2',
        'stroke-linecap': 'round',
      })
    );
    const halfCap = Math.max(1, Math.floor(capacity / 2));
    for (let t = 1; t < capacity; t++) {
      const ty = shape.liquidBottomY - t * unitH;
      const isMajor = t % halfCap === 0;
      cradleGroup.appendChild(
        el('line', {
          x1: 21,
          y1: ty,
          x2: isMajor ? 31 : 27,
          y2: ty,
          stroke: 'var(--glass-highlight)',
          'stroke-width': isMajor ? '1.6' : '1.1',
          opacity: isMajor ? '0.68' : '0.42',
          'stroke-linecap': 'round',
        })
      );
    }
    svg.appendChild(cradleGroup);
  }

  // 3. Glass Body Outline, Rim & Specular Reflections
  svg.appendChild(
    el('path', {
      d: shape.bodyPath,
      fill: 'var(--glass-fill)',
      stroke: 'var(--glass-stroke)',
      'stroke-width': '3.4',
      'stroke-linejoin': 'round',
    })
  );

  svg.appendChild(
    el('rect', {
      x: shape.rimRect.x,
      y: shape.rimRect.y,
      width: shape.rimRect.w,
      height: shape.rimRect.h,
      rx: shape.rimRect.rx,
      fill: 'var(--glass-fill)',
      stroke: 'var(--glass-stroke)',
      'stroke-width': '2.6',
    })
  );

  svg.appendChild(
    el('path', {
      d: shape.highlightPath,
      fill: 'none',
      stroke: 'var(--glass-highlight)',
      'stroke-width': '3.5',
      'stroke-linecap': 'round',
    })
  );
  svg.appendChild(
    el('path', {
      d: shape.highlightDot,
      fill: 'none',
      stroke: 'var(--glass-highlight)',
      'stroke-width': '3',
      'stroke-linecap': 'round',
    })
  );

  // 4. Layered Recipe Flask guide gems
  if (Array.isArray(bottle.recipe)) {
    const recipeGroup = el('g', { class: 'recipe-guides' });
    for (let i = 0; i < bottle.recipe.length; i++) {
      const yMid = shape.liquidBottomY - i * unitH - unitH / 2;
      const filled = i < bottle.layers.length;
      const isNext = i === bottle.layers.length;
      const rColor = safeColor(bottle.recipe[i]);

      if (filled) {
        // Place subtle completed check dot near right edge so center liquid symbol stays unobstructed
        recipeGroup.appendChild(
          el('circle', {
            cx: cx + 26,
            cy: yMid,
            r: 3.2,
            fill: `var(--p-${rColor})`,
            stroke: '#ffffff',
            'stroke-width': '1.2',
            opacity: '0.88',
          })
        );
        continue;
      }

      recipeGroup.appendChild(
        el('circle', {
          cx,
          cy: yMid,
          r: isNext ? 8.5 : 6.5,
          fill: `var(--p-${rColor})`,
          stroke: isNext ? 'var(--accent-strong)' : 'rgba(255,255,255,0.62)',
          'stroke-width': isNext ? 2.4 : 1.5,
          opacity: '0.96',
        })
      );

      if (isNext) {
        recipeGroup.appendChild(
          el('circle', {
            cx,
            cy: yMid,
            r: 11.5,
            fill: 'none',
            stroke: 'var(--accent-strong)',
            'stroke-width': '1.4',
            'stroke-dasharray': '3 2',
          })
        );
      }

      if (showSymbols) {
        recipeGroup.appendChild(
          createAlchemySymbolNode(rColor, cx, yMid, isNext ? 9.5 : 7.8, 'recipe-symbol')
        );
      }
    }
    svg.appendChild(recipeGroup);
  }

  // 5. Elixir Blending Cauldron ingredient tracker badge (positioned in collar above layers)
  if (bottle.blend && !bottle.blend.brewed) {
    const [cA, cB] = bottle.blend.colors;
    const countA = bottle.layers.filter((c) => c === cA).length;
    const countB = bottle.layers.filter((c) => c === cB).length;
    const badge = el('g', { class: 'cauldron-badge' });
    const badgeY = 66;
    const pipY = badgeY + 12;

    badge.appendChild(
      el('rect', {
        x: 12,
        y: badgeY,
        width: 76,
        height: 24,
        rx: 12,
        fill: 'rgba(20, 15, 32, 0.90)',
        stroke: 'var(--accent)',
        'stroke-width': '1.5',
      })
    );

    const pips = [
      { x: 23, color: cA, lit: countA >= 1 },
      { x: 38, color: cA, lit: countA >= 2 },
      { x: 62, color: cB, lit: countB >= 1 },
      { x: 77, color: cB, lit: countB >= 2 },
    ];
    for (const p of pips) {
      const safePCol = safeColor(p.color);
      badge.appendChild(
        el('circle', {
          cx: p.x,
          cy: pipY,
          r: 6.0,
          fill: `var(--p-${safePCol})`,
          opacity: p.lit ? '1' : '0.42',
          stroke: p.lit ? '#ffffff' : 'rgba(255,255,255,0.5)',
          'stroke-width': p.lit ? '1.5' : '0.9',
        })
      );
      if (showSymbols) {
        badge.appendChild(
          createAlchemySymbolNode(safePCol, p.x, pipY, 7.6, 'cauldron-pip-symbol')
        );
      }
    }
    svg.appendChild(badge);
  }

  // 6. Color-Keyed Gemstone Crest (when targetColor is set)
  if (bottle.targetColor) {
    const safeTarget = safeColor(bottle.targetColor);
    const crest = el('g', { class: 'crest-badge' });
    const cy = shape.crestY;
    const crestR = bottle.pourOnly ? 13 : 11;
    const gemR = bottle.pourOnly ? 8 : 6.5;
    crest.appendChild(
      el('circle', {
        cx,
        cy,
        r: crestR,
        fill: 'var(--surface-strong)',
        stroke: 'var(--accent)',
        'stroke-width': '2',
      })
    );
    crest.appendChild(
      el('circle', {
        cx,
        cy,
        r: gemR,
        fill: `var(--p-${safeTarget})`,
      })
    );
    if (showSymbols) {
      crest.appendChild(
        createAlchemySymbolNode(safeTarget, cx, cy, bottle.pourOnly ? 9.5 : 8.2, 'crest-symbol')
      );
    }
    svg.appendChild(crest);
  }

  // Subtle downward pour-in cue on an empty Grand Vat
  if (bottle.pourOnly && bottle.layers.length === 0) {
    const cue = el('path', {
      class: 'vat-pour-cue',
      d: `M${cx - 7} 118 L${cx} 127 L${cx + 7} 118 Z`,
      fill: 'var(--accent)',
      opacity: '0.68',
    });
    svg.appendChild(cue);
  }

  // 7. Locks & Seals (Ribboned/Corked, Color-Keyed Seal, or Melting Frost Runes)
  const bandX = shape.bandX ?? 11;
  const bandW = shape.bandW ?? 78;
  if (bottle.locked) {
    const rib = el('g', { class: 'ribbon-group' });
    const ry = shape.ribbonY;
    rib.appendChild(
      el('rect', {
        x: bandX,
        y: ry - 9,
        width: bandW,
        height: 18,
        rx: 5,
        fill: '#8e2c48',
        stroke: '#f3c677',
        'stroke-width': '1.6',
      })
    );
    rib.appendChild(
      el('circle', {
        cx,
        cy: ry,
        r: 12,
        fill: '#b5385a',
        stroke: '#f6d58e',
        'stroke-width': '2',
      })
    );
    rib.appendChild(
      el('path', {
        d: `M${cx} ${ry - 5.5} L${cx + 1.4} ${ry - 1.4} L${cx + 5.5} ${ry} L${cx + 1.4} ${ry + 1.4} L${cx} ${ry + 5.5} L${cx - 1.4} ${ry + 1.4} L${cx - 5.5} ${ry} L${cx - 1.4} ${ry - 1.4} Z`,
        fill: '#fce4a6',
      })
    );
    svg.appendChild(rib);
  } else if (bottle.lockedByColor) {
    const safeLockCol = safeColor(bottle.lockedByColor);
    const sealGroup = el('g', { class: 'ribbon-group' });
    const ry = shape.ribbonY;
    sealGroup.appendChild(
      el('rect', {
        x: bandX,
        y: ry - 9,
        width: bandW,
        height: 18,
        rx: 5,
        fill: '#261d34',
        stroke: `var(--p-${safeLockCol})`,
        'stroke-width': '2',
      })
    );
    sealGroup.appendChild(
      el('circle', {
        cx,
        cy: ry,
        r: 12,
        fill: '#261d34',
        stroke: '#f6d58e',
        'stroke-width': '2',
      })
    );
    sealGroup.appendChild(
      el('circle', {
        cx,
        cy: ry,
        r: 7,
        fill: `var(--p-${safeLockCol})`,
      })
    );
    if (showSymbols) {
      sealGroup.appendChild(createAlchemySymbolNode(safeLockCol, cx, ry, 8.2, 'seal-symbol'));
    }
    svg.appendChild(sealGroup);
  } else if (bottle.frostMoves && bottle.frostMoves > 0) {
    const frostGroup = el('g', { class: 'frost-group' });
    const ry = shape.ribbonY;
    const frostX = Math.max(bandX, cx - Math.min(bandW, 64) / 2);
    const frostW = Math.min(bandW, 64);
    frostGroup.appendChild(
      el('path', {
        d: shape.bodyPath,
        fill: 'rgba(176, 232, 255, 0.16)',
        stroke: 'rgba(220, 246, 255, 0.72)',
        'stroke-width': '2.2',
      })
    );
    frostGroup.appendChild(
      el('rect', {
        x: frostX,
        y: ry - 12,
        width: frostW,
        height: 24,
        rx: 8,
        fill: 'rgba(182, 234, 255, 0.94)',
        stroke: '#ffffff',
        'stroke-width': '1.8',
      })
    );
    const flakeX = cx - 9;
    frostGroup.appendChild(
      el('path', {
        d: `M${flakeX} ${ry - 5} L${flakeX} ${ry + 5} M${flakeX - 4.3} ${ry - 2.5} L${flakeX + 4.3} ${ry + 2.5} M${flakeX - 4.3} ${ry + 2.5} L${flakeX + 4.3} ${ry - 2.5}`,
        fill: 'none',
        stroke: '#133b56',
        'stroke-width': '1.7',
        'stroke-linecap': 'round',
      })
    );
    const fText = el('text', {
      x: cx + 7,
      y: ry + 0.5,
      fill: '#133b56',
      'font-size': '13',
      'font-weight': '800',
      'text-anchor': 'middle',
      'dominant-baseline': 'central',
    });
    fText.textContent = String(bottle.frostMoves);
    frostGroup.appendChild(fText);
    svg.appendChild(frostGroup);
  }

  return svg;
}

function buildBottleAriaLabel(bottle, idx, complete, locked) {
  const cap = Math.max(1, Math.min(16, Math.floor(Number(bottle.capacity) || 4)));
  const parts = [`Flask ${idx + 1}`];

  if (bottle.pourOnly) {
    const targetName = bottle.targetColor ? own(COLOR_LABELS, bottle.targetColor, bottle.targetColor) : 'matching';
    parts.push(`Grand Vat, only accepts ${targetName}`);
  } else if (bottle.stagingOnly) {
    parts.push('2-unit tasting cup');
  } else if (bottle.recipe) {
    if (!complete && bottle.layers.length < bottle.recipe.length) {
      const nextName = own(COLOR_LABELS, bottle.recipe[bottle.layers.length], bottle.recipe[bottle.layers.length]);
      parts.push(`Recipe flask, needs ${nextName} next`);
    } else {
      parts.push('Recipe flask');
    }
  } else if (bottle.blend) {
    if (bottle.blend.brewed) {
      const resName = own(COLOR_LABELS, bottle.blend.result, bottle.blend.result);
      parts.push(`Brewed ${resName} Cauldron`);
    } else {
      const [cA, cB] = bottle.blend.colors;
      parts.push(`Blending Cauldron for ${own(COLOR_LABELS, cA, cA)} and ${own(COLOR_LABELS, cB, cB)}`);
    }
  } else if (bottle.targetColor) {
    const targetName = own(COLOR_LABELS, bottle.targetColor, bottle.targetColor);
    parts.push(`Crested with ${targetName}`);
  }

  if (locked) {
    if (bottle.lockedByColor) {
      parts.push(`sealed by ${own(COLOR_LABELS, bottle.lockedByColor, bottle.lockedByColor)} gemstone`);
    } else if (bottle.frostMoves > 0) {
      parts.push(`frozen, ${bottle.frostMoves} ${bottle.frostMoves === 1 ? 'pour' : 'pours'} to thaw`);
    } else if (bottle.layers.length === 0) {
      parts.push('corked empty reserve');
    } else {
      parts.push('sealed by velvet ribbon');
    }
  } else if (complete) {
    parts.push('completed');
  }

  if (bottle.layers.length === 0) {
    parts.push(`empty, capacity ${cap}`);
  } else {
    const layerNames = [];
    for (let i = bottle.layers.length - 1; i >= 0; i--) {
      if (isLayerHidden(bottle, i)) {
        layerNames.push('hidden');
      } else {
        layerNames.push(own(COLOR_LABELS, bottle.layers[i], bottle.layers[i]));
      }
    }
    parts.push(`top to bottom: ${layerNames.join(', ')}`);
    parts.push(`${bottle.layers.length} of ${cap} filled`);
  }

  return parts.join(', ');
}

/**
 * Builds an interactive SVG potion flask element for a bottle state on the shelf.
 */
export function createBottleElement(bottle, idx, options) {
  const { styleId, showSymbols, selected, hintRole, hasVariableCap } = options;
  const complete = isBottleComplete(bottle);
  const locked = isBottleLocked(bottle);

  const slot = document.createElement('button');
  slot.type = 'button';
  slot.className = 'bottle-slot';
  slot.dataset.index = String(idx);
  slot.setAttribute('aria-label', buildBottleAriaLabel(bottle, idx, complete, locked));
  slot.setAttribute('aria-pressed', selected ? 'true' : 'false');
  slot.setAttribute('aria-disabled', complete || locked ? 'true' : 'false');

  if (selected) slot.classList.add('selected');
  if (complete) slot.classList.add('completed');
  if (locked) slot.classList.add('locked');
  if (bottle.locked && bottle.layers.length === 0) slot.classList.add('locked-empty');
  if (bottle.stagingOnly) slot.classList.add('staging-cup');
  if (bottle.pourOnly) slot.classList.add('giant-vat');
  if (bottle.recipe) slot.classList.add('recipe-flask');
  if (bottle.blend) slot.classList.add('cauldron-flask');
  if (hasVariableCap) slot.classList.add('variable-cap');
  if (bottle.capacity === 3) slot.classList.add('cap-3');
  if (bottle.capacity === 4) slot.classList.add('cap-4');
  if (bottle.capacity === 5) slot.classList.add('cap-5');
  if (bottle.capacity === 6) slot.classList.add('cap-6');
  if (hintRole === 'source') slot.classList.add('hint-source');
  if (hintRole === 'target') slot.classList.add('hint-target');

  const safeSlotId = Number.isFinite(Number(bottle.id)) ? Math.abs(Math.floor(Number(bottle.id))) : idx;
  const svg = buildBottleSvg(bottle, `flask-${idx}-${safeSlotId}`, {
    styleId,
    showSymbols,
  });
  slot.appendChild(svg);

  // Subtle vessel / capacity badges
  let pillText = null;
  if (bottle.pourOnly) {
    pillText = `${bottle.layers.length}/${bottle.capacity}`;
  } else if (bottle.stagingOnly) {
    pillText = '2u Cup';
  } else if (bottle.recipe && !complete) {
    pillText = 'Recipe';
  } else if (bottle.blend) {
    const resName = own(COLOR_LABELS, bottle.blend.result, 'Blend');
    pillText = bottle.blend.brewed ? resName : `→ ${resName}`;
  } else if (hasVariableCap && bottle.capacity !== 4) {
    pillText = `${bottle.capacity}`;
  }

  if (pillText) {
    const pill = document.createElement('span');
    pill.className = 'cap-pill';
    pill.textContent = pillText;
    slot.appendChild(pill);
  }

  return slot;
}

/**
 * Renders a crisp preview SVG for the First-Time Twist Discovery popup modal.
 */
export function createTwistPreviewSvg(sampleBottle, styleId, showSymbols = false) {
  const complete = isBottleComplete(sampleBottle);
  const corkedEmpty = Boolean(sampleBottle.locked && sampleBottle.layers.length === 0);
  const svg = buildBottleSvg(sampleBottle, `twist-prev-${sampleBottle.id}`, {
    styleId,
    showSymbols,
    forceShowCork: complete || corkedEmpty,
  });
  svg.setAttribute('class', 'twist-preview-svg');
  return svg;
}

/**
 * Renders a crisp miniature preview SVG of a bottle style for the Collection tab
 * (filled with 3 sample potion layers from the active palette + cork).
 */
export function createBottlePreviewSvg(styleId) {
  const sample = {
    id: 888,
    capacity: 4,
    layers: ['amethyst', 'teal', 'amber'],
    hiddenCount: 0,
    hiddenIndices: [],
    locked: false,
    lockedByColor: null,
    frostMoves: 0,
    targetColor: null,
    stagingOnly: false,
    recipe: null,
    blend: null,
  };
  const svg = buildBottleSvg(sample, `preview-${styleId}`, {
    styleId,
    showSymbols: false,
    forceShowCork: true,
  });
  svg.setAttribute('class', 'bottle-preview-svg');
  return svg;
}

/**
 * Refreshes an existing bottle slot's SVG & completion classes in place,
 * preserving active pouring transforms and animating newly seated corks cleanly.
 */
export function updateBottleSlotVisual(slot, bottle, idx, options) {
  if (!slot) return;
  const wasCompleted = slot.classList.contains('completed');
  const fresh = createBottleElement(bottle, idx, options);
  const nowCompleted = fresh.classList.contains('completed');
  const preservePouring = slot.classList.contains('pouring-source');
  const preserveTransform = slot.style.transform;

  slot.className = fresh.className;
  if (!wasCompleted && nowCompleted) {
    // Allow cork drop-in CSS transition to animate smoothly on the next frame
    slot.classList.remove('completed');
  }
  if (preservePouring) {
    slot.classList.add('pouring-source');
    slot.style.transform = preserveTransform;
  }
  slot.setAttribute('aria-label', fresh.getAttribute('aria-label'));
  slot.setAttribute('aria-pressed', fresh.getAttribute('aria-pressed'));
  slot.setAttribute('aria-disabled', fresh.getAttribute('aria-disabled'));
  slot.replaceChildren(...fresh.childNodes);

  if (!wasCompleted && nowCompleted) {
    void slot.offsetWidth;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        slot.classList.add('completed');
      });
    });
  }
}

/**
 * Animates a physical, rim-to-rim pouring sequence across any combination of bottle shapes.
 */
export function animatePourSequence(params) {
  const {
    srcSlot,
    dstSlot,
    srcBottle,
    dstBottle,
    colorId,
    movedCount,
    styleId,
    onPourStart,
    signal,
  } = params;

  const safeCol = safeColor(colorId);

  return new Promise((resolve) => {
    let settled = false;
    const timers = new Set();
    let rafId = null;
    let streamGroup = null;
    let srcNeckFlow = null;
    let srcDrainRect = null;
    let srcLiveMeniscus = null;
    let dstRiseRect = null;
    let dstLiveMeniscus = null;
    let dstRippleRing = null;

    const addTimer = (fn, ms) => {
      const id = setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
      return id;
    };

    const onAbort = () => finish(true);

    const finish = (restoreSlot = true) => {
      if (settled) return;
      settled = true;
      for (const t of timers) clearTimeout(t);
      timers.clear();
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (signal) {
        try {
          signal.removeEventListener('abort', onAbort);
        } catch (_) {}
      }
      for (const n of [
        streamGroup,
        srcNeckFlow,
        srcDrainRect,
        srcLiveMeniscus,
        dstRiseRect,
        dstLiveMeniscus,
        dstRippleRing,
      ]) {
        if (n) {
          try {
            n.remove();
          } catch (_) {}
        }
      }
      if (restoreSlot && srcSlot) {
        try {
          srcSlot.classList.remove('pouring-source');
          srcSlot.style.transition = '';
          srcSlot.style.transform = '';
          srcSlot.style.transformOrigin = '';
        } catch (_) {}
      }
      resolve();
    };

    if (signal) {
      if (signal.aborted) {
        finish(true);
        return;
      }
      signal.addEventListener('abort', onAbort, { once: true });
    }

    if (!srcSlot || !dstSlot || !srcBottle || !dstBottle) {
      try {
        if (onPourStart) onPourStart();
      } catch (_) {}
      finish(true);
      return;
    }

    const reducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      try {
        if (onPourStart) onPourStart();
      } catch (_) {}
      addTimer(() => finish(true), 120);
      return;
    }

    try {
      const srcShape = getEffectiveBottleShape(srcBottle, styleId);
      const dstShape = getEffectiveBottleShape(dstBottle, styleId);
      const srcVbW = srcShape.viewBoxW || 100;
      const srcVbH = srcShape.viewBoxH || 220;
      const dstVbW = dstShape.viewBoxW || 100;
      const dstVbH = dstShape.viewBoxH || 220;
      const srcMouthNormY = (srcShape.rimRect.y + srcShape.rimRect.h * 0.5) / srcVbH;
      const dstMouthNormY = (dstShape.rimRect.y + dstShape.rimRect.h * 0.5) / dstVbH;

      // 1. Measure exact untransformed resting rect of srcSlot without visual jump
      const wasSelected = srcSlot.classList.contains('selected');
      srcSlot.style.transition = 'none';
      srcSlot.classList.remove('selected');
      srcSlot.style.transform = '';
      const srcRestRect = srcSlot.getBoundingClientRect();
      const dstRect = dstSlot.getBoundingClientRect();

      // Set pivot directly at the source flask mouth so rotating swings the body cleanly to the side
      srcSlot.style.transformOrigin = `50% ${(srcMouthNormY * 100).toFixed(2)}%`;
      if (wasSelected) {
        srcSlot.style.transform = 'translate(0px, -24px) scale(1.04)';
      }
      void srcSlot.offsetWidth;

      // 2. Choose approach side (avoiding viewport edge clipping on iPad Portrait/Landscape)
      const dstMouthX = dstRect.left + dstRect.width * 0.5;
      const dstMouthY = dstRect.top + dstRect.height * dstMouthNormY;

      let pourFromRight = srcRestRect.left >= dstRect.left;
      const neededSideSpace = srcRestRect.height * 0.88;
      if (pourFromRight && dstMouthX + neededSideSpace > window.innerWidth - 10) {
        if (dstMouthX - neededSideSpace >= 10 || dstMouthX >= window.innerWidth - dstMouthX) {
          pourFromRight = false;
        }
      } else if (!pourFromRight && dstMouthX - neededSideSpace < 10) {
        if (dstMouthX + neededSideSpace <= window.innerWidth - 10 || window.innerWidth - dstMouthX >= dstMouthX) {
          pourFromRight = true;
        }
      }

      // Position the pouring flask's mouth right beside/above the destination vessel's rim
      const goalMouthX = dstMouthX + (pourFromRight ? dstRect.width * 0.20 : -dstRect.width * 0.20);
      const goalMouthY = dstMouthY - dstRect.height * 0.085;

      const srcMouthRestX = srcRestRect.left + srcRestRect.width * 0.5;
      const srcMouthRestY = srcRestRect.top + srcRestRect.height * srcMouthNormY;
      const dx = goalMouthX - srcMouthRestX;
      const dy = goalMouthY - srcMouthRestY;

      const startTilt = pourFromRight ? -78 : 78;
      const endTilt = pourFromRight ? -102 : 102;

      srcSlot.classList.add('pouring-source');
      srcSlot.style.transition = 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)';

      rafId = requestAnimationFrame(() => {
        rafId = null;
        if (settled) return;
        srcSlot.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${startTilt}deg)`;
      });

      const streamOverlay = document.getElementById('pour-stream-overlay');
      let streamPath = null;
      let streamShine = null;
      let splashDot = null;
      if (streamOverlay) {
        streamGroup = el('g');
        streamPath = el('path', { class: 'pour-stream-path', d: '' });
        streamShine = el('path', { class: 'pour-stream-shine', d: '' });
        splashDot = el('ellipse', { class: 'pour-splash-dot', cx: 0, cy: 0, rx: 8, ry: 3 });
        streamGroup.appendChild(streamPath);
        streamGroup.appendChild(streamShine);
        streamGroup.appendChild(splashDot);
        streamOverlay.appendChild(streamGroup);
      }

      const srcCap = Math.max(1, Number(srcBottle.capacity) || 4);
      const dstCap = Math.max(1, Number(dstBottle.capacity) || 4);
      const srcTotalFillH = srcShape.liquidBottomY - srcShape.liquidTopY;
      const dstTotalFillH = dstShape.liquidBottomY - dstShape.liquidTopY;
      const srcUnitH = srcTotalFillH / srcCap;
      const dstUnitH = dstTotalFillH / dstCap;

      const srcStartLen = srcBottle.layers.length;
      const srcEndLen = srcStartLen - movedCount;
      const srcStartTopY = srcShape.liquidBottomY - srcStartLen * srcUnitH;
      const srcEndTopY = srcShape.liquidBottomY - srcEndLen * srcUnitH;

      const dstStartLen = dstBottle.layers.length;
      const dstEndLen = dstStartLen + movedCount;
      const dstStartTopY = dstShape.liquidBottomY - dstStartLen * dstUnitH;
      const dstEndTopY = dstShape.liquidBottomY - dstEndLen * dstUnitH;

      const travelMs = 240;
      const pourMs = Math.min(580, 320 + movedCount * 80);
      const returnMs = 250;

      addTimer(() => {
        if (settled) return;
        try {
          if (!srcSlot.isConnected || !dstSlot.isConnected) {
            finish(true);
            return;
          }
          try {
            if (onPourStart) onPourStart();
          } catch (_) {}

          srcSlot.style.transition = 'none';

          const srcStarGrad = srcSlot.querySelector('linearGradient[id$="-star"]');
          const dstStarGrad = dstSlot.querySelector('linearGradient[id$="-star"]');
          const srcPourFill =
            colorId === 'starlight' && srcStarGrad ? `url(#${srcStarGrad.id})` : `var(--p-${safeCol})`;
          const dstPourFill =
            colorId === 'starlight' && dstStarGrad ? `url(#${dstStarGrad.id})` : `var(--p-${safeCol})`;
          const pourHiFill =
            colorId === 'starlight' ? 'var(--p-starlight-hi)' : `var(--p-${safeCol}-hi)`;

          const srcLiqGroup = srcSlot.querySelector('.liquid-group');
          if (srcLiqGroup) {
            for (let i = srcEndLen; i < srcStartLen; i++) {
              srcLiqGroup.querySelectorAll(`[data-layer-index="${i}"]`).forEach((n) => {
                n.style.transition = 'none';
                n.style.opacity = '0';
              });
            }
            const staticMen = srcLiqGroup.querySelector('.liquid-meniscus');
            if (staticMen) {
              staticMen.style.transition = 'none';
              staticMen.style.opacity = '0';
            }

            const neckW = Math.max(12, srcShape.rimRect.w * 0.42);
            srcNeckFlow = el('rect', {
              x: srcVbW / 2 - neckW / 2,
              y: srcShape.rimRect.y,
              width: neckW,
              height: Math.max(4, srcStartTopY - srcShape.rimRect.y + 6),
              fill: srcPourFill,
              opacity: '0.94',
            });
            srcDrainRect = el('rect', {
              x: 4,
              y: srcStartTopY - 0.5,
              width: srcVbW - 8,
              height: Math.max(0, srcEndTopY - srcStartTopY + 1.4),
              fill: srcPourFill,
            });
            srcLiveMeniscus = el('ellipse', {
              cx: srcVbW / 2,
              cy: srcStartTopY,
              rx: srcVbW * 0.38,
              ry: 4.5,
              fill: pourHiFill,
              opacity: '0.75',
            });

            srcLiqGroup.appendChild(srcNeckFlow);
            srcLiqGroup.appendChild(srcDrainRect);
            srcLiqGroup.appendChild(srcLiveMeniscus);
          }

          const dstLiqGroup = dstSlot.querySelector('.liquid-group');
          if (dstLiqGroup) {
            const oldMen = dstLiqGroup.querySelector('.liquid-meniscus');
            if (oldMen) {
              oldMen.style.transition = 'none';
              oldMen.style.opacity = '0';
            }

            dstRiseRect = el('rect', {
              x: 4,
              y: dstStartTopY,
              width: dstVbW - 8,
              height: 0,
              fill: dstPourFill,
            });
            dstLiveMeniscus = el('ellipse', {
              cx: dstVbW / 2,
              cy: dstStartTopY,
              rx: dstVbW * 0.38,
              ry: 4.5,
              fill: pourHiFill,
              opacity: '0.82',
            });
            dstRippleRing = el('ellipse', {
              cx: dstVbW / 2,
              cy: dstStartTopY,
              rx: 12,
              ry: 3,
              fill: 'none',
              stroke: 'rgba(255,255,255,0.6)',
              'stroke-width': '1.6',
              opacity: '0',
            });

            dstLiqGroup.appendChild(dstRiseRect);
            dstLiqGroup.appendChild(dstLiveMeniscus);
            dstLiqGroup.appendChild(dstRippleRing);
          }

          const streamWidth = Math.max(5, Math.min(9.5, srcRestRect.width * 0.088));
          const rimHalfPx = ((srcShape.rimRect.w * 0.36) / srcVbW) * srcRestRect.width;

          if (streamPath) {
            streamPath.setAttribute('stroke', `var(--p-${safeCol})`);
            streamPath.setAttribute('stroke-width', streamWidth.toFixed(1));
            streamPath.classList.add('active');
          }
          if (streamShine) {
            streamShine.setAttribute('stroke-width', (streamWidth * 0.32).toFixed(1));
            streamShine.classList.add('active');
          }
          if (splashDot) {
            splashDot.setAttribute('fill', `var(--p-${safeCol}-hi)`);
            splashDot.classList.add('active');
          }

          const startTime = performance.now();

          const step = (now) => {
            if (settled) return;
            try {
              if (!srcSlot.isConnected || !dstSlot.isConnected) {
                finish(true);
                return;
              }
              const rawT = Math.min(1, (now - startTime) / pourMs);
              const eased = rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2;

              const curTilt = startTilt + (endTilt - startTilt) * eased;
              srcSlot.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${curTilt.toFixed(2)}deg)`;

              const curSrcTopY = srcStartTopY + (srcEndTopY - srcStartTopY) * eased;
              if (srcDrainRect) {
                srcDrainRect.setAttribute('y', (curSrcTopY - 0.5).toFixed(2));
                srcDrainRect.setAttribute('height', Math.max(0, srcEndTopY - curSrcTopY + 1.4).toFixed(2));
              }
              if (srcNeckFlow) {
                srcNeckFlow.setAttribute('height', Math.max(0, curSrcTopY - srcShape.rimRect.y + 6).toFixed(2));
                const neckOpacity = rawT > 0.84 ? Math.max(0, (1 - rawT) / 0.16) : 0.94;
                srcNeckFlow.setAttribute('opacity', neckOpacity.toFixed(2));
              }
              if (srcLiveMeniscus) {
                srcLiveMeniscus.setAttribute('cy', curSrcTopY.toFixed(2));
                if (srcEndLen === 0 && rawT > 0.85) {
                  srcLiveMeniscus.setAttribute('opacity', Math.max(0, ((1 - rawT) / 0.15) * 0.75).toFixed(2));
                }
              }

              const fillT = Math.max(0, Math.min(1, (rawT - 0.08) / 0.88));
              const fillEased = fillT < 0.5 ? 2 * fillT * fillT : 1 - Math.pow(-2 * fillT + 2, 2) / 2;
              const curDstTopY = dstStartTopY + (dstEndTopY - dstStartTopY) * fillEased;

              if (dstRiseRect) {
                dstRiseRect.setAttribute('y', (curDstTopY - 0.5).toFixed(2));
                dstRiseRect.setAttribute('height', Math.max(0, dstStartTopY - curDstTopY + 1.8).toFixed(2));
              }
              if (dstLiveMeniscus) {
                const ripple = Math.sin(rawT * Math.PI * 8) * 1.3;
                dstLiveMeniscus.setAttribute('cy', curDstTopY.toFixed(2));
                dstLiveMeniscus.setAttribute('ry', (4.5 + ripple).toFixed(2));
              }
              if (dstRippleRing) {
                const ringPhase = (rawT * 3.5) % 1;
                dstRippleRing.setAttribute('cy', curDstTopY.toFixed(2));
                dstRippleRing.setAttribute('rx', (8 + ringPhase * 18).toFixed(1));
                dstRippleRing.setAttribute('opacity', ((1 - ringPhase) * (rawT < 0.92 ? 0.65 : 0)).toFixed(2));
              }

              const rad = (curTilt * Math.PI) / 180;
              const localLipX = pourFromRight ? -rimHalfPx : rimHalfPx;
              const lipX = goalMouthX + localLipX * Math.cos(rad);
              const lipY = goalMouthY + localLipX * Math.sin(rad);

              const surfaceY = dstRect.top + (curDstTopY / dstVbH) * dstRect.height;

              const headFrac = Math.min(1, rawT / 0.12);
              const tailFrac = rawT > 0.86 ? (rawT - 0.86) / 0.14 : 0;

              const streamTopX = lipX + (dstMouthX - lipX) * tailFrac;
              const streamTopY = lipY + (surfaceY - lipY) * tailFrac;
              const streamBotX = lipX + (dstMouthX - lipX) * headFrac;
              const streamBotY = lipY + (surfaceY - lipY) * headFrac;
              const ctrlX = dstMouthX;
              const ctrlY = Math.min(streamBotY, streamTopY + 14);

              const dStr = `M ${streamTopX.toFixed(1)} ${streamTopY.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${streamBotX.toFixed(1)} ${streamBotY.toFixed(1)}`;
              if (streamPath) streamPath.setAttribute('d', dStr);
              if (streamShine) streamShine.setAttribute('d', dStr);

              if (splashDot) {
                const splashVis = headFrac >= 0.95 && tailFrac < 0.85;
                splashDot.setAttribute('cx', dstMouthX.toFixed(1));
                splashDot.setAttribute('cy', surfaceY.toFixed(1));
                splashDot.setAttribute('rx', (6 + Math.abs(Math.sin(rawT * 18)) * 4).toFixed(1));
                splashDot.style.opacity = splashVis ? '0.78' : '0';
              }

              if (rawT < 1) {
                rafId = requestAnimationFrame(step);
              } else {
                if (streamPath) streamPath.classList.remove('active');
                if (streamShine) streamShine.classList.remove('active');
                if (splashDot) {
                  splashDot.classList.remove('active');
                  splashDot.style.opacity = '0';
                }
                if (streamGroup) {
                  const sg = streamGroup;
                  streamGroup = null;
                  addTimer(() => sg.remove(), 120);
                }
                if (srcNeckFlow) {
                  srcNeckFlow.remove();
                  srcNeckFlow = null;
                }
                if (dstRippleRing) {
                  dstRippleRing.remove();
                  dstRippleRing = null;
                }

                srcSlot.style.transition = `transform ${returnMs}ms cubic-bezier(0.22, 1, 0.36, 1)`;
                rafId = requestAnimationFrame(() => {
                  rafId = null;
                  if (settled) return;
                  srcSlot.style.transform = '';
                });

                addTimer(() => finish(true), returnMs + 15);
              }
            } catch (_) {
              finish(true);
            }
          };

          rafId = requestAnimationFrame(step);
        } catch (_) {
          finish(true);
        }
      }, travelMs);
    } catch (_) {
      finish(true);
    }
  });
}

/**
 * Ambient Dust Motes & Celebratory Sparkle Particle System (Canvas)
 */
export class SparkleSystem {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.motes = [];
    this.bursts = [];
    this.rafId = null;
    this.width = 0;
    this.height = 0;
    this.themeColorRgb = '248, 224, 168';
    this.reducedMotionQuery =
      typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    this.reducedMotion = Boolean(this.reducedMotionQuery && this.reducedMotionQuery.matches);
    this.isPaused = Boolean(document.hidden);

    this._onResize = this._resize.bind(this);
    this._onVisibilityChange = () => {
      this.isPaused = Boolean(document.hidden);
      if (this.isPaused) {
        this._stopLoop();
      } else {
        this._startLoop();
      }
    };
    this._onMotionChange = () => {
      this.reducedMotion = Boolean(this.reducedMotionQuery && this.reducedMotionQuery.matches);
      if (this.reducedMotion) {
        this.bursts = [];
        this._stopLoop();
        this.ctx.clearRect(0, 0, this.width, this.height);
      } else {
        this._startLoop();
      }
    };

    this._resize();
    this.refreshTheme();
    window.addEventListener('resize', this._onResize);
    document.addEventListener('visibilitychange', this._onVisibilityChange);
    if (this.reducedMotionQuery) {
      if (typeof this.reducedMotionQuery.addEventListener === 'function') {
        this.reducedMotionQuery.addEventListener('change', this._onMotionChange);
      } else if (typeof this.reducedMotionQuery.addListener === 'function') {
        this.reducedMotionQuery.addListener(this._onMotionChange);
      }
    }
    this._initMotes();
    this._startLoop();
  }

  refreshTheme() {
    const val = getComputedStyle(document.documentElement).getPropertyValue('--sparkle-rgb').trim();
    if (val) this.themeColorRgb = val;
  }

  _startLoop() {
    if (this.rafId !== null || this.isPaused || this.reducedMotion) return;
    this.rafId = requestAnimationFrame(() => this._loop());
  }

  _stopLoop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  _resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _initMotes() {
    this.motes = [];
    const count = 26;
    for (let i = 0; i < count; i++) {
      this.motes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 1.0 + Math.random() * 2.1,
        vy: -0.12 - Math.random() * 0.22,
        vx: (Math.random() - 0.5) * 0.16,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  /** Spawns golden celebration sparkles at (x, y) */
  burstAt(x, y, count = 22, colors = ['#f8d896', '#fce9bc', '#ffffff', '#b89cf7']) {
    if (this.reducedMotion) return;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 1.4 + Math.random() * 3.8;
      this.bursts.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        r: 2 + Math.random() * 3.2,
        life: 1.0,
        decay: 0.014 + Math.random() * 0.015,
        color: colors[i % colors.length],
        star: i % 3 === 0,
      });
    }
  }

  /** Lush celebratory shower across the top of the screen on level win */
  celebrateWin() {
    if (this.reducedMotion) return;
    const spots = [0.25, 0.5, 0.75];
    spots.forEach((ratio, idx) => {
      setTimeout(() => {
        if (this.reducedMotion) return;
        this.burstAt(this.width * ratio, this.height * 0.34, 28, [
          '#f8d896',
          '#7ee4e6',
          '#f5a8c9',
          '#c5a5fa',
          '#ffffff',
        ]);
      }, idx * 140);
    });
  }

  _loop() {
    this.rafId = null;
    if (this.isPaused || this.reducedMotion) return;

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    for (const m of this.motes) {
      m.x += m.vx;
      m.y += m.vy;
      m.phase += 0.018;
      if (m.y < -10) {
        m.y = this.height + 10;
        m.x = Math.random() * this.width;
      }
      if (m.x < -10) m.x = this.width + 10;
      if (m.x > this.width + 10) m.x = -10;

      const alpha = 0.14 + 0.18 * (0.5 + 0.5 * Math.sin(m.phase));
      ctx.fillStyle = `rgba(${this.themeColorRgb}, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const p = this.bursts[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.055;
      p.vx *= 0.985;
      p.life -= p.decay;
      if (p.life <= 0) {
        this.bursts.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      if (p.star) {
        ctx.translate(p.x, p.y);
        ctx.beginPath();
        const s = p.r * 1.9;
        ctx.moveTo(0, -s);
        ctx.quadraticCurveTo(0, 0, s, 0);
        ctx.quadraticCurveTo(0, 0, 0, s);
        ctx.quadraticCurveTo(0, 0, -s, 0);
        ctx.quadraticCurveTo(0, 0, 0, -s);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    this.rafId = requestAnimationFrame(() => this._loop());
  }
}
