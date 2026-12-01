  function sampleLogo(image) {
    const fit = Math.min(1, 480 / Math.max(image.width, image.height));
    const w = Math.max(1, Math.round(image.width * fit));
    const h = Math.max(1, Math.round(image.height * fit));
    const buffer = new OffscreenCanvas(w, h);
    const source = buffer.getContext('2d', { willReadFrequently: true });
    source.drawImage(image, 0, 0, w, h);
    const { data } = source.getImageData(0, 0, w, h);
    const corners = [0, (w - 1) * 4, (h - 1) * w * 4, (w * h - 1) * 4];
    let hasTransparency = false;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 32) { hasTransparency = true; break; }
    }
    const background = [0, 1, 2].map(channel => {
      const samples = corners.map(index => data[index + channel]).sort((a, b) => a - b);
      return (samples[1] + samples[2]) / 2;
    });
    const contrastAt = i => Math.max(Math.abs(data[i] - background[0]), Math.abs(data[i + 1] - background[1]), Math.abs(data[i + 2] - background[2]));
    const borderNoise = corners.map(contrastAt).sort((a, b) => a - b)[2];
    const threshold = Math.max(38, Math.min(115, borderNoise + 22));
    const foreground = new Uint8Array(w * h);
    let left = w, right = -1, top = h, bottom = -1;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const index = (y * w + x) * 4;
        if (data[index + 3] < 110 || (!hasTransparency && contrastAt(index) < threshold)) continue;
        foreground[y * w + x] = 1;
        left = Math.min(left, x); right = Math.max(right, x);
        top = Math.min(top, y); bottom = Math.max(bottom, y);
      }
    }
    if (right < left) throw new Error('No silhouette found. Try a transparent PNG or a higher-contrast image.');
    const scale = Math.min(600 / (right - left + 1), 450 / (bottom - top + 1));
    const dots = [];
    const cols = Math.max(1, Math.round((right - left + 1) * scale / 8.9));
    const rows = Math.max(1, Math.round((bottom - top + 1) * scale / 7.84));
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const sx = left + Math.floor((col + .5) * (right - left + 1) / cols);
        const sy = top + Math.floor((row + .5) * (bottom - top + 1) / rows);
        if (!foreground[sy * w + sx]) continue;
        const x = 559 + (col - (cols - 1) / 2) * 8.9;
        const y = 427 + (row - (rows - 1) / 2) * 7.84;
        const gray = 91 + ((col * 37 + row * 73 + col * row * 11) % 27);
        const index = (sy * w + sx) * 4;
        const color = [data[index], data[index + 1], data[index + 2]];
        dots.push({ x, y, gray, color, along: x - y, phase: (x + y - 980) / 105 });
      }
    }
    if (!dots.length) throw new Error('The logo is too fine for the dot grid. Try a mark with thicker strokes.');
    return dots;
  }


self.onmessage = async ({ data }) => {
  let bitmap;
  try {
    try {
      bitmap = data instanceof ImageBitmap ? data : await createImageBitmap(data);
    } catch {
      self.postMessage({ decodeFailed: true });
      return;
    }
    self.postMessage({ dots: sampleLogo(bitmap) });
  } catch (error) {
    self.postMessage({ error: error.message || 'Could not create a silhouette.' });
  } finally {
    bitmap?.close();
  }
};

