const applySCurve = (value) => {
  const normalized = value / 255;
  let curved;
  if (normalized < 0.5) {
    curved = Math.pow(normalized * 0.85, 1.4) * 0.75;
  } else {
    const highlight = (normalized - 0.5) * 2;
    curved = 0.375 + Math.pow(highlight, 0.85) * 0.625;
  }
  return Math.max(0, Math.min(255, Math.round(curved * 255)));
};

const applyContrast = (value, strength) => {
  const normalized = value / 255;
  const factor = (259 * (strength * 128 + 128)) / (128 * (259 - strength * 128));
  const contrasted = factor * (normalized - 0.5) + 0.5;
  return Math.max(0, Math.min(255, Math.round(contrasted * 255)));
};

const dropBlacks = (value) => {
  const normalized = value / 255;
  const dropped = Math.max(0, normalized - 0.078);
  return Math.max(0, Math.min(255, Math.round(dropped * 255)));
};

const applyClarity = (data, width, height, amount = 0.25) => {
  const blurred = boxBlur(data, width, height, 1);
  for (let i = 0; i < data.length; i += 4) {
    const edgeR = data[i] - blurred[i];
    const edgeG = data[i + 1] - blurred[i + 1];
    const edgeB = data[i + 2] - blurred[i + 2];

    data[i] = Math.max(0, Math.min(255, data[i] + edgeR * amount));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + edgeG * amount));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + edgeB * amount));
  }
};

const applyEditorialMatteBlackAndWhite = (data, width, height) => {
  applyBeautifyFilter(data, width, height, 0.4);
  applyClarity(data, width, height, 0.25);

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    const gray = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const curved = applySCurve(gray);
    const contrasted = applyContrast(curved, 1.35);
    const final = dropBlacks(contrasted);

    data[i] = final;
    data[i + 1] = final;
    data[i + 2] = final;
  }
};

const applyEspressoCreamSepia = (data, width, height) => {
  applyBeautifyFilter(data, width, height, 0.4);
  applyClarity(data, width, height, 0.25);

  const exposureFactor = 0.72;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i] * exposureFactor;
    const g = data[i + 1] * exposureFactor;
    const b = data[i + 2] * exposureFactor;

    const gray = 0.2126 * r + 0.7152 * g + 0.0722 * b;

    let newR = gray * 1.30;
    let newG = gray * 1.15;
    let newB = gray * 0.65;

    newR = applyContrast(newR, 1.35);
    newG = applyContrast(newG, 1.35);
    newB = applyContrast(newB, 1.35);

    newR = applySCurve(newR);
    newG = applySCurve(newG);
    newB = applySCurve(newB);

    newR = dropBlacks(newR);
    newG = dropBlacks(newG);
    newB = dropBlacks(newB);

    data[i] = Math.max(0, Math.min(255, Math.round(newR)));
    data[i + 1] = Math.max(0, Math.min(255, Math.round(newG)));
    data[i + 2] = Math.max(0, Math.min(255, Math.round(newB)));
  }
};

const boxBlur = (data, width, height, radius) => {
  const output = new Uint8ClampedArray(data);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let r = 0, g = 0, b = 0, count = 0;
      for (let ky = -radius; ky <= radius; ky++) {
        for (let kx = -radius; kx <= radius; kx++) {
          const px = Math.min(Math.max(x + kx, 0), width - 1);
          const py = Math.min(Math.max(y + ky, 0), height - 1);
          const idx = (py * width + px) * 4;
          r += data[idx];
          g += data[idx + 1];
          b += data[idx + 2];
          count++;
        }
      }
      const idx = (y * width + x) * 4;
      output[idx] = r / count;
      output[idx + 1] = g / count;
      output[idx + 2] = b / count;
    }
  }
  return output;
};

const softLightBlend = (base, blend) => {
  const b = base / 255;
  const a = blend / 255;
  let result;
  if (a < 0.5) {
    result = 2 * b * a + b * b * (1 - 2 * a);
  } else {
    result = 2 * b * (1 - a) + Math.sqrt(b) * (2 * a - 1);
  }
  return Math.max(0, Math.min(255, Math.round(result * 255)));
};

const applyBeautifyFilter = (data, width, height, intensity = 0.6) => {
  intensity = Math.max(0, Math.min(1, intensity));
  const blurRadius = Math.max(2, Math.min(5, Math.floor(width / 400)));
  const blurred = boxBlur(data, width, height, blurRadius);

  for (let i = 0; i < data.length; i += 4) {
    const blendedR = softLightBlend(data[i], blurred[i]);
    const blendedG = softLightBlend(data[i + 1], blurred[i + 1]);
    const blendedB = softLightBlend(data[i + 2], blurred[i + 2]);

    data[i] = Math.round(data[i] * (1 - intensity) + blendedR * intensity);
    data[i + 1] = Math.round(data[i + 1] * (1 - intensity) + blendedG * intensity);
    data[i + 2] = Math.round(data[i + 2] * (1 - intensity) + blendedB * intensity);
  }
};

const applyOliveMatteFilter = (data, width, height) => {
  applyBeautifyFilter(data, width, height, 0.4);
  applyClarity(data, width, height, 0.25);

  const shadowR = 11, shadowG = 13, shadowB = 8;
  const highlightR = 197, highlightG = 200, highlightB = 184;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const curved = applySCurve(luminance);
    const norm = curved / 255;

    const mappedR = shadowR + (highlightR - shadowR) * norm;
    const mappedG = shadowG + (highlightG - shadowG) * norm;
    const mappedB = shadowB + (highlightB - shadowB) * norm;

    const blendFactor = 0.90;
    const origDesatR = r * 0.25 + luminance * 0.75;
    const origDesatG = g * 0.35 + luminance * 0.65;
    const origDesatB = b * 0.20 + luminance * 0.80;

    let finalR = mappedR * blendFactor + origDesatR * (1 - blendFactor);
    let finalG = mappedG * blendFactor + origDesatG * (1 - blendFactor);
    let finalB = mappedB * blendFactor + origDesatB * (1 - blendFactor);

    finalR = applyContrast(finalR, 1.35);
    finalG = applyContrast(finalG, 1.35);
    finalB = applyContrast(finalB, 1.35);

    finalR = dropBlacks(finalR);
    finalG = dropBlacks(finalG);
    finalB = dropBlacks(finalB);

    finalG = Math.min(255, finalG * 1.05);
    finalB = Math.max(0, finalB * 0.92);

    data[i] = Math.round(finalR);
    data[i + 1] = Math.round(finalG);
    data[i + 2] = Math.round(finalB);
  }
};

export const applyMatrix = (imageData, filterType) => {
  const data = imageData.data;
  const width = imageData.width;
  const height = imageData.height;

  switch (filterType) {
    case 'editorial-bw':
      applyEditorialMatteBlackAndWhite(data, width, height);
      break;
    case 'espresso-sepia':
      applyEspressoCreamSepia(data, width, height);
      break;
    case 'olive-matte':
      applyOliveMatteFilter(data, width, height);
      break;
    case 'original':
    default:
      break;
  }

  return imageData;
};

export const createDownloadLink = (canvas, filterName) => {
  try {
    const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
    const downloadAnchor = document.createElement('a');
    const timestamp = new Date().getTime();
    const sanitizedFilterName = filterName.toLowerCase().replace(/\s+/g, '-');

    downloadAnchor.href = dataUrl;
    downloadAnchor.download = `preset-vibe-${sanitizedFilterName}-${timestamp}.jpg`;
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    document.body.removeChild(downloadAnchor);

    return true;
  } catch {
    return false;
  }
};

export const validateImage = (img) => {
  const maxDimension = 8000;
  const maxPixels = 20000000;
  const totalPixels = img.naturalWidth * img.naturalHeight;

  if (img.naturalWidth > maxDimension || img.naturalHeight > maxDimension) {
    return { valid: false, message: 'image too large' };
  }

  if (totalPixels > maxPixels) {
    return { valid: false, message: 'image too large' };
  }

  return { valid: true };
};
