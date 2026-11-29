const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const sharp = require('sharp');

let ffmpegPath = 'ffmpeg';
try {
  ffmpegPath = require('ffmpeg-static') || 'ffmpeg';
} catch (e) {
  ffmpegPath = 'ffmpeg';
}

function getFileHash(filePath) {
  const content = fs.readFileSync(filePath);
  return crypto.createHash('md5').update(content).digest('hex');
}

function probeVideo(filePath) {
  const res = spawnSync(ffmpegPath, ['-i', filePath], { encoding: 'utf8' });
  const output = (res.stderr || '') + (res.stdout || '');

  const durationMatch = output.match(/Duration:\s*(\d+):(\d+):(\d+\.?\d*)/);
  let duration = 0;
  if (durationMatch) {
    const hours = parseFloat(durationMatch[1]);
    const minutes = parseFloat(durationMatch[2]);
    const seconds = parseFloat(durationMatch[3]);
    duration = hours * 3600 + minutes * 60 + seconds;
  }

  const resMatch = output.match(/Stream #0:0[^\n]*?Video:[^\n]*?(\d{3,4})x(\d{3,4})/);
  let width = 720;
  let height = 960;
  if (resMatch) {
    width = parseInt(resMatch[1], 10);
    height = parseInt(resMatch[2], 10);
  }

  return { duration, width, height };
}

async function sampleCornerGreen(filePath) {
  const tmpFrame = path.join(__dirname, '..', `tmp_sample_gs_${Date.now()}.png`);
  try {
    spawnSync(ffmpegPath, ['-y', '-i', filePath, '-vframes', '1', tmpFrame]);
    const { data, info } = await sharp(tmpFrame).raw().toBuffer({ resolveWithObject: true });
    function getPixel(x, y) {
      const idx = (y * info.width + x) * info.channels;
      return [data[idx], data[idx + 1], data[idx + 2]];
    }

    const corners = [
      getPixel(5, 5),
      getPixel(info.width - 6, 5),
      getPixel(5, info.height - 6),
      getPixel(info.width - 6, info.height - 6),
      getPixel(15, 15),
      getPixel(info.width - 16, 15)
    ];

    const avg = [0, 1, 2].map(c => Math.round(corners.reduce((sum, p) => sum + p[c], 0) / corners.length));
    const maxSpread = Math.max(
      ...corners.map(p => Math.abs(p[0] - avg[0]) + Math.abs(p[1] - avg[1]) + Math.abs(p[2] - avg[2]))
    );
    const isUniformGreen = avg[1] > avg[0] + 25 && avg[1] > avg[2] + 25 && maxSpread < 45;
    const hex = '0x' + avg.map(c => c.toString(16).padStart(2, '0')).join('');
    return { avg, hex, isUniformGreen };
  } finally {
    if (fs.existsSync(tmpFrame)) {
      try { fs.unlinkSync(tmpFrame); } catch (e) {}
    }
  }
}

async function checkHasAlpha(filePath, duration) {
  const tmpCheckDir = path.join(__dirname, '..', `tmp_alpha_chk_${Date.now()}`);
  fs.mkdirSync(tmpCheckDir, { recursive: true });
  try {
    const ext = path.extname(filePath).toLowerCase();
    const args = ['-y'];
    if (ext === '.webm') args.push('-c:v', 'libvpx-vp9');
    args.push('-i', filePath, '-vf', `fps=${(3 / (duration || 3)).toFixed(4)}`, '-vframes', '3', path.join(tmpCheckDir, 'chk-%02d.png'));
    const res = spawnSync(ffmpegPath, args, { encoding: 'utf8' });
    if (res.status !== 0) return { hasAlpha: false, ratios: [] };

    const files = fs.readdirSync(tmpCheckDir).filter(f => f.endsWith('.png')).sort();
    const ratios = [];
    for (const f of files) {
      const { data, info } = await sharp(path.join(tmpCheckDir, f)).raw().toBuffer({ resolveWithObject: true });
      if (info.channels < 4) {
        ratios.push(0);
        continue;
      }
      let transparent = 0;
      const total = info.width * info.height;
      for (let i = 3; i < data.length; i += 4) {
        if (data[i] < 240) transparent++;
      }
      ratios.push(+(transparent * 100 / total).toFixed(2));
    }
    const hasAlpha = ratios.length > 0 && ratios.some(r => r >= 5 && r < 100);
    return { hasAlpha, ratios };
  } finally {
    try { fs.rmSync(tmpCheckDir, { recursive: true, force: true }); } catch (e) {}
  }
}

async function processStrip(config) {
  const { id, source, mode = 'auto', frames = 32, similarity = 0.12, blend = 0.04 } = config;
  console.log(`\n========================================`);
  console.log(`Processing film strip "${id}" (requested mode=${mode}, ${frames} frames)`);
  console.log(`========================================`);

  let fullSourcePath = path.resolve(source);
  if (!fs.existsSync(fullSourcePath)) {
    fullSourcePath = path.resolve('image', 'video', path.basename(source));
  }
  if (!fs.existsSync(fullSourcePath)) {
    fullSourcePath = path.resolve('image', path.basename(source));
  }
  if (!fs.existsSync(fullSourcePath)) {
    throw new Error(`Source video not found: ${source}`);
  }

  const sourceHash = getFileHash(fullSourcePath);
  const outDir = path.resolve('public', 'strips', id);
  const metaFile = path.join(outDir, 'meta.json');
  const compDir = path.resolve('tmp_composites', id);

  // Idempotency check (also skip only if composites already exist or mode matches)
  if (fs.existsSync(metaFile)) {
    try {
      const existingMeta = JSON.parse(fs.readFileSync(metaFile, 'utf8'));
      if (
        existingMeta.sourceHash === sourceHash &&
        existingMeta.frameCount === frames &&
        existingMeta.requestedMode === mode
      ) {
        const firstFrame = path.join(outDir, 'frame-01.webp');
        const lastFrame = path.join(outDir, `frame-${String(frames).padStart(2, '0')}.webp`);
        if (fs.existsSync(firstFrame) && fs.existsSync(lastFrame)) {
          console.log(`Strip "${id}" is up to date (source unchanged). Skipping.`);
          return existingMeta;
        }
      }
    } catch (e) {}
  }

  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  } else {
    // Clean stale frames if frame count changed
    for (const f of fs.readdirSync(outDir)) {
      if (f.startsWith('frame-') && f.endsWith('.webp')) {
        fs.unlinkSync(path.join(outDir, f));
      }
    }
  }

  const videoInfo = probeVideo(fullSourcePath);
  let resolvedMode = mode;
  if (mode === 'auto') {
    const alphaCheck = await checkHasAlpha(fullSourcePath, videoInfo.duration);
    if (alphaCheck.hasAlpha) {
      resolvedMode = 'alpha';
      console.log(`Auto-detected mode: alpha (transparent ratios: ${alphaCheck.ratios.join('%, ')}%)`);
    } else {
      const greenCheck = await sampleCornerGreen(fullSourcePath);
      if (greenCheck.isUniformGreen) {
        resolvedMode = 'greenscreen';
        console.log(`Auto-detected mode: greenscreen (corner hex: ${greenCheck.hex})`);
      } else {
        resolvedMode = 'passthrough';
        console.log(`Auto-detected mode: passthrough (normal video with background, no cutout)`);
      }
    }
  }

  const targetFps = frames / (videoInfo.duration || 11.366);
  const tmpDir = path.join(__dirname, '..', `tmp_strip_${id}_${Date.now()}`);
  fs.mkdirSync(tmpDir, { recursive: true });

  const ffmpegArgs = ['-y'];
  if (resolvedMode === 'alpha') {
    const ext = path.extname(fullSourcePath).toLowerCase();
    if (ext === '.webm') {
      ffmpegArgs.push('-c:v', 'libvpx-vp9');
    }
    ffmpegArgs.push('-i', fullSourcePath);
    ffmpegArgs.push('-vf', `fps=${targetFps.toFixed(5)}`);
  } else if (resolvedMode === 'greenscreen') {
    const greenInfo = await sampleCornerGreen(fullSourcePath);
    console.log(`Sampled green screen color: ${greenInfo.hex}`);
    ffmpegArgs.push('-i', fullSourcePath);
    const filter = `fps=${targetFps.toFixed(5)},chromakey=${greenInfo.hex}:${similarity}:${blend},despill=green`;
    ffmpegArgs.push('-vf', filter);
  } else {
    ffmpegArgs.push('-i', fullSourcePath);
    ffmpegArgs.push('-vf', `fps=${targetFps.toFixed(5)}`);
  }

  ffmpegArgs.push('-vframes', String(frames));
  ffmpegArgs.push(path.join(tmpDir, 'frame-%02d.png'));

  console.log(`Extracting ${frames} frames (${resolvedMode})...`);
  const ffmpegRes = spawnSync(ffmpegPath, ffmpegArgs, { encoding: 'utf8' });
  if (ffmpegRes.status !== 0) {
    throw new Error(`ffmpeg failed: ${ffmpegRes.stderr}`);
  }

  const rawFiles = fs.readdirSync(tmpDir).filter(f => f.endsWith('.png')).sort().slice(0, frames);
  console.log(`Extracted ${rawFiles.length} frames.`);

  // Step 2: Compute union alpha bounding box across ALL frames (for alpha/greenscreen)
  let unionMinX = Infinity;
  let unionMinY = Infinity;
  let unionMaxX = -Infinity;
  let unionMaxY = -Infinity;
  let origW = 0;
  let origH = 0;

  for (const f of rawFiles) {
    const filePath = path.join(tmpDir, f);
    const { data, info } = await sharp(filePath).raw().toBuffer({ resolveWithObject: true });
    origW = info.width;
    origH = info.height;

    if (info.channels < 4 || resolvedMode === 'passthrough') {
      unionMinX = 0;
      unionMinY = 0;
      unionMaxX = origW - 1;
      unionMaxY = origH - 1;
      break;
    }

    for (let y = 0; y < info.height; y++) {
      for (let x = 0; x < info.width; x++) {
        const a = data[(y * info.width + x) * 4 + 3];
        if (a > 15) {
          if (x < unionMinX) unionMinX = x;
          if (x > unionMaxX) unionMaxX = x;
          if (y < unionMinY) unionMinY = y;
          if (y > unionMaxY) unionMaxY = y;
        }
      }
    }
  }

  if (unionMinX >= unionMaxX) {
    unionMinX = 0;
    unionMaxX = origW - 1;
    unionMinY = 0;
    unionMaxY = origH - 1;
  }

  // Add ~6% padding so subject fills panel nicely without clipping
  const bboxW = unionMaxX - unionMinX + (resolvedMode === 'passthrough' ? 1 : 0);
  const bboxH = unionMaxY - unionMinY + (resolvedMode === 'passthrough' ? 1 : 0);
  const padX = resolvedMode === 'passthrough' ? 0 : Math.round(bboxW * 0.06);
  const padY = resolvedMode === 'passthrough' ? 0 : Math.round(bboxH * 0.06);

  const cropX = Math.max(0, unionMinX - padX);
  const cropY = Math.max(0, unionMinY - padY);
  const cropW = Math.min(origW - cropX, bboxW + padX * 2);
  const cropH = Math.min(origH - cropY, bboxH + padY * 2);

  console.log(`Union bbox: (${unionMinX}, ${unionMinY}) to (${unionMaxX}, ${unionMaxY})`);
  console.log(`Cropping to: x=${cropX}, y=${cropY}, w=${cropW}, h=${cropH}`);

  // Step 3: Crop and resize to 480px height, export WebP (quality 80)
  let totalBytes = 0;
  let frameWidth = 0;
  const frameHeight = 480;

  fs.mkdirSync(compDir, { recursive: true });
  const checkIndices = new Set([0, Math.floor((rawFiles.length - 1) / 2), rawFiles.length - 1]);

  for (let i = 0; i < rawFiles.length; i++) {
    const rawFile = rawFiles[i];
    const frameIdx = i + 1;
    const padStr = String(frameIdx).padStart(2, '0');
    const destWebp = path.join(outDir, `frame-${padStr}.webp`);

    const croppedBuf = await sharp(path.join(tmpDir, rawFile))
      .extract({ left: cropX, top: cropY, width: cropW, height: cropH })
      .resize({ height: frameHeight })
      .webp({ quality: 80, effort: 5 })
      .toBuffer({ resolveWithObject: true });

    fs.writeFileSync(destWebp, croppedBuf.data);
    totalBytes += croppedBuf.data.length;
    frameWidth = croppedBuf.info.width;

    // Export composite check image over magenta for first, middle, last frames
    if (checkIndices.has(i)) {
      const tag = i === 0 ? 'first' : i === rawFiles.length - 1 ? 'last' : 'middle';
      await sharp({
        create: {
          width: croppedBuf.info.width,
          height: croppedBuf.info.height,
          channels: 4,
          background: { r: 255, g: 0, b: 255, alpha: 1 },
        },
      })
        .composite([{ input: croppedBuf.data }])
        .png()
        .toFile(path.join(compDir, `check-${tag}-${padStr}.png`));
    }
  }

  // Cleanup tmp dir
  try {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  } catch (e) {}

  const metaData = {
    id,
    frameCount: rawFiles.length,
    frameWidth,
    frameHeight,
    aspectRatio: +(frameWidth / frameHeight).toFixed(4),
    totalSizeMB: +(totalBytes / (1024 * 1024)).toFixed(2),
    avgFrameKB: +(totalBytes / (rawFiles.length * 1024)).toFixed(1),
    sourceHash,
    requestedMode: mode,
    mode: resolvedMode,
  };

  fs.writeFileSync(metaFile, JSON.stringify(metaData, null, 2), 'utf8');

  console.log(`Strip "${id}" complete:`);
  console.log(`  Frames: ${metaData.frameCount}`);
  console.log(`  Dimensions: ${metaData.frameWidth}x${metaData.frameHeight}`);
  console.log(`  Total size: ${metaData.totalSizeMB} MB (under 1.5MB budget: ${metaData.totalSizeMB <= 1.5 ? 'PASSED' : 'EXCEEDED'})`);

  return metaData;
}

async function buildAllStrips() {
  const configFile = path.resolve('src', 'data', 'strips.json');
  if (!fs.existsSync(configFile)) {
    console.error(`Config file not found: ${configFile}`);
    process.exit(1);
  }

  const configs = JSON.parse(fs.readFileSync(configFile, 'utf8'));
  console.log(`Loaded ${configs.length} strips from ${configFile}`);

  const results = [];
  for (const config of configs) {
    const res = await processStrip(config);
    results.push(res);
  }

  console.log(`\n========================================`);
  console.log(`ALL FILM STRIPS PROCESSED!`);
  console.log(`========================================`);
  results.forEach(r => {
    console.log(`- ${r.id}: ${r.frameCount} frames, ${r.frameWidth}x${r.frameHeight}, ${r.totalSizeMB} MB`);
  });

  return results;
}

if (require.main === module) {
  buildAllStrips().catch(err => {
    console.error('Build strips failed:', err);
    process.exit(1);
  });
}

module.exports = buildAllStrips;
