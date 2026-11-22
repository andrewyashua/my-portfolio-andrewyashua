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
    const hex = '0x' + avg.map(c => c.toString(16).padStart(2, '0')).join('');
    return { avg, hex };
  } finally {
    if (fs.existsSync(tmpFrame)) {
      try { fs.unlinkSync(tmpFrame); } catch (e) {}
    }
  }
}

async function processStrip(config) {
  const { id, source, mode, frames = 12 } = config;
  console.log(`\n========================================`);
  console.log(`Processing film strip "${id}" (${mode}, ${frames} frames)`);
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

  // Idempotency check
  if (fs.existsSync(metaFile)) {
    try {
      const existingMeta = JSON.parse(fs.readFileSync(metaFile, 'utf8'));
      if (existingMeta.sourceHash === sourceHash && existingMeta.frameCount === frames) {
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
  }

  const videoInfo = probeVideo(fullSourcePath);
  const targetFps = frames / (videoInfo.duration || 11.366);
  const tmpDir = path.join(__dirname, '..', `tmp_strip_${id}_${Date.now()}`);
  fs.mkdirSync(tmpDir, { recursive: true });

  const ffmpegArgs = ['-y'];
  if (mode === 'alpha') {
    const ext = path.extname(fullSourcePath).toLowerCase();
    if (ext === '.webm') {
      ffmpegArgs.push('-c:v', 'libvpx-vp9');
    }
    ffmpegArgs.push('-i', fullSourcePath);
    ffmpegArgs.push('-vf', `fps=${targetFps.toFixed(5)}`);
  } else if (mode === 'greenscreen') {
    const greenInfo = await sampleCornerGreen(fullSourcePath);
    console.log(`Sampled green screen color: ${greenInfo.hex}`);
    ffmpegArgs.push('-i', fullSourcePath);
    const filter = `fps=${targetFps.toFixed(5)},chromakey=${greenInfo.hex}:0.12:0.04,despill=green`;
    ffmpegArgs.push('-vf', filter);
  } else {
    ffmpegArgs.push('-i', fullSourcePath);
    ffmpegArgs.push('-vf', `fps=${targetFps.toFixed(5)}`);
  }

  ffmpegArgs.push('-vframes', String(frames));
  ffmpegArgs.push(path.join(tmpDir, 'frame-%02d.png'));

  console.log(`Extracting ${frames} frames...`);
  const ffmpegRes = spawnSync(ffmpegPath, ffmpegArgs, { encoding: 'utf8' });
  if (ffmpegRes.status !== 0) {
    throw new Error(`ffmpeg failed: ${ffmpegRes.stderr}`);
  }

  const rawFiles = fs.readdirSync(tmpDir).filter(f => f.endsWith('.png')).sort().slice(0, frames);
  console.log(`Extracted ${rawFiles.length} frames.`);

  // Step 2: Compute union alpha bounding box across ALL frames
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
  const bboxW = unionMaxX - unionMinX;
  const bboxH = unionMaxY - unionMinY;
  const padX = Math.round(bboxW * 0.06);
  const padY = Math.round(bboxH * 0.06);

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
    totalSizeMB: +(totalBytes / (1024 * 1024)).toFixed(2),
    avgFrameKB: +(totalBytes / (rawFiles.length * 1024)).toFixed(1),
    sourceHash,
    mode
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
