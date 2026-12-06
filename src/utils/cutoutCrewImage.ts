const cutoutCache = new Map<string, string>();
const pendingCutouts = new Map<string, Promise<string>>();

/**
 * Strips the uniform dark charcoal studio background surrounding each 3D
 * crew diorama via perimeter-seeded BFS flood fill and 2px alpha feathering,
 * preventing dark rectangular seams while preserving interior dark details.
 */
export function getTransparentCrewImage(src: string): Promise<string> {
  const cached = cutoutCache.get(src);
  if (cached) return Promise.resolve(cached);

  const pending = pendingCutouts.get(src);
  if (pending) return pending;

  const task = new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const maxDim = 760;
        const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || maxDim, img.naturalHeight || maxDim));
        const w = Math.max(1, Math.round((img.naturalWidth || maxDim) * scale));
        const h = Math.max(1, Math.round((img.naturalHeight || maxDim) * scale));

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }

        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;
        const total = w * h;

        // Sample average dark studio background color from the 4 outer corners
        const corners = [0, w - 1, (h - 1) * w, h * w - 1];
        let sumR = 0;
        let sumG = 0;
        let sumB = 0;
        corners.forEach((p) => {
          const i = p * 4;
          sumR += data[i];
          sumG += data[i + 1];
          sumB += data[i + 2];
        });
        const bgR = sumR / 4;
        const bgG = sumG / 4;
        const bgB = sumB / 4;

        // Flood-fill mask: 1 = outer background, 0 = foreground island & crew
        const bgMask = new Uint8Array(total);
        const queue = new Int32Array(total);
        let head = 0;
        let tail = 0;

        const isDarkStudioPixel = (idx: number): boolean => {
          const o = idx * 4;
          const r = data[o];
          const g = data[o + 1];
          const b = data[o + 2];
          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          const chroma = maxC - minC;
          const dist = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB);
          // Match dark neutral studio background + soft edge vignette, reject warm soil/green grass
          return maxC <= 46 && chroma <= 13 && dist <= 52;
        };

        const pushIfBg = (idx: number) => {
          if (bgMask[idx] === 0 && isDarkStudioPixel(idx)) {
            bgMask[idx] = 1;
            queue[tail++] = idx;
          }
        };

        for (let x = 0; x < w; x++) {
          pushIfBg(x);
          pushIfBg((h - 1) * w + x);
        }
        for (let y = 1; y < h - 1; y++) {
          pushIfBg(y * w);
          pushIfBg(y * w + (w - 1));
        }

        while (head < tail) {
          const curr = queue[head++];
          const cx = curr % w;
          const cy = (curr - cx) / w;
          if (cx > 0) pushIfBg(curr - 1);
          if (cx < w - 1) pushIfBg(curr + 1);
          if (cy > 0) pushIfBg(curr - w);
          if (cy < h - 1) pushIfBg(curr + w);
        }

        // Compute distance (0..3) from background into foreground for silky 3px edge feathering
        const edgeDist = new Uint8Array(total);
        edgeDist.fill(255);
        for (let i = 0; i < total; i++) {
          if (bgMask[i] === 1) {
            edgeDist[i] = 0;
          }
        }

        for (let pass = 1; pass <= 3; pass++) {
          for (let y = 1; y < h - 1; y++) {
            const row = y * w;
            for (let x = 1; x < w - 1; x++) {
              const i = row + x;
              if (edgeDist[i] === 255) {
                if (
                  edgeDist[i - 1] === pass - 1 ||
                  edgeDist[i + 1] === pass - 1 ||
                  edgeDist[i - w] === pass - 1 ||
                  edgeDist[i + w] === pass - 1
                ) {
                  edgeDist[i] = pass;
                }
              }
            }
          }
        }

        for (let i = 0; i < total; i++) {
          const d = edgeDist[i];
          const alphaIdx = i * 4 + 3;
          if (d === 0) {
            data[alphaIdx] = 0;
          } else if (d === 1) {
            // Feather edge pixels while removing dark background fringe
            const o = i * 4;
            const lum = Math.max(data[o], data[o + 1], data[o + 2]);
            data[alphaIdx] = lum < 52 ? 48 : 118;
          } else if (d === 2) {
            data[alphaIdx] = 205;
          } else if (d === 3) {
            data[alphaIdx] = 242;
          }
        }

        ctx.putImageData(imageData, 0, 0);
        const resultUrl = canvas.toDataURL('image/png');
        cutoutCache.set(src, resultUrl);
        resolve(resultUrl);
      } catch {
        resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });

  pendingCutouts.set(src, task);
  return task;
}
