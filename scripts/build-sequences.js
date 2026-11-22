const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const sharp = require('sharp');

// Resolve ffmpeg binary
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

  // Extract duration
  const durationMatch = output.match(/Duration:\s*(\d+):(\d+):(\d+\.?\d*)/);
  let duration = 0;
  if (durationMatch) {
    const hours = parseFloat(durationMatch[1]);
    const minutes = parseFloat(durationMatch[2]);
    const seconds = parseFloat(durationMatch[3]);
    duration = hours * 3600 + minutes * 60 + seconds;
  }

  // Extract resolution
  const resMatch = output.match(/Stream #0:0[^\n]*?Video:[^\n]*?(\d{3,4})x(\d{3,4})/);
  let width = 720;
  let height = 960;
  if (resMatch) {
    width = parseInt(resMatch[1], 10);
    height = parseInt(resMatch[2], 10);
  }

  // Check alpha_mode
  const hasAlphaMode = /alpha_mode\s*:\s*1/.test(output);

  return { duration, width, height, hasAlphaMode };
}

async function sampleCornerGreen(filePath) {
  const tmpFrame = path.join(__dirname, '..', `tmp_sample_${Date.now()}.png`);
  try {
    spawnSync(ffmpegPath, [
      '-y',
      '-i', filePath,
      '-vframes', '1',
      tmpFrame
    ]);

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

async function processSequence(config) {
  const { id, source, mode, frames = 75 } = config;
  console.log(`\n========================================`);
  console.log(`Processing sequence "${id}" (${mode})`);
  console.log(`========================================`);

  // Locate source file
  let fullSourcePath = path.resolve(source);
  if (!fs.existsSync(fullSourcePath)) {
    fullSourcePath = path.resolve('image', 'video', path.basename(source));
  }
  if (!fs.existsSync(fullSourcePath)) {
    fullSourcePath = path.resolve('image', path.basename(source));
  }
  if (!fs.existsSync(fullSourcePath)) {
    throw new Error(`Source video not found: ${source} (tried ${fullSourcePath})`);
  }

  console.log(`Source video: ${fullSourcePath}`);
  const sourceHash = getFileHash(fullSourcePath);
  const outDir = path.resolve('public', 'sequences', id);
  const metaFile = path.join(outDir, 'meta.json');

  // Check idempotency
  if (fs.existsSync(metaFile)) {
    try {
      const existingMeta = JSON.parse(fs.readFileSync(metaFile, 'utf8'));
      if (existingMeta.sourceHash === sourceHash && existingMeta.frameCount === frames) {
        // Verify files exist
        const firstFrame = path.join(outDir, 'frame-001.webp');
        const lastFrame = path.join(outDir, `frame-${String(frames).padStart(3, '0')}.webp`);
        if (fs.existsSync(firstFrame) && fs.existsSync(lastFrame)) {
          console.log(`Sequence "${id}" is up to date (source unchanged, ${frames} frames present). Skipping.`);
          return existingMeta;
        }
      }
    } catch (e) {
      // Rebuild if meta is corrupted
    }
  }

  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  // Probe video
  const videoInfo = probeVideo(fullSourcePath);
  console.log(`Video probe: Duration: ${videoInfo.duration.toFixed(2)}s, Dimensions: ${videoInfo.width}x${videoInfo.height}`);

  const targetFps = frames / (videoInfo.duration || 11.366);
  const tmpDir = path.join(__dirname, '..', `tmp_seq_${id}_${Date.now()}`);
  fs.mkdirSync(tmpDir, { recursive: true });

  let sampleGreenInfo = null;
  const ffmpegArgs = ['-y'];

  if (mode === 'alpha') {
    // libvpx-vp9 must be placed BEFORE -i for WebM VP9 with alpha
    const ext = path.extname(fullSourcePath).toLowerCase();
    if (ext === '.webm') {
      ffmpegArgs.push('-c:v', 'libvpx-vp9');
    }
    ffmpegArgs.push('-i', fullSourcePath);

    // Scale long side to 720 (if h >= w, scale=-1:720)
    const scaleFilter = 'scale=-1:720';
    const filter = `fps=${targetFps.toFixed(5)},${scaleFilter}`;
    ffmpegArgs.push('-vf', filter);
  } else if (mode === 'greenscreen') {
    sampleGreenInfo = await sampleCornerGreen(fullSourcePath);
    console.log(`Sampled green screen color: ${sampleGreenInfo.hex} (RGB: ${sampleGreenInfo.avg.join(', ')})`);

    ffmpegArgs.push('-i', fullSourcePath);

    // chromakey + despill + scale to max 720 on long side
    // similarity: 0.12, blend: 0.04 creates smooth matte without eating skin tones
    const chromakeyFilter = `chromakey=${sampleGreenInfo.hex}:0.12:0.04,despill=green`;
    const scaleFilter = 'scale=-1:720';
    const filter = `fps=${targetFps.toFixed(5)},${chromakeyFilter},${scaleFilter}`;
    ffmpegArgs.push('-vf', filter);
  } else {
    ffmpegArgs.push('-i', fullSourcePath);
    ffmpegArgs.push('-vf', `fps=${targetFps.toFixed(5)},scale=-1:720`);
  }

  ffmpegArgs.push('-vframes', String(frames));
  ffmpegArgs.push(path.join(tmpDir, 'frame-%03d.png'));

  console.log(`Running ffmpeg extraction...`);
  const ffmpegRes = spawnSync(ffmpegPath, ffmpegArgs, { encoding: 'utf8' });
  if (ffmpegRes.status !== 0) {
    console.error('ffmpeg failed with output:\n', ffmpegRes.stderr);
    throw new Error(`ffmpeg execution failed with status ${ffmpegRes.status}`);
  }

  const rawFrames = fs.readdirSync(tmpDir).filter(f => f.endsWith('.png')).sort();
  console.log(`Extracted ${rawFrames.length} raw frames.`);

  let totalDesktopBytes = 0;
  let totalMobileBytes = 0;
  let hasCheckedAlpha = false;
  let alphaTransparentRatio = 0;
  let frameDims = { width: 0, height: 0, mobileWidth: 0, mobileHeight: 0 };

  for (let i = 0; i < rawFrames.length; i++) {
    const rawName = rawFrames[i];
    const rawPath = path.join(tmpDir, rawName);
    const frameIndex = i + 1;
    const padIndex = String(frameIndex).padStart(3, '0');

    const destDesktopWebp = path.join(outDir, `frame-${padIndex}.webp`);
    const destMobileWebp = path.join(outDir, `frame-${padIndex}-480w.webp`);

    const imageInstance = sharp(rawPath);
    const meta = await imageInstance.metadata();

    if (!hasCheckedAlpha) {
      const { data } = await imageInstance.raw().toBuffer({ resolveWithObject: true });
      let trans = 0;
      for (let p = 3; p < data.length; p += 4) {
        if (data[p] < 20) trans++;
      }
      alphaTransparentRatio = trans / (meta.width * meta.height);
      console.log(`Frame 1 alpha verification: ${(alphaTransparentRatio * 100).toFixed(1)}% transparent pixels.`);
      if (alphaTransparentRatio < 0.01) {
        console.warn(`WARNING: Sequence ${id} frame 1 has no transparent pixels!`);
      } else {
        console.log(`Alpha verified successfully.`);
      }

      // Compute dimensions
      frameDims.width = meta.width;
      frameDims.height = meta.height;
      const mobileScale = 480 / Math.max(meta.width, meta.height);
      frameDims.mobileWidth = Math.round(meta.width * mobileScale);
      frameDims.mobileHeight = Math.round(meta.height * mobileScale);
      hasCheckedAlpha = true;
    }

    // Export desktop WebP (quality 75)
    const desktopBuf = await sharp(rawPath)
      .webp({ quality: 75, effort: 4 })
      .toBuffer();
    fs.writeFileSync(destDesktopWebp, desktopBuf);
    totalDesktopBytes += desktopBuf.length;

    // Export mobile WebP (480px long side, quality 72)
    const mobileBuf = await sharp(rawPath)
      .resize(frameDims.mobileWidth, frameDims.mobileHeight)
      .webp({ quality: 72, effort: 4 })
      .toBuffer();
    fs.writeFileSync(destMobileWebp, mobileBuf);
    totalMobileBytes += mobileBuf.length;

    // Save poster from middle frame (or frame 1)
    if (frameIndex === Math.floor(rawFrames.length / 2) || frameIndex === 1) {
      fs.writeFileSync(path.join(outDir, 'poster.webp'), desktopBuf);
      fs.writeFileSync(path.join(outDir, 'poster-480w.webp'), mobileBuf);
    }
  }

  // If greenscreen, create test composite over magenta for verification
  if (mode === 'greenscreen') {
    const midFrameRaw = path.join(tmpDir, rawFrames[Math.floor(rawFrames.length / 2)] || rawFrames[0]);
    await sharp({
      create: {
        width: frameDims.width,
        height: frameDims.height,
        channels: 3,
        background: { r: 255, g: 0, b: 255 }
      }
    })
      .composite([{ input: midFrameRaw, blend: 'over' }])
      .webp({ quality: 85 })
      .toFile(path.join(outDir, 'test-composite-magenta.webp'));
    console.log(`Exported test composite over magenta for verification.`);
  }

  // Cleanup tmp dir
  try {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  } catch (e) {}

  const metaData = {
    id,
    frameCount: rawFrames.length,
    width: frameDims.width,
    height: frameDims.height,
    mobileWidth: frameDims.mobileWidth,
    mobileHeight: frameDims.mobileHeight,
    duration: videoInfo.duration,
    fps: targetFps,
    mode,
    sourceHash,
    desktopSizeMB: +(totalDesktopBytes / (1024 * 1024)).toFixed(2),
    mobileSizeMB: +(totalMobileBytes / (1024 * 1024)).toFixed(2),
    avgFrameDesktopKB: +(totalDesktopBytes / (rawFrames.length * 1024)).toFixed(1),
    avgFrameMobileKB: +(totalMobileBytes / (rawFrames.length * 1024)).toFixed(1),
    alphaTransparentPercent: +(alphaTransparentRatio * 100).toFixed(1),
    greenScreenColor: sampleGreenInfo ? sampleGreenInfo.hex : null
  };

  fs.writeFileSync(metaFile, JSON.stringify(metaData, null, 2), 'utf8');

  console.log(`\nSequence "${id}" complete:`);
  console.log(`  Frames: ${metaData.frameCount}`);
  console.log(`  Desktop dimensions: ${metaData.width}x${metaData.height} (Total: ${metaData.desktopSizeMB} MB, Avg: ${metaData.avgFrameDesktopKB} KB)`);
  console.log(`  Mobile dimensions: ${metaData.mobileWidth}x${metaData.mobileHeight} (Total: ${metaData.mobileSizeMB} MB, Avg: ${metaData.avgFrameMobileKB} KB)`);
  console.log(`  Budget check: ${metaData.desktopSizeMB} MB <= 6.0 MB budget: ${metaData.desktopSizeMB <= 6 ? 'PASSED' : 'EXCEEDED'}`);

  return metaData;
}

async function buildAllSequences() {
  const configFile = path.resolve('src', 'data', 'scrollVideos.json');
  if (!fs.existsSync(configFile)) {
    console.error(`Config file not found: ${configFile}`);
    process.exit(1);
  }

  const configs = JSON.parse(fs.readFileSync(configFile, 'utf8'));
  console.log(`Loaded ${configs.length} sequences from ${configFile}`);

  const results = [];
  for (const config of configs) {
    const res = await processSequence(config);
    results.push(res);
  }

  console.log(`\n========================================`);
  console.log(`ALL SEQUENCES PROCESSED SUCCESSFULLY!`);
  console.log(`========================================`);
  results.forEach(r => {
    console.log(`- ${r.id}: ${r.frameCount} frames, Desktop: ${r.desktopSizeMB}MB, Mobile: ${r.mobileSizeMB}MB, Alpha: ${r.alphaTransparentPercent}%`);
  });

  return results;
}

if (require.main === module) {
  buildAllSequences().catch(err => {
    console.error('Build sequences failed:', err);
    process.exit(1);
  });
}

module.exports = buildAllSequences;
