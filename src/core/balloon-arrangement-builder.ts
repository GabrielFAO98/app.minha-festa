// Construtor Paramétrico e Físico de Arranjos Orgânicos Realistas de Balões
// Calibrado na escala real do Ateliê (1 px = 0.52 cm, piso y = 510, centro painel x = 185)

import type {
  BackdropGuideMode,
  BalloonFinish,
  BalloonModelTemplate,
  BalloonPaletteConfig,
  BalloonPiece,
  BalloonSizeInches,
  BalloonSlot,
  BalloonTemplateCategory
} from './balloon-studio-engine';

const RADIUS_MAP: Record<BalloonSizeInches, number> = {
  5: 12,
  7: 17,
  9: 21,
  10: 23,
  12: 28,
  16: 37,
  18: 42,
  24: 56,
  36: 84
};

const CM_PER_PX = 0.52;

interface Vec2 {
  x: number;
  y: number;
}

interface SpineSample {
  t: number;
  x: number;
  y: number;
  tx: number; // tangente unitária
  ty: number;
  nx: number; // normal unitária (perpendicular à esquerda da tangente)
  ny: number;
  halfWidth: number;
}

interface AnchorSpec {
  /** Posição normalizada ao longo da espinha (0..1) */
  t: number;
  /** Deslocamento normal em fração do halfWidth (-1..1) */
  normalFrac: number;
  sizeInches: BalloonSizeInches;
  slot?: BalloonSlot;
  z?: number;
}

interface OrganicGarlandSpec {
  seed: number;
  /** Função que retorna ponto (x, y) da espinha para t em [0, 1] */
  spine: (t: number) => Vec2;
  /** Meia-largura orgânica (em px) ao longo da espinha para t em [0, 1] */
  widthProfile: (t: number) => number;
  /** Balões grandes estruturais (16", 18", 24") ancorados nos pontos de volume */
  anchors?: AnchorSpec[];
  /** Quantidade aproximada de balões do corpo (7", 9", 10", 12") */
  bodyCount: number;
  /** Quantidade de mini tufos (rosetas orgânicas de 3 balões 5") encaixados nas cavidades */
  microClusterCount: number;
  /** Limite opcional de piso (nenhum balão desce abaixo de floorY) */
  floorY?: number;
  /** Limite de densidade / aperto (menor = mais fechado sem buracos; padrão 0.78) */
  packTightness?: number;
  /** Quantidade de passos de relaxamento físico (padrão 28) */
  relaxSteps?: number;
  /** Se true, permite balões menores (5", 7", 9") dominarem o corpo para arranjos delicados/pequenos */
  compactSizes?: boolean;
  /** Modo de cor inicial ('mesclado' | 'blocos' | 'suave') */
  colorStyle?: 'mesclado' | 'blocos' | 'suave';
  /** Distribuição de slots de corpo (padrão ['A', 'B', 'D']) */
  bodySlots?: BalloonSlot[];
  /** Slot de acento metálico/destaque (padrão 'C') */
  accentSlot?: BalloonSlot;
  /** Proporção aproximada de balões de acento (0..0.3, padrão 0.14) */
  accentRatio?: number;
}

// PRNG determinístico (Mulberry32)
function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function cubicBezier(p0: Vec2, p1: Vec2, p2: Vec2, p3: Vec2, t: number): Vec2 {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  return {
    x: mt2 * mt * p0.x + 3 * mt2 * t * p1.x + 3 * mt * t2 * p2.x + t2 * t * p3.x,
    y: mt2 * mt * p0.y + 3 * mt2 * t * p1.y + 3 * mt * t2 * p2.y + t2 * t * p3.y
  };
}

function polylineBezier(segments: [Vec2, Vec2, Vec2, Vec2][], t: number): Vec2 {
  const n = segments.length;
  const scaled = clamp(t, 0, 1) * n;
  const idx = Math.min(n - 1, Math.floor(scaled));
  const localT = scaled - idx;
  const [p0, p1, p2, p3] = segments[idx];
  return cubicBezier(p0, p1, p2, p3, localT);
}

// Envelope suave por pontos-chave (t, halfWidth) com interpolação cosseno
function smoothEnvelope(keyframes: [number, number][]): (t: number) => number {
  return (t: number) => {
    const tc = clamp(t, 0, 1);
    if (tc <= keyframes[0][0]) return keyframes[0][1];
    for (let i = 0; i < keyframes.length - 1; i++) {
      const [t0, w0] = keyframes[i];
      const [t1, w1] = keyframes[i + 1];
      if (tc <= t1) {
        const u = (tc - t0) / Math.max(0.0001, t1 - t0);
        const s = (1 - Math.cos(u * Math.PI)) * 0.5;
        return lerp(w0, w1, s);
      }
    }
    return keyframes[keyframes.length - 1][1];
  };
}

function sampleSpine(
  spineFn: (t: number) => Vec2,
  widthFn: (t: number) => number,
  steps: number = 96
): SpineSample[] {
  // Amostra bruta e reparametriza por comprimento de arco para distribuição uniforme
  const rawPts: Vec2[] = [];
  const cumLen: number[] = [0];
  const rawN = steps * 2;
  for (let i = 0; i <= rawN; i++) {
    const pt = spineFn(i / rawN);
    rawPts.push(pt);
    if (i > 0) {
      cumLen.push(cumLen[i - 1] + Math.hypot(pt.x - rawPts[i - 1].x, pt.y - rawPts[i - 1].y));
    }
  }
  const totalLen = Math.max(1, cumLen[rawN]);

  const evalAtArcFrac = (sFrac: number): Vec2 => {
    const target = clamp(sFrac, 0, 1) * totalLen;
    let lo = 0;
    let hi = rawN;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (cumLen[mid] <= target) lo = mid;
      else hi = mid;
    }
    const segLen = Math.max(0.0001, cumLen[hi] - cumLen[lo]);
    const local = (target - cumLen[lo]) / segLen;
    return {
      x: lerp(rawPts[lo].x, rawPts[hi].x, local),
      y: lerp(rawPts[lo].y, rawPts[hi].y, local)
    };
  };

  const samples: SpineSample[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const p = evalAtArcFrac(t);
    const pPrev = evalAtArcFrac(Math.max(0, t - 0.008));
    const pNext = evalAtArcFrac(Math.min(1, t + 0.008));
    const dx = pNext.x - pPrev.x;
    const dy = pNext.y - pPrev.y;
    const len = Math.max(0.0001, Math.hypot(dx, dy));
    const tx = dx / len;
    const ty = dy / len;
    samples.push({
      t,
      x: p.x,
      y: p.y,
      tx,
      ty,
      nx: -ty,
      ny: tx,
      halfWidth: widthFn(t)
    });
  }
  return samples;
}

function getSampleAt(samples: SpineSample[], t: number): SpineSample {
  const idx = clamp(Math.round(t * (samples.length - 1)), 0, samples.length - 1);
  return samples[idx];
}

function projectOntoSpine(samples: SpineSample[], x: number, y: number): {
  sample: SpineSample;
  signedNormal: number;
  distSq: number;
} {
  let bestIdx = 0;
  let bestDistSq = Infinity;
  for (let i = 0; i < samples.length; i++) {
    const dx = x - samples[i].x;
    const dy = y - samples[i].y;
    const d2 = dx * dx + dy * dy;
    if (d2 < bestDistSq) {
      bestDistSq = d2;
      bestIdx = i;
    }
  }
  const s = samples[bestIdx];
  const signedNormal = (x - s.x) * s.nx + (y - s.y) * s.ny;
  return { sample: s, signedNormal, distSq: bestDistSq };
}

interface SimNode {
  id: string;
  x: number;
  y: number;
  z: number;
  sizeInches: BalloonSizeInches;
  r: number;
  slot: BalloonSlot;
  kind: 'anchor' | 'body' | 'tip' | 'micro';
  t: number;
  normalSign: number;
  pinned?: boolean;
  rotation: number;
  taper: number;
}

/**
 * Gera uma guirlanda/arco orgânico com empacotamento físico relaxado,
 * volume esculpido sem buracos, profundidade 3D contínua e micro-clusters encaixados.
 */
function buildOrganicGarland(spec: OrganicGarlandSpec, palette: BalloonPaletteConfig): BalloonPiece[] {
  const rng = createRng(spec.seed);
  const samples = sampleSpine(spec.spine, spec.widthProfile, 100);
  const tightness = spec.packTightness ?? 0.78;
  const relaxSteps = spec.relaxSteps ?? 30;
  const bodySlots: BalloonSlot[] = spec.bodySlots ?? ['A', 'B', 'D'];
  const accentSlot: BalloonSlot = spec.accentSlot ?? 'C';
  const accentRatio = spec.accentRatio ?? 0.14;
  const compact = Boolean(spec.compactSizes);

  const nodes: SimNode[] = [];
  let seq = 1;

  // 1. Posicionar balões estruturais grandes (ancoragem de volume)
  if (spec.anchors) {
    for (const anc of spec.anchors) {
      const s = getSampleAt(samples, anc.t);
      const offset = anc.normalFrac * s.halfWidth * 0.62;
      const r = RADIUS_MAP[anc.sizeInches];
      const ax = s.x + s.nx * offset;
      let ay = s.y + s.ny * offset;
      if (spec.floorY !== undefined && ay + r > spec.floorY) {
        ay = spec.floorY - r;
      }
      nodes.push({
        id: `a${seq++}`,
        x: ax,
        y: ay,
        z: anc.z ?? -10,
        sizeInches: anc.sizeInches,
        r,
        slot: anc.slot ?? bodySlots[seq % bodySlots.length],
        kind: 'anchor',
        t: anc.t,
        normalSign: Math.sign(anc.normalFrac) || 1,
        pinned: true,
        rotation: Math.round((rng() - 0.5) * 26),
        taper: 0.05 + rng() * 0.04
      });
    }
  }

  // 2. Semear balões do corpo ao longo da espinha proporcionalmente à área local (halfWidth)
  // Isso evita aglomeração nas pontas finas e garante preenchimento rico nas zonas volumosas!
  const cdf: number[] = [0];
  for (let i = 1; i < samples.length; i++) {
    const wAvg = (samples[i - 1].halfWidth + samples[i].halfWidth) * 0.5;
    const segD = Math.hypot(samples[i].x - samples[i - 1].x, samples[i].y - samples[i - 1].y);
    // Peso proporcional à área da faixa (com piso mínimo para cobrir pontas delicadas)
    cdf.push(cdf[i - 1] + segD * Math.pow(Math.max(12, wAvg), 1.12));
  }
  const totalWeight = cdf[cdf.length - 1];

  const sampleTByWeight = (u: number): number => {
    const target = clamp(u, 0, 1) * totalWeight;
    let lo = 0;
    let hi = cdf.length - 1;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (cdf[mid] <= target) lo = mid;
      else hi = mid;
    }
    return lo / (samples.length - 1);
  };

  for (let i = 0; i < spec.bodyCount; i++) {
    // Stratificação + leve jitter orgânico ao longo da espinha
    const baseU = (i + 0.15 + rng() * 0.7) / spec.bodyCount;
    const t = sampleTByWeight(baseU);
    const s = getSampleAt(samples, t);
    const hw = s.halfWidth;

    // Escolhe tamanho comercial realista proporcional à meia-largura local da guirlanda
    let sizeInches: BalloonSizeInches;
    if (compact) {
      if (hw >= 32) {
        sizeInches = rng() < 0.30 ? 12 : rng() < 0.72 ? 10 : 9;
      } else if (hw >= 22) {
        sizeInches = rng() < 0.42 ? 10 : rng() < 0.80 ? 9 : 7;
      } else if (hw >= 14) {
        sizeInches = rng() < 0.55 ? 7 : 5;
      } else {
        sizeInches = 5;
      }
    } else {
      if (hw >= 46) {
        sizeInches = rng() < 0.44 ? 12 : rng() < 0.78 ? 10 : 9;
      } else if (hw >= 33) {
        sizeInches = rng() < 0.28 ? 12 : rng() < 0.68 ? 10 : 9;
      } else if (hw >= 22) {
        sizeInches = rng() < 0.45 ? 9 : 7;
      } else if (hw >= 14) {
        sizeInches = rng() < 0.68 ? 7 : 5;
      } else {
        sizeInches = 5;
      }
    }

    const r = RADIUS_MAP[sizeInches];
    // Distribuição transversal: alternando lados + centro para zero buracos no eixo
    const sidePattern = i % 3 === 0 ? 0 : (i % 3 === 1 ? 1 : -1);
    const jitterN = (rng() - 0.5) * 0.55;
    const maxOffset = Math.max(2, hw - r * 0.38);
    const nOffset = clamp((sidePattern * 0.58 + jitterN) * maxOffset, -maxOffset, maxOffset);

    let bx = s.x + s.nx * nOffset + s.tx * (rng() - 0.5) * 8;
    let by = s.y + s.ny * nOffset + s.ty * (rng() - 0.5) * 8;
    if (spec.floorY !== undefined && by + r > spec.floorY) {
      by = spec.floorY - r;
    }

    // Camadas de profundidade naturais: balões do núcleo central mais à frente, bordas traseiras mais atrás
    const radialFrac = Math.abs(nOffset) / Math.max(1, maxOffset);
    const baseZ = Math.round((1 - radialFrac * 0.9) * 18 - 4 + (rng() - 0.5) * 14);

    nodes.push({
      id: `b${seq++}`,
      x: bx,
      y: by,
      z: baseZ,
      sizeInches,
      r,
      slot: bodySlots[0],
      kind: hw < 18 ? 'tip' : 'body',
      t,
      normalSign: Math.sign(nOffset) || 1,
      rotation: Math.round((rng() - 0.5) * 34),
      taper: 0.05 + rng() * 0.05
    });
  }

  // 3. Relaxamento físico (circle-packing orgânico com atração suave para fechar vãos + contenção na espinha)
  for (let step = 0; step < relaxSteps; step++) {
    const damp = 1 - step / (relaxSteps + 8);

    // 3a. Interação par-a-par
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.01;
        const sumR = a.r + b.r;
        const desired = sumR * tightness;

        // Repulsão forte quando muito sobrepostos
        if (dist < desired) {
          const push = (desired - dist) * 0.42 * damp;
          const ux = dx / dist;
          const uy = dy / dist;
          const wa = a.pinned ? 0.14 : (b.pinned ? 0.86 : 0.5);
          const wb = 1 - wa;
          a.x -= ux * push * wa;
          a.y -= uy * push * wa;
          b.x += ux * push * wb;
          b.y += uy * push * wb;
        } else if (dist < sumR * 1.18 && !a.pinned && !b.pinned) {
          // Atração suave entre vizinhos próximos para fechar frestas e eliminar buracos brancos!
          const pull = (dist - desired) * 0.055 * damp;
          const ux = dx / dist;
          const uy = dy / dist;
          a.x += ux * pull;
          a.y += uy * pull;
          b.x -= ux * pull;
          b.y -= uy * pull;
        }
      }
    }

    // 3b. Contenção suave no envelope esculpido da espinha + limite de piso
    for (const n of nodes) {
      if (n.pinned) {
        if (spec.floorY !== undefined && n.y + n.r > spec.floorY) {
          n.y = spec.floorY - n.r;
        }
        continue;
      }
      const proj = projectOntoSpine(samples, n.x, n.y);
      n.t = proj.sample.t;
      const limit = Math.max(4, proj.sample.halfWidth - n.r * 0.22);
      if (Math.abs(proj.signedNormal) > limit) {
        const excess = Math.abs(proj.signedNormal) - limit;
        const dir = Math.sign(proj.signedNormal) || 1;
        n.x -= proj.sample.nx * dir * excess * 0.55;
        n.y -= proj.sample.ny * dir * excess * 0.55;
      }
      if (spec.floorY !== undefined && n.y + n.r > spec.floorY) {
        n.y = spec.floorY - n.r;
      }
    }
  }

  // Atualizar t final após relaxamento
  for (const n of nodes) {
    const proj = projectOntoSpine(samples, n.x, n.y);
    n.t = proj.sample.t;
    n.normalSign = Math.sign(proj.signedNormal) || 1;
  }

  // 4. Verificação de continuidade anti-buracos ao longo da espinha:
  // Garante que nenhum ponto central da espinha fique descoberto!
  const spineCheckSteps = 32;
  for (let i = 1; i < spineCheckSteps; i++) {
    const t = i / spineCheckSteps;
    const s = getSampleAt(samples, t);
    if (s.halfWidth < 13) continue;
    const covered = nodes.some((n) => Math.hypot(n.x - s.x, n.y - s.y) < n.r * 0.88);
    if (!covered) {
      const fillSize: BalloonSizeInches = s.halfWidth >= 26 ? 10 : (s.halfWidth >= 18 ? 7 : 5);
      const r = RADIUS_MAP[fillSize];
      let fy = s.y;
      if (spec.floorY !== undefined && fy + r > spec.floorY) fy = spec.floorY - r;
      nodes.push({
        id: `f${seq++}`,
        x: s.x,
        y: fy,
        z: -4,
        sizeInches: fillSize,
        r,
        slot: bodySlots[seq % bodySlots.length],
        kind: 'body',
        t,
        normalSign: 0,
        rotation: Math.round((rng() - 0.5) * 20),
        taper: 0.06
      });
    }
  }

  // 5. Atribuir cores harmônicas ao corpo e âncoras (antes das rosetas 5" para que contrastem limpo!)
  const structural = [...nodes].sort((a, b) => a.t - b.t);
  const colorStyle = spec.colorStyle ?? 'mesclado';

  if (colorStyle === 'blocos') {
    const blockOrder: BalloonSlot[] = bodySlots.length >= 3 ? [bodySlots[0], bodySlots[2], bodySlots[1]] : bodySlots;
    for (const n of structural) {
      const wave = Math.sin(n.t * 14 + n.normalSign * 0.8) * 0.03;
      const idx = clamp(Math.floor((n.t + wave) * blockOrder.length), 0, blockOrder.length - 1);
      n.slot = blockOrder[idx];
    }
  } else if (colorStyle === 'suave') {
    for (const n of structural) {
      const idx = clamp(Math.floor(n.t * bodySlots.length), 0, bodySlots.length - 1);
      n.slot = bodySlots[idx];
    }
  } else {
    // Ritmo orgânico em duplas/trios harmoniosos (como decoradores profissionais amarram clusters!)
    const clusterSize = 3;
    const pattern = bodySlots.length >= 3
      ? [bodySlots[0], bodySlots[0], bodySlots[1], bodySlots[2], bodySlots[1], bodySlots[0], bodySlots[2], bodySlots[1]]
      : [bodySlots[0], bodySlots[0], bodySlots[1], bodySlots[1]];

    structural.forEach((n, idx) => {
      if (n.kind === 'anchor') {
        // Balões gigantes alternam entre cores principais (nunca dois gigantes iguais colados)
        n.slot = bodySlots[idx % bodySlots.length];
        return;
      }
      const grp = Math.floor(idx / clusterSize);
      const local = idx % clusterSize;
      n.slot = pattern[(grp + local) % pattern.length];
    });

    // Suavizar manchas muito grandes (>3 vizinhos iguais colados)
    for (let pass = 0; pass < 2; pass++) {
      for (const n of structural) {
        if (n.kind === 'anchor') continue;
        const neighs = structural.filter(
          (o) => o.id !== n.id && Math.hypot(o.x - n.x, o.y - n.y) < (n.r + o.r) * 0.98
        );
        const sameCnt = neighs.filter((o) => o.slot === n.slot).length;
        if (sameCnt >= 3) {
          let bestS = n.slot;
          let bestCnt = sameCnt;
          for (const cand of bodySlots) {
            const c = neighs.filter((o) => o.slot === cand).length;
            if (c < bestCnt) {
              bestCnt = c;
              bestS = cand;
            }
          }
          n.slot = bestS;
        }
      }
    }

    // Inserir balões de acento metálico/destaque (Slot C) bem espaçados em proporção elegante (~12-16%)
    if (accentRatio > 0) {
      const targetAccentCount = Math.max(2, Math.round(structural.length * accentRatio));
      const chosenAccents: SimNode[] = [];
      for (let k = 0; k < targetAccentCount; k++) {
        const targetT = (k + 0.5) / targetAccentCount;
        const wantSide = k % 2 === 0 ? 1 : -1;
        let best: SimNode | null = null;
        let bestScore = -Infinity;
        for (const cand of structural) {
          if (cand.kind === 'anchor' || cand.sizeInches >= 16) continue;
          if (cand.slot === accentSlot) continue;
          if (chosenAccents.some((a) => Math.hypot(a.x - cand.x, a.y - cand.y) < 62)) continue;
          const dt = Math.abs(cand.t - targetT);
          if (dt > 0.22) continue;
          const score = -dt * 3 + (cand.normalSign === wantSide ? 0.25 : 0) + (cand.z > 0 ? 0.2 : 0) + (cand.sizeInches === 9 || cand.sizeInches === 7 ? 0.15 : 0);
          if (score > bestScore) {
            bestScore = score;
            best = cand;
          }
        }
        if (best) {
          best.slot = accentSlot;
          best.z = Math.max(best.z, 12);
          chosenAccents.push(best);
        }
      }
    }
  }

  // 6. Tufos orgânicos de 5" (rosetas delicadas de 3 balões) encaixados em cavidades reais entre balões maiores!
  const microCenters: Vec2[] = [];
  const microNodes: SimNode[] = [];
  const microTarget = spec.microClusterCount;

  // Encontrar pares de balões grandes/médios adjacentes para achar verdadeiras frestas (valleys)
  interface Pocket {
    x: number;
    y: number;
    t: number;
    dominantSlot: BalloonSlot;
    score: number;
  }
  const pockets: Pocket[] = [];
  for (let i = 0; i < structural.length; i++) {
    const a = structural[i];
    if (a.sizeInches < 9) continue;
    for (let j = i + 1; j < structural.length; j++) {
      const b = structural[j];
      if (b.sizeInches < 9) continue;
      const dist = Math.hypot(b.x - a.x, b.y - a.y);
      const sumR = a.r + b.r;
      if (dist > sumR * 0.52 && dist < sumR * 1.05) {
        // Ponto na junção entre os dois balões
        const wA = b.r / sumR;
        const px = a.x * wA + b.x * (1 - wA);
        const py = a.y * wA + b.y * (1 - wA);
        if (spec.floorY !== undefined && py > spec.floorY - 14) continue;
        const proj = projectOntoSpine(samples, px, py);
        if (proj.sample.halfWidth < 18) continue;
        const bigBonus = (a.sizeInches >= 16 || b.sizeInches >= 16) ? 1.8 : 0.7;
        const zBonus = Math.max(a.z, b.z) > 2 ? 0.6 : 0;
        pockets.push({
          x: px,
          y: py,
          t: proj.sample.t,
          dominantSlot: a.sizeInches >= b.sizeInches ? a.slot : b.slot,
          score: bigBonus + zBonus + (1 - Math.abs(proj.signedNormal) / Math.max(1, proj.sample.halfWidth)) * 0.6
        });
      }
    }
  }

  // Selecionar cavidades bem distribuídas ao longo da espinha (nunca amontoadas!)
  for (let k = 0; k < microTarget; k++) {
    const targetT = (k + 0.5) / microTarget;
    let bestPocket: Pocket | null = null;
    let bestScore = -Infinity;
    for (const pk of pockets) {
      if (microCenters.some((c) => Math.hypot(c.x - pk.x, c.y - pk.y) < 58)) continue;
      const dt = Math.abs(pk.t - targetT);
      if (dt > 0.22) continue;
      const sc = pk.score - dt * 6;
      if (sc > bestScore) {
        bestScore = sc;
        bestPocket = pk;
      }
    }
    if (!bestPocket) continue;
    microCenters.push({ x: bestPocket.x, y: bestPocket.y });

    // Cor do tufo: contrasta suavemente com os balões encostados (1 a cada 3 tufos usa acento C)
    let microSlot: BalloonSlot;
    if (accentRatio > 0 && (k % 3 === 1 || (microTarget <= 2 && k === 0))) {
      microSlot = accentSlot;
    } else {
      const alts = bodySlots.filter((s) => s !== bestPocket!.dominantSlot);
      microSlot = alts[k % Math.max(1, alts.length)] ?? bodySlots[0];
    }

    const baseAng = rng() * Math.PI * 2;
    const trioOffsets = [
      { a: baseAng, d: 9.2 },
      { a: baseAng + 2.08, d: 9.2 },
      { a: baseAng + 4.18, d: 9.2 }
    ];
    trioOffsets.forEach((off, idx) => {
      let mx = bestPocket!.x + Math.cos(off.a) * off.d;
      let my = bestPocket!.y + Math.sin(off.a) * off.d;
      if (spec.floorY !== undefined && my + 12 > spec.floorY) my = spec.floorY - 12;
      microNodes.push({
        id: `m${seq++}`,
        x: mx,
        y: my,
        z: 36 + idx * 3,
        sizeInches: 5,
        r: 12,
        slot: microSlot,
        kind: 'micro',
        t: bestPocket!.t,
        normalSign: 0,
        rotation: Math.round((rng() - 0.5) * 30),
        taper: 0.06
      });
    });
  }

  // Converter SimNodes para BalloonPiece final
  const allNodes = [...nodes, ...microNodes];
  return allNodes.map((n) => {
    const fin: BalloonFinish = (palette.finishes && palette.finishes[n.slot as 'A' | 'B' | 'C' | 'D' | 'E']) || 'satin';
    return {
      id: n.id,
      x: Math.round(n.x),
      y: Math.round(n.y),
      z: Math.round(n.z),
      sizeInches: n.sizeInches,
      shape: 'round',
      slot: n.slot,
      finish: fin,
      rotation: n.rotation,
      taper: Number(n.taper.toFixed(3))
    };
  });
}

function measureDimensionsCm(pieces: BalloonPiece[]): { widthCm: number; heightCm: number } {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of pieces) {
    const r = RADIUS_MAP[p.sizeInches] || 28;
    minX = Math.min(minX, p.x - r);
    maxX = Math.max(maxX, p.x + r);
    minY = Math.min(minY, p.y - r);
    maxY = Math.max(maxY, p.y + r);
    if (p.stringTo) {
      minX = Math.min(minX, p.stringTo.x);
      maxX = Math.max(maxX, p.stringTo.x);
      minY = Math.min(minY, p.stringTo.y);
      maxY = Math.max(maxY, p.stringTo.y);
    }
  }
  const bw = isFinite(minX) ? (maxX - minX + 40) : 100;
  const bh = isFinite(minY) ? (maxY - minY + 40) : 100;
  return {
    widthCm: Math.round(bw * CM_PER_PX),
    heightCm: Math.round(bh * CM_PER_PX)
  };
}

function makeTemplate(cfg: {
  id: string;
  name: string;
  description: string;
  category: BalloonTemplateCategory;
  recommendedBackdrop: BackdropGuideMode;
  palette: BalloonPaletteConfig;
  pieces: BalloonPiece[];
}): BalloonModelTemplate {
  const { widthCm, heightCm } = measureDimensionsCm(cfg.pieces);
  return {
    id: cfg.id,
    name: cfg.name,
    description: cfg.description,
    category: cfg.category,
    recommendedBackdrop: cfg.recommendedBackdrop,
    palette: cfg.palette,
    pieces: cfg.pieces,
    defaultWidthCm: widthCm,
    defaultHeightCm: heightCm
  };
}

// ============================================================================
// CONSTRUTORES ESPECIAIS (BUQUÊ FLUTUANTE, CENTRO DE MESA, COLUNA COM BUBBLE)
// ============================================================================

function buildHeliumBouquetPieces(palette: BalloonPaletteConfig): BalloonPiece[] {
  const fin = (s: BalloonSlot): BalloonFinish =>
    (palette.finishes && palette.finishes[s as 'A' | 'B' | 'C' | 'D' | 'E']) || 'satin';

  const cx = 185;
  const floorY = 510;
  const tie = { x: cx, y: 468 };

  // Base pesinho bem proporcionada (quad 9" firme no piso + colarinho 5" dourado abraçando o nó)
  const basePieces: BalloonPiece[] = [
    { id: 'bq-b1', x: cx - 22, y: floorY - 20, z: -6, sizeInches: 9, shape: 'round', slot: 'A', finish: fin('A'), rotation: -12, taper: 0.06 },
    { id: 'bq-b2', x: cx + 22, y: floorY - 20, z: -4, sizeInches: 9, shape: 'round', slot: 'B', finish: fin('B'), rotation: 12, taper: 0.06 },
    { id: 'bq-b3', x: cx - 9, y: floorY - 17, z: 6, sizeInches: 9, shape: 'round', slot: 'D', finish: fin('D'), rotation: -5, taper: 0.06 },
    { id: 'bq-b4', x: cx + 10, y: floorY - 17, z: 8, sizeInches: 9, shape: 'round', slot: 'A', finish: fin('A'), rotation: 6, taper: 0.06 },
    // Colarinho 5" abraçando o nó das fitas
    { id: 'bq-c1', x: cx - 14, y: floorY - 36, z: 16, sizeInches: 5, shape: 'round', slot: 'C', finish: fin('C'), rotation: -10, taper: 0.06 },
    { id: 'bq-c2', x: cx + 14, y: floorY - 36, z: 18, sizeInches: 5, shape: 'round', slot: 'C', finish: fin('C'), rotation: 10, taper: 0.06 },
    { id: 'bq-c3', x: cx - 4, y: floorY - 41, z: 22, sizeInches: 5, shape: 'round', slot: 'B', finish: fin('B'), rotation: -4, taper: 0.06 },
    { id: 'bq-c4', x: cx + 6, y: floorY - 40, z: 24, sizeInches: 5, shape: 'round', slot: 'D', finish: fin('D'), rotation: 4, taper: 0.06 }
  ];

  // Copa flutuante com alturas escalonadas e respiração natural de buquê hélio real
  const floatingPieces: BalloonPiece[] = [
    { id: 'bq-f1', x: cx - 42, y: 288, z: -8, sizeInches: 12, shape: 'round', slot: 'B', finish: fin('B'), rotation: -14, taper: 0.16, showKnot: true, stringTo: { ...tie } },
    { id: 'bq-f2', x: cx + 44, y: 278, z: -6, sizeInches: 12, shape: 'round', slot: 'A', finish: fin('A'), rotation: 14, taper: 0.16, showKnot: true, stringTo: { ...tie } },
    { id: 'bq-f3', x: cx - 50, y: 344, z: 4, sizeInches: 10, shape: 'round', slot: 'A', finish: fin('A'), rotation: -17, taper: 0.16, showKnot: true, stringTo: { ...tie } },
    { id: 'bq-f4', x: cx + 48, y: 336, z: 6, sizeInches: 10, shape: 'round', slot: 'D', finish: 'glitter', glitterColor: palette.C, rotation: 16, taper: 0.16, showKnot: true, stringTo: { ...tie } },
    { id: 'bq-f5', x: cx - 10, y: 326, z: 12, sizeInches: 12, shape: 'round', slot: 'D', finish: fin('D'), rotation: -5, taper: 0.16, showKnot: true, stringTo: { ...tie } },
    { id: 'bq-f6', x: cx + 22, y: 374, z: 18, sizeInches: 10, shape: 'orbz', slot: 'C', finish: 'chrome', rotation: 6, showKnot: true, stringTo: { ...tie } },
    { id: 'bq-hero', x: cx + 2, y: 226, z: 24, sizeInches: 18, shape: 'heart', slot: 'C', finish: 'chrome', rotation: 2, showKnot: true, stringTo: { ...tie } }
  ];

  return [...basePieces, ...floatingPieces];
}

// Novo: Centro de Mesa / Mini Buquê com Estrela (~58×86 cm) — perfeito para tampo de cilindros e mesas de convidados!
function buildTabletopStarBouquetPieces(palette: BalloonPaletteConfig): BalloonPiece[] {
  const fin = (s: BalloonSlot): BalloonFinish =>
    (palette.finishes && palette.finishes[s as 'A' | 'B' | 'C' | 'D' | 'E']) || 'satin';

  const cx = 185;
  const tableY = 356; // Repousa exatamente sobre o tampo do cilindro G (80 cm)!
  const tie = { x: cx, y: tableY - 26 };

  return [
    // Base compacta 5" sobre o tampo da mesa/cilindro
    { id: 'tb-b1', x: cx - 15, y: tableY - 12, z: -4, sizeInches: 5, shape: 'round', slot: 'A', finish: fin('A'), rotation: -8, taper: 0.06 },
    { id: 'tb-b2', x: cx + 15, y: tableY - 12, z: -2, sizeInches: 5, shape: 'round', slot: 'B', finish: fin('B'), rotation: 8, taper: 0.06 },
    { id: 'tb-b3', x: cx - 5, y: tableY - 10, z: 6, sizeInches: 5, shape: 'round', slot: 'D', finish: fin('D'), rotation: -3, taper: 0.06 },
    { id: 'tb-b4', x: cx + 6, y: tableY - 10, z: 8, sizeInches: 5, shape: 'round', slot: 'A', finish: fin('A'), rotation: 4, taper: 0.06 },
    { id: 'tb-c1', x: cx, y: tableY - 22, z: 16, sizeInches: 5, shape: 'round', slot: 'C', finish: fin('C'), rotation: 0, taper: 0.06 },
    // 5 balões em vareta/hélio curto formando um mini buquê de mesa elegante
    { id: 'tb-f1', x: cx - 32, y: tableY - 96, z: -6, sizeInches: 9, shape: 'round', slot: 'A', finish: fin('A'), rotation: -14, taper: 0.15, showKnot: true, stringTo: { ...tie } },
    { id: 'tb-f2', x: cx + 32, y: tableY - 92, z: -4, sizeInches: 9, shape: 'round', slot: 'B', finish: fin('B'), rotation: 14, taper: 0.15, showKnot: true, stringTo: { ...tie } },
    { id: 'tb-f3', x: cx - 14, y: tableY - 72, z: 8, sizeInches: 7, shape: 'round', slot: 'D', finish: 'glitter', glitterColor: palette.C, rotation: -8, taper: 0.15, showKnot: true, stringTo: { ...tie } },
    { id: 'tb-f4', x: cx + 18, y: tableY - 68, z: 10, sizeInches: 7, shape: 'orbz', slot: 'C', finish: 'chrome', rotation: 8, showKnot: true, stringTo: { ...tie } },
    { id: 'tb-hero', x: cx, y: tableY - 134, z: 22, sizeInches: 18, shape: 'star', slot: 'C', finish: 'chrome', rotation: -3, showKnot: true, stringTo: { ...tie } }
  ];
}

function buildColumnWithBubblePieces(palette: BalloonPaletteConfig): BalloonPiece[] {
  const cx = 185;
  const floorY = 510;
  // Corpo orgânico esculpido da coluna: base cheia e gradual (sem "sapatos" isolados!) -> cintura -> colarinho em y=236
  const columnBody = buildOrganicGarland({
    seed: 6069,
    spine: (t) => ({
      x: cx + Math.sin(t * Math.PI * 1.25) * 5 * (1 - t * 0.4),
      y: lerp(492, 238, t)
    }),
    widthProfile: smoothEnvelope([
      [0.0, 48],
      [0.16, 46],
      [0.42, 38],
      [0.72, 30],
      [0.90, 24],
      [1.0, 18]
    ]),
    anchors: [
      { t: 0.12, normalFrac: -0.22, sizeInches: 12, z: -6 },
      { t: 0.18, normalFrac: 0.24, sizeInches: 12, z: -4 },
      { t: 0.50, normalFrac: -0.20, sizeInches: 12, z: -4 }
    ],
    bodyCount: 44,
    microClusterCount: 4,
    floorY,
    packTightness: 0.74,
    compactSizes: true,
    bodySlots: ['A', 'D', 'B'],
    accentSlot: 'C',
    accentRatio: 0.24
  }, palette);

  // Colarinho de 5" dourado/acento abraçando a base do Bubble 24"
  const collar: BalloonPiece[] = [
    { id: 'col-1', x: cx - 19, y: 234, z: 32, sizeInches: 5, shape: 'round', slot: 'C', finish: 'chrome', rotation: -12, taper: 0.06 },
    { id: 'col-2', x: cx + 19, y: 234, z: 33, sizeInches: 5, shape: 'round', slot: 'C', finish: 'chrome', rotation: 12, taper: 0.06 },
    { id: 'col-3', x: cx - 7, y: 229, z: 38, sizeInches: 5, shape: 'round', slot: 'B', finish: 'chrome', rotation: -4, taper: 0.06 },
    { id: 'col-4', x: cx + 8, y: 229, z: 39, sizeInches: 5, shape: 'round', slot: 'D', finish: 'satin', rotation: 4, taper: 0.06 }
  ];

  // Topo icônico: Balão Bubble Transparente 24" (com mini balões/confetes internos na paleta!)
  const bubbleHero: BalloonPiece = {
    id: 'col-bubble',
    x: cx,
    y: 175,
    z: 20,
    sizeInches: 24,
    shape: 'bubble',
    slot: 'C',
    finish: 'crystal',
    rotation: 0,
    showKnot: true
  };

  return [...columnBody, bubbleHero, ...collar];
}

// ============================================================================
// OS 14 MODELOS REALISTAS E POPULARES DO ESTÚDIO DE BALÕES
// ============================================================================

export function buildBalloonStudioTemplates(): BalloonModelTemplate[] {
  const floorY = 510;
  const panelCx = 185;

  // --------------------------------------------------------------------------
  // CATEGORIA 1: PEQUENOS & MESA (5 modelos muito usados no dia a dia!)
  // --------------------------------------------------------------------------

  // 1. Mini Cacho Orgânico (~68×62 cm) — canto de mesa, pé de cilindro, mini festa
  const palMiniCacho: BalloonPaletteConfig = {
    A: '#c2410c', B: '#fed7aa', C: '#d4af37', D: '#fdfbf7', E: '#d97706',
    names: { A: 'Terracota', B: 'Areia Macaron', C: 'Ouro Nobre', D: 'Off-White Pérola', E: 'Caramelo Nude' },
    finishes: { A: 'matte', B: 'matte', C: 'chrome', D: 'satin', E: 'matte' }
  };
  const miniCachoPieces = buildOrganicGarland({
    seed: 1017,
    spine: (t) => polylineBezier([[
      { x: 146, y: 492 },
      { x: 164, y: 472 },
      { x: 192, y: 452 },
      { x: 214, y: 430 }
    ]], t),
    widthProfile: smoothEnvelope([
      [0.0, 30],
      [0.26, 40],
      [0.60, 32],
      [0.86, 22],
      [1.0, 14]
    ]),
    anchors: [
      { t: 0.28, normalFrac: -0.14, sizeInches: 16, slot: 'A', z: -8 }
    ],
    bodyCount: 20,
    microClusterCount: 2,
    floorY,
    packTightness: 0.73,
    compactSizes: true,
    accentRatio: 0.16
  }, palMiniCacho);

  // 2. Mini Guirlanda de Mesa (~108×46 cm) — frente de mesa de bolo & Pegue e Monte
  const palMiniGuirlanda: BalloonPaletteConfig = {
    A: '#c97a8e', B: '#f7dbe1', C: '#d4af37', D: '#fdfbf7', E: '#fbcfe8',
    names: { A: 'Rosa Quartzo', B: 'Blush Suave', C: 'Ouro Nobre', D: 'Off-White Pérola', E: 'Rosa Bebê' },
    finishes: { A: 'satin', B: 'satin', C: 'chrome', D: 'matte', E: 'satin' }
  };
  const miniGuirlandaPieces = buildOrganicGarland({
    seed: 1022,
    spine: (t) => cubicBezier(
      { x: 96, y: 372 },
      { x: 148, y: 344 },
      { x: 226, y: 344 },
      { x: 278, y: 372 },
      t
    ),
    widthProfile: smoothEnvelope([
      [0.0, 12],
      [0.18, 25],
      [0.38, 34],
      [0.64, 28],
      [0.84, 20],
      [1.0, 11]
    ]),
    anchors: [
      { t: 0.36, normalFrac: -0.18, sizeInches: 12, z: -6 },
      { t: 0.62, normalFrac: 0.20, sizeInches: 12, z: -4 }
    ],
    bodyCount: 27,
    microClusterCount: 3,
    packTightness: 0.75,
    compactSizes: true,
    accentRatio: 0.15
  }, palMiniGuirlanda);

  // 3. Buquê Flutuante (Hélio / Vareta) — com Coração Metalizado + Esfera 4D + Fitilhos!
  const palBuque: BalloonPaletteConfig = {
    A: '#c97a8e', B: '#f7dbe1', C: '#d4af37', D: '#fdfbf7', E: '#f8b4d9',
    names: { A: 'Rosa Quartzo', B: 'Blush Suave', C: 'Ouro Nobre', D: 'Off-White Pérola', E: 'Rosa Doce' },
    finishes: { A: 'satin', B: 'satin', C: 'chrome', D: 'satin', E: 'matte' }
  };
  const buquePieces = buildHeliumBouquetPieces(palBuque);

  // 3B. Centro de Mesa com Estrela (~58×88 cm) — Mini Buquê sobre cilindro / mesa de convidados
  const palBuqueMesa: BalloonPaletteConfig = {
    A: '#60a5fa', B: '#bfdbfe', C: '#d4af37', D: '#fdfbf7', E: '#93c5fd',
    names: { A: 'Azul Celeste', B: 'Azul Bebê', C: 'Ouro Nobre', D: 'Off-White Pérola', E: 'Azul Céu' },
    finishes: { A: 'satin', B: 'matte', C: 'chrome', D: 'satin', E: 'satin' }
  };
  const buqueMesaPieces = buildTabletopStarBouquetPieces(palBuqueMesa);

  // 4. Cascata para Cilindro — drapeado diagonal realista da borda do cilindro 80cm escorrendo p/ esquerda no piso!
  const palCascataCilindro: BalloonPaletteConfig = {
    A: '#52796f', B: '#84a98c', C: '#d4af37', D: '#f7eed7', E: '#fdfbf7',
    names: { A: 'Verde Eucalipto', B: 'Sálvia Suave', C: 'Ouro Nobre', D: 'Areia Nude', E: 'Pérola' },
    finishes: { A: 'matte', B: 'matte', C: 'chrome', D: 'satin', E: 'satin' }
  };
  const cascataCilindroPieces = buildOrganicGarland({
    seed: 1049,
    spine: (t) => polylineBezier([
      // Nasce delicada no tampo do cilindro G (top=356), abraça a quina esquerda e escorre em cascata diagonal!
      [
        { x: 214, y: 348 },
        { x: 178, y: 346 },
        { x: 146, y: 364 },
        { x: 130, y: 404 }
      ],
      [
        { x: 130, y: 404 },
        { x: 112, y: 446 },
        { x: 94, y: 484 },
        { x: 54, y: 496 }
      ]
    ], t),
    widthProfile: smoothEnvelope([
      [0.0, 12],
      [0.20, 24],
      [0.44, 36],
      [0.70, 40],
      [0.88, 30],
      [1.0, 16]
    ]),
    anchors: [
      { t: 0.44, normalFrac: -0.18, sizeInches: 16, z: -8 },
      { t: 0.74, normalFrac: 0.14, sizeInches: 16, z: -10 }
    ],
    bodyCount: 35,
    microClusterCount: 3,
    floorY,
    packTightness: 0.74,
    compactSizes: true,
    accentRatio: 0.14
  }, palCascataCilindro);

  // 5. Mini Arco de Mesa (Pegue e Monte) — ambos os lados pousando limpos na linha do tampo da mesa!
  const palMiniArcoMesa: BalloonPaletteConfig = {
    A: '#f7dbe1', B: '#d8b4fe', C: '#d4af37', D: '#fdfbf7', E: '#a7f3d0',
    names: { A: 'Blush Suave', B: 'Lilás Lavanda', C: 'Ouro Nobre', D: 'Off-White Pérola', E: 'Menta Pastel' },
    finishes: { A: 'matte', B: 'matte', C: 'chrome', D: 'satin', E: 'matte' }
  };
  const miniArcoMesaPieces = buildOrganicGarland({
    seed: 1058,
    spine: (t) => polylineBezier([
      [
        { x: 74, y: 374 },
        { x: 64, y: 294 },
        { x: 104, y: 234 },
        { x: 184, y: 228 }
      ],
      [
        { x: 184, y: 228 },
        { x: 262, y: 232 },
        { x: 300, y: 292 },
        { x: 292, y: 372 }
      ]
    ], t),
    widthProfile: smoothEnvelope([
      [0.0, 26],
      [0.18, 36],
      [0.40, 32],
      [0.64, 24],
      [0.86, 20],
      [1.0, 14]
    ]),
    anchors: [
      { t: 0.16, normalFrac: -0.22, sizeInches: 16, z: -10 },
      { t: 0.44, normalFrac: 0.18, sizeInches: 12, z: -6 }
    ],
    bodyCount: 44,
    microClusterCount: 4,
    packTightness: 0.74,
    compactSizes: true,
    accentRatio: 0.14
  }, palMiniArcoMesa);

  // --------------------------------------------------------------------------
  // CATEGORIA 2: PAINÉIS & LATERAIS (5 modelos mais pedidos do Brasil!)
  // --------------------------------------------------------------------------

  // 6. Meio Arco Painel Redondo (PRESERVA ID 'modelo-demi-arco' usado no Safari Baby!)
  // Base assentada organicamente à esquerda do pé do painel redondo, subindo e afinando até ~2h!
  const palDemiArco: BalloonPaletteConfig = {
    A: '#52796f', B: '#84a98c', C: '#d4af37', D: '#f7eed7', E: '#fdfbf7',
    names: { A: 'Verde Eucalipto', B: 'Sálvia Suave', C: 'Ouro Nobre', D: 'Areia Nude', E: 'Pérola' },
    finishes: { A: 'matte', B: 'matte', C: 'chrome', D: 'satin', E: 'satin' }
  };
  const demiArcoPieces = buildOrganicGarland({
    seed: 2068,
    spine: (t) => {
      // De 142° (base esquerda apoiada no chão) até 334° (ponta delicada no topo direito)
      const angDeg = lerp(142, 334, t);
      const ang = (angDeg * Math.PI) / 180;
      const rad = lerp(156, 146, t) + Math.sin(t * Math.PI * 2.1) * 4;
      const floorPull = Math.pow(Math.max(0, 1 - t * 4.2), 2) * 58;
      const leftFlare = Math.pow(Math.max(0, 1 - t * 5.0), 2) * -14;
      return {
        x: panelCx + Math.cos(ang) * rad + leftFlare,
        y: 289 + Math.sin(ang) * rad + floorPull
      };
    },
    widthProfile: smoothEnvelope([
      [0.0, 48],
      [0.14, 54],
      [0.36, 48],
      [0.56, 44],
      [0.74, 34],
      [0.88, 22],
      [1.0, 12]
    ]),
    anchors: [
      { t: 0.08, normalFrac: -0.28, sizeInches: 18, z: -12 },
      { t: 0.34, normalFrac: -0.30, sizeInches: 18, z: -10 },
      { t: 0.56, normalFrac: 0.22, sizeInches: 16, z: -8 },
      { t: 0.78, normalFrac: -0.16, sizeInches: 12, z: -4 }
    ],
    bodyCount: 62,
    microClusterCount: 5,
    floorY,
    packTightness: 0.74,
    accentRatio: 0.14
  }, palDemiArco);

  // 7. Cascata Lateral Painel Romano (PRESERVA ID 'modelo-cascata-romana' usado na Fazendinha!)
  // Base generosa no chão + cintura suave + ombro florido abraçando o arco romano 1×2m até o topo!
  const palCascataRomana: BalloonPaletteConfig = {
    A: '#4d6b2c', B: '#85512b', C: '#c59a3f', D: '#f7eed7', E: '#84a98c',
    names: { A: 'Verde Oliva', B: 'Caramelo', C: 'Ouro Velho', D: 'Areia Nude', E: 'Sálvia Suave' },
    finishes: { A: 'matte', B: 'matte', C: 'chrome', D: 'satin', E: 'matte' }
  };
  const cascataRomanaPieces = buildOrganicGarland({
    seed: 2079,
    spine: (t) => polylineBezier([
      [
        { x: 102, y: 492 },
        { x: 70, y: 450 },
        { x: 72, y: 360 },
        { x: 84, y: 284 }
      ],
      [
        { x: 84, y: 284 },
        { x: 92, y: 212 },
        { x: 120, y: 140 },
        { x: 214, y: 124 }
      ]
    ], t),
    widthProfile: smoothEnvelope([
      [0.0, 48],
      [0.14, 54],
      [0.38, 36],
      [0.62, 46],
      [0.80, 34],
      [0.92, 22],
      [1.0, 12]
    ]),
    anchors: [
      { t: 0.10, normalFrac: -0.26, sizeInches: 18, z: -12 },
      { t: 0.58, normalFrac: -0.26, sizeInches: 16, z: -10 },
      { t: 0.80, normalFrac: 0.20, sizeInches: 16, z: -8 }
    ],
    bodyCount: 52,
    microClusterCount: 4,
    floorY,
    packTightness: 0.74,
    accentRatio: 0.14
  }, palCascataRomana);

  // 8. Guirlanda Orgânica de Topo (PRESERVA ID 'modelo-guirlanda-suspensa' usado no Jardim & 1º Aninho!)
  const palGuirlandaTopo: BalloonPaletteConfig = {
    A: '#c97a8e', B: '#f7dbe1', C: '#d4af37', D: '#fdfbf7', E: '#84a98c',
    names: { A: 'Rosa Quartzo', B: 'Blush Suave', C: 'Ouro Nobre', D: 'Off-White Pérola', E: 'Sálvia Suave' },
    finishes: { A: 'satin', B: 'satin', C: 'chrome', D: 'matte', E: 'matte' }
  };
  const guirlandaTopoPieces = buildOrganicGarland({
    seed: 2088,
    spine: (t) => cubicBezier(
      { x: 24, y: 178 },
      { x: 118, y: 116 },
      { x: 256, y: 122 },
      { x: 348, y: 176 },
      t
    ),
    widthProfile: smoothEnvelope([
      [0.0, 13],
      [0.14, 28],
      [0.34, 46],
      [0.54, 40],
      [0.74, 44],
      [0.90, 24],
      [1.0, 12]
    ]),
    anchors: [
      { t: 0.32, normalFrac: -0.22, sizeInches: 18, z: -10 },
      { t: 0.56, normalFrac: 0.22, sizeInches: 16, z: -8 },
      { t: 0.74, normalFrac: -0.20, sizeInches: 16, z: -10 }
    ],
    bodyCount: 50,
    microClusterCount: 4,
    packTightness: 0.74,
    accentRatio: 0.15
  }, palGuirlandaTopo);

  // 9. Nuvem Orgânica Aérea — super fofa, densa e macia sem balões soltos no topo!
  const palNuvem: BalloonPaletteConfig = {
    A: '#fdfbf7', B: '#bfdbfe', C: '#d4af37', D: '#ffffff', E: '#f7dbe1',
    names: { A: 'Off-White Pérola', B: 'Azul Bebê', C: 'Ouro Nobre', D: 'Branco Neve', E: 'Blush Suave' },
    finishes: { A: 'matte', B: 'satin', C: 'chrome', D: 'satin', E: 'matte' }
  };
  const nuvemPieces = buildOrganicGarland({
    seed: 2097,
    spine: (t) => cubicBezier(
      { x: 68, y: 208 },
      { x: 134, y: 174 },
      { x: 236, y: 174 },
      { x: 302, y: 208 },
      t
    ),
    widthProfile: smoothEnvelope([
      [0.0, 24],
      [0.20, 44],
      [0.48, 54],
      [0.74, 46],
      [0.92, 30],
      [1.0, 20]
    ]),
    anchors: [
      { t: 0.24, normalFrac: -0.14, sizeInches: 16, z: -10 },
      { t: 0.50, normalFrac: -0.12, sizeInches: 18, z: -12 },
      { t: 0.74, normalFrac: 0.14, sizeInches: 16, z: -8 }
    ],
    bodyCount: 48,
    microClusterCount: 4,
    packTightness: 0.71,
    accentRatio: 0.12
  }, palNuvem);

  // 10. Arranjo Orgânico de Chão — onda baixa, fluida e super coesa (sem calombo no topo esquerdo!)
  const palClusterChao: BalloonPaletteConfig = {
    A: '#c2410c', B: '#d97706', C: '#d4af37', D: '#fed7aa', E: '#fdfbf7',
    names: { A: 'Terracota', B: 'Caramelo Nude', C: 'Ouro Nobre', D: 'Areia Macaron', E: 'Off-White' },
    finishes: { A: 'matte', B: 'matte', C: 'chrome', D: 'matte', E: 'satin' }
  };
  const clusterChaoPieces = buildOrganicGarland({
    seed: 2104,
    spine: (t) => cubicBezier(
      { x: 66, y: 478 },
      { x: 126, y: 462 },
      { x: 216, y: 476 },
      { x: 302, y: 494 },
      t
    ),
    widthProfile: smoothEnvelope([
      [0.0, 30],
      [0.20, 46],
      [0.46, 42],
      [0.70, 32],
      [0.88, 20],
      [1.0, 12]
    ]),
    anchors: [
      { t: 0.22, normalFrac: 0.06, sizeInches: 18, z: -12 },
      { t: 0.48, normalFrac: 0.12, sizeInches: 16, z: -8 }
    ],
    bodyCount: 42,
    microClusterCount: 4,
    floorY,
    packTightness: 0.73,
    accentRatio: 0.14
  }, palClusterChao);

  // --------------------------------------------------------------------------
  // CATEGORIA 3: GRANDES & IMPACTO (4 modelos statement de alto padrão!)
  // --------------------------------------------------------------------------

  // 11. Arco Orgânico em L (PRESERVA ID 'modelo-arco-l-luxo' usado em 15 Anos & Luxo!)
  // Braço superior mais imponente (até x=356), ombro abundante e zero frestas!
  const palArcoL: BalloonPaletteConfig = {
    A: '#c97a8e', B: '#f7dbe1', C: '#d4af37', D: '#fdfbf7', E: '#fbcfe8',
    names: { A: 'Rosa Quartzo', B: 'Blush Suave', C: 'Ouro Nobre', D: 'Off-White Pérola', E: 'Rosa Bebê' },
    finishes: { A: 'satin', B: 'satin', C: 'chrome', D: 'matte', E: 'satin' }
  };
  const arcoLPieces = buildOrganicGarland({
    seed: 3115,
    spine: (t) => polylineBezier([
      [
        { x: 96, y: 492 },
        { x: 64, y: 446 },
        { x: 62, y: 314 },
        { x: 74, y: 198 }
      ],
      [
        { x: 74, y: 198 },
        { x: 84, y: 124 },
        { x: 196, y: 112 },
        { x: 354, y: 148 }
      ]
    ], t),
    widthProfile: smoothEnvelope([
      [0.0, 50],
      [0.12, 56],
      [0.32, 46],
      [0.52, 54],
      [0.68, 44],
      [0.84, 28],
      [1.0, 12]
    ]),
    anchors: [
      { t: 0.09, normalFrac: -0.26, sizeInches: 18, z: -12 },
      { t: 0.30, normalFrac: 0.22, sizeInches: 16, z: -8 },
      { t: 0.50, normalFrac: -0.26, sizeInches: 18, z: -12 },
      { t: 0.68, normalFrac: 0.20, sizeInches: 16, z: -8 }
    ],
    bodyCount: 84,
    microClusterCount: 6,
    floorY,
    packTightness: 0.72,
    accentRatio: 0.14
  }, palArcoL);

  // 12. Moldura Painel Redondo 240° (densa, contínua, ZERO buracos!)
  const palMolduraRedonda: BalloonPaletteConfig = {
    A: '#60a5fa', B: '#bfdbfe', C: '#cbd5e1', D: '#ffffff', E: '#1e40af',
    names: { A: 'Azul Celeste', B: 'Azul Bebê', C: 'Prata Espelho', D: 'Branco Neve', E: 'Azul Real' },
    finishes: { A: 'satin', B: 'matte', C: 'chrome', D: 'matte', E: 'satin' }
  };
  const molduraRedondaPieces = buildOrganicGarland({
    seed: 3122,
    spine: (t) => {
      const angDeg = lerp(146, 388, t);
      const ang = (angDeg * Math.PI) / 180;
      const rad = 148 + Math.sin(t * Math.PI * 3) * 4;
      return {
        x: panelCx + Math.cos(ang) * rad,
        y: 289 + Math.sin(ang) * rad
      };
    },
    widthProfile: smoothEnvelope([
      [0.0, 18],
      [0.14, 42],
      [0.32, 50],
      [0.52, 38],
      [0.72, 46],
      [0.88, 34],
      [1.0, 14]
    ]),
    anchors: [
      { t: 0.18, normalFrac: -0.28, sizeInches: 16, z: -10 },
      { t: 0.34, normalFrac: 0.20, sizeInches: 18, z: -12 },
      { t: 0.70, normalFrac: -0.26, sizeInches: 18, z: -12 },
      { t: 0.84, normalFrac: 0.22, sizeInches: 16, z: -8 }
    ],
    bodyCount: 76,
    microClusterCount: 6,
    floorY,
    packTightness: 0.74,
    accentRatio: 0.14
  }, palMolduraRedonda);

  // 13. Arco Completo / Portal Orgânico (PRESERVA ID 'modelo-arco-duplo' usado no Chá Revelação!)
  // Assimetria orgânica elegante: ombro esquerdo e base direita fartos, topo fluido com toques dourados nas costuras!
  const palArcoCompleto: BalloonPaletteConfig = {
    A: '#bfdbfe', B: '#fbcfe8', C: '#d4af37', D: '#fdfbf7', E: '#93c5fd',
    names: { A: 'Azul Bebê', B: 'Rosa Bebê', C: 'Ouro Nobre', D: 'Off-White Pérola', E: 'Azul Céu' },
    finishes: { A: 'satin', B: 'satin', C: 'chrome', D: 'matte', E: 'satin' }
  };
  const arcoCompletoPieces = buildOrganicGarland({
    seed: 3137,
    spine: (t) => polylineBezier([
      [
        { x: 46, y: 492 },
        { x: 32, y: 368 },
        { x: 42, y: 168 },
        { x: 185, y: 120 }
      ],
      [
        { x: 185, y: 120 },
        { x: 328, y: 168 },
        { x: 338, y: 368 },
        { x: 324, y: 492 }
      ]
    ], t),
    widthProfile: smoothEnvelope([
      [0.0, 42],
      [0.14, 46],
      [0.32, 56],
      [0.52, 34],
      [0.72, 42],
      [0.88, 54],
      [1.0, 44]
    ]),
    anchors: [
      { t: 0.08, normalFrac: -0.26, sizeInches: 18, z: -12 },
      { t: 0.30, normalFrac: -0.28, sizeInches: 18, z: -12 },
      { t: 0.54, normalFrac: 0.20, sizeInches: 16, z: -8 },
      { t: 0.78, normalFrac: -0.24, sizeInches: 16, z: -10 },
      { t: 0.90, normalFrac: 0.26, sizeInches: 18, z: -12 }
    ],
    bodyCount: 90,
    microClusterCount: 6,
    floorY,
    packTightness: 0.74,
    colorStyle: 'blocos',
    bodySlots: ['A', 'B', 'D'],
    accentSlot: 'C',
    accentRatio: 0.14
  }, palArcoCompleto);

  // 14. Coluna Orgânica com Bubble 24" (PRESERVA ID 'modelo-totem-coluna'!)
  const palTotemColuna: BalloonPaletteConfig = {
    A: '#18181b', B: '#d4af37', C: '#d4af37', D: '#fdfbf7', E: '#52525b',
    names: { A: 'Preto Noite', B: 'Ouro Nobre', C: 'Ouro Cromo', D: 'Off-White Pérola', E: 'Chumbo' },
    finishes: { A: 'matte', B: 'chrome', C: 'chrome', D: 'satin', E: 'matte' }
  };
  const totemColunaPieces = buildColumnWithBubblePieces(palTotemColuna);

  return [
    makeTemplate({
      id: 'modelo-arco-l-luxo',
      name: 'Arco Orgânico em L',
      description: 'Base encorpada no piso, ombro volumoso e caída suave e afinada sobre painéis romanos ou retangulares.',
      category: 'grandes',
      recommendedBackdrop: 'romano',
      palette: palArcoL,
      pieces: arcoLPieces
    }),
    makeTemplate({
      id: 'modelo-demi-arco',
      name: 'Meio Arco Painel Redondo',
      description: 'Desconstruído assimétrico que abraça com precisão o painel redondo Ø 1,50 m, afinando nas pontas.',
      category: 'paineis',
      recommendedBackdrop: 'redondo',
      palette: palDemiArco,
      pieces: demiArcoPieces
    }),
    makeTemplate({
      id: 'modelo-buque-helio',
      name: 'Buquê Flutuante (Hélio)',
      description: 'Clássico buquê com coração metalizado, esfera 4D, fitilhos curvos e base de balões para mesas e entradas.',
      category: 'pequenos',
      recommendedBackdrop: 'cilindro',
      palette: palBuque,
      pieces: buquePieces
    }),
    makeTemplate({
      id: 'modelo-buque-mesa',
      name: 'Centro de Mesa com Estrela',
      description: 'Mini buquê compacto com estrela metalizada 18" e esfera 4D para tampo de cilindros e mesas de convidados.',
      category: 'pequenos',
      recommendedBackdrop: 'cilindro',
      palette: palBuqueMesa,
      pieces: buqueMesaPieces
    }),
    makeTemplate({
      id: 'modelo-mini-guirlanda-mesa',
      name: 'Mini Guirlanda de Mesa',
      description: 'Guirlanda compacta, densa e delicada ideal para frente de mesa de bolo e kits Pegue e Monte.',
      category: 'pequenos',
      recommendedBackdrop: 'cilindro',
      palette: palMiniGuirlanda,
      pieces: miniGuirlandaPieces
    }),
    makeTemplate({
      id: 'modelo-cascata-mesa',
      name: 'Cascata para Cilindro',
      description: 'Contorna o tampo do cilindro de 80 cm e escorre em cascata diagonal até repousar no piso.',
      category: 'pequenos',
      recommendedBackdrop: 'cilindro',
      palette: palCascataCilindro,
      pieces: cascataCilindroPieces
    }),
    makeTemplate({
      id: 'modelo-mini-cacho',
      name: 'Mini Cacho Orgânico',
      description: 'Arranjo compacto e charmoso para canto de mesa, pé de cilindro ou composição secundária.',
      category: 'pequenos',
      recommendedBackdrop: 'cilindro',
      palette: palMiniCacho,
      pieces: miniCachoPieces
    }),
    makeTemplate({
      id: 'modelo-mini-arco-mesa',
      name: 'Mini Arco de Mesa',
      description: 'Mini arco desconstruído sobre a mesa para emoldurar o bolo em festas intimistas e mesversários.',
      category: 'pequenos',
      recommendedBackdrop: 'cilindro',
      palette: palMiniArcoMesa,
      pieces: miniArcoMesaPieces
    }),
    makeTemplate({
      id: 'modelo-cascata-romana',
      name: 'Cascata Lateral (Romano)',
      description: 'Acompanha suavemente a lateral e o topo curvo do painel romano 1 × 2 m com base firme e ponta afinada.',
      category: 'paineis',
      recommendedBackdrop: 'romano',
      palette: palCascataRomana,
      pieces: cascataRomanaPieces
    }),
    makeTemplate({
      id: 'modelo-guirlanda-suspensa',
      name: 'Guirlanda Orgânica de Topo',
      description: 'Guirlanda horizontal fluida e encorpada para topo de painéis, letreiros neon e paredes.',
      category: 'paineis',
      recommendedBackdrop: 'romano',
      palette: palGuirlandaTopo,
      pieces: guirlandaTopoPieces
    }),
    makeTemplate({
      id: 'modelo-cluster-chao',
      name: 'Arranjo Orgânico de Chão',
      description: 'Onda baixa assimétrica que traz acabamento profissional ao piso em frente a painéis e cilindros.',
      category: 'paineis',
      recommendedBackdrop: 'cilindro',
      palette: palClusterChao,
      pieces: clusterChaoPieces
    }),
    makeTemplate({
      id: 'modelo-nuvem-suspensa',
      name: 'Nuvem Orgânica Aérea',
      description: 'Volume fofo em lóbulos suspensos ideal para teto, chá de bebê, mesversário e fundos delicados.',
      category: 'paineis',
      recommendedBackdrop: 'livre',
      palette: palNuvem,
      pieces: nuvemPieces
    }),
    makeTemplate({
      id: 'modelo-totem-coluna',
      name: 'Coluna Orgânica com Bubble',
      description: 'Totem esguio moderno com colarinho metálico e balão Bubble transparente 24" no topo.',
      category: 'grandes',
      recommendedBackdrop: 'cilindro',
      palette: palTotemColuna,
      pieces: totemColunaPieces
    }),
    makeTemplate({
      id: 'modelo-moldura-redonda',
      name: 'Moldura Painel Redondo 240°',
      description: 'Contorno orgânico contínuo e denso abraçando quase toda a circunferência do painel redondo Ø 1,50 m.',
      category: 'grandes',
      recommendedBackdrop: 'redondo',
      palette: palMolduraRedonda,
      pieces: molduraRedondaPieces
    }),
    makeTemplate({
      id: 'modelo-arco-duplo',
      name: 'Arco Completo / Portal',
      description: 'Portal orgânico inteiro de piso a piso com assimetria elegante para entradas, chá revelação e painéis duplos.',
      category: 'grandes',
      recommendedBackdrop: 'romano',
      palette: palArcoCompleto,
      pieces: arcoCompletoPieces
    })
  ];
}
