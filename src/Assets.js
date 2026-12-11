import { CONFIG } from './Config.js';

export const ASSET_LIST = {
    IMAGES: {
        // 1. GAMBAR 7 AVATAR SPESIFIK (Sprite sheet 30 frame)
        AV_PEJUANG:      { useImage: true,  src: './assets/img/av_pejuang.png',      imgObj: null, frames: 30, removeWhiteBg: true, maxH: 170 },
        AV_MHS_RANTAU:   { useImage: true,  src: './assets/img/av_mhs_rantau.png',   imgObj: null, frames: 30, removeWhiteBg: true, maxH: 170 },
        AV_PENGANGGURAN: { useImage: true,  src: './assets/img/av_pengangguran.png', imgObj: null, frames: 30, removeWhiteBg: true, maxH: 170 },
        AV_MHS_ABADI:    { useImage: true,  src: './assets/img/av_mhs_abadi.png',    imgObj: null, frames: 30, removeWhiteBg: true, maxH: 170 },
        AV_DAMKAR:       { useImage: true,  src: './assets/img/av_damkar.png',       imgObj: null, frames: 30, removeWhiteBg: true, maxH: 170 },
        AV_POLISI:       { useImage: true,  src: './assets/img/av_polisi.png',       imgObj: null, frames: 30, removeWhiteBg: true, maxH: 170 },
        AV_KETUM:        { useImage: true,  src: './assets/img/av_ketum.png',        imgObj: null, frames: 30, removeWhiteBg: true, maxH: 170 },

        // Pose Karakter Umum (Cadangan)
        PLAYER_RUN:      { useImage: false, src: './assets/img/player_run.png',      imgObj: null },
        PLAYER_CROUCH:   { useImage: false, src: './assets/img/player_crouch.png',   imgObj: null },
        PLAYER_PARRY:    { useImage: false, src: './assets/img/player_parry.png',    imgObj: null },

        // 2. GAMBAR OBSTACLE & PENGEJAR (Auto-cari .png / .jpg / .jpeg)
        OBS_GROUND:      { useImage: true,  src: './assets/img/obs_ground.png',      imgObj: null, removeBgMode: 'black-and-white', maxDim: 280 },
        OBS_LOW_PORTAL:  { useImage: true,  src: './assets/img/obs_kabel.jpeg',      imgObj: null, frames: 4, sliceGrid2x2: true, removeBgMode: 'white-soft', maxH: 460 },
        OBS_VERBAL:      { useImage: true,  src: './assets/img/obs_verbal.jpeg',     imgObj: null, removeWhiteBg: true, maxDim: 300 },
        OBS_TAX:         { useImage: true,  src: './assets/img/obs_tax.jpeg',        imgObj: null, removeWhiteBg: true, maxDim: 220 },
        OBS_PARKIR:      { useImage: true,  src: './assets/img/obs_parkir.jpeg',     imgObj: null, removeWhiteBg: true, maxDim: 220 },
        OBS_POLICE:      { useImage: false, src: './assets/img/obs_police.jpeg',     imgObj: null, removeWhiteBg: true, maxDim: 220 },

        // 2B. SPRITE SHEET LARI PAJAK & PARKIR (Auto-cari .png/.jpg/.jpeg & auto-deteksi frame!)
        OBS_TAX_RUN:     { useImage: true,  src: './assets/img/obs_tax_run.jpg',     imgObj: null, frames: 30, autoExtractBlackPadded: true, removeWhiteBg: true, maxH: 170 },
        OBS_PARKIR_RUN:  { useImage: true,  src: './assets/img/obs_parkir_run.jpg',  imgObj: null, frames: 30, autoExtractBlackPadded: true, removeWhiteBg: true, maxH: 170 },

        OBS_TRUCK:       { useImage: true,  src: './assets/img/obs_truck.png',       imgObj: null, maxDim: 300 },
        OBS_WATER:       { useImage: true,  src: './assets/img/obs_water.jpeg',      imgObj: null, removeWhiteBg: true, maxDim: 260 },
        OBS_TEARGAS:     { useImage: true,  src: './assets/img/obs_teargas.jpeg',    imgObj: null, removeWhiteBg: true, maxDim: 200 },
        OBS_MUSIBAH:     { useImage: true,  src: './assets/img/obs_musibah.jpeg',    imgObj: null, removeBgMode: 'white-soft', maxDim: 200 },
        OBS_DAMKAR_EVAC: { useImage: true,  src: './assets/img/obs_evakuasi.jpeg',   imgObj: null, removeWhiteBg: true, maxDim: 280 },

        // 3. GAMBAR KOIN & POWER-UPS
        COIN_RUPIAH:     { useImage: true,  src: './assets/img/coin_rupiah.png',     imgObj: null, maxDim: 120 },
        PU_NASI:         { useImage: true,  src: './assets/img/pu_nasi.jpeg',        imgObj: null, removeBgMode: 'white-soft', maxDim: 140 },
        PU_KOPI:         { useImage: true,  src: './assets/img/pu_kopi.jpeg',        imgObj: null, removeBgMode: 'white-soft', maxDim: 140 },
        PU_HEALING:      { useImage: true,  src: './assets/img/pu_healing.jpeg',     imgObj: null, removeWhiteBg: true, maxDim: 140 },
        PU_CUTI:         { useImage: true,  src: './assets/img/pu_cuti.jpeg',        imgObj: null, removeBgMode: 'white-soft', maxDim: 140 },
        PU_BANSOS:       { useImage: true,  src: './assets/img/pu_bansos.jpeg',      imgObj: null, removeWhiteBg: true, maxDim: 140 },
        PU_TAKDIR:       { useImage: true,  src: './assets/img/pu_takdir.jpeg',      imgObj: null, removeBgMode: 'white-soft', maxDim: 150 },

        PU_GORENGAN:     { useImage: false, src: './assets/img/pu_gorengan.jpeg',    imgObj: null, removeWhiteBg: true, maxDim: 140 },
        PU_FOMO:         { useImage: false, src: './assets/img/pu_fomo.jpeg',        imgObj: null, removeWhiteBg: true, maxDim: 140 },
        PU_KUOTA:        { useImage: false, src: './assets/img/pu_kuota.jpeg',       imgObj: null, removeWhiteBg: true, maxDim: 140 },
        PU_AMPLOP:       { useImage: false, src: './assets/img/pu_amplop.jpeg',      imgObj: null, removeWhiteBg: true, maxDim: 140 },
        PU_LEMBUR:       { useImage: false, src: './assets/img/pu_lembur.jpeg',      imgObj: null, removeWhiteBg: true, maxDim: 140 },

        // 4. GAMBAR BACKGROUND 4 ZONA TEMPAT
        BG_ZONA_1:       { useImage: true,  src: './assets/img/bg_zona1.jpeg',       imgObj: null },
        BG_ZONA_2:       { useImage: true,  src: './assets/img/bg_zona2.jpeg',       imgObj: null },
        BG_ZONA_3:       { useImage: true,  src: './assets/img/bg_zona3.jpeg',       imgObj: null },
        BG_ZONA_4:       { useImage: true,  src: './assets/img/bg_zona4.jpeg',       imgObj: null }
    },
    AUDIO: {
        BGM_MAIN:       { useAudio: false, src: './assets/audio/bgm_main.mp3',          audioObj: null, loop: true },
        SFX_JUMP:       { useAudio: false, src: './assets/audio/sfx_jump.wav',          audioObj: null },
        SFX_PARRY_OK:   { useAudio: false, src: './assets/audio/sfx_parry_success.wav', audioObj: null },
        SFX_PARRY_MISS: { useAudio: false, src: './assets/audio/sfx_parry_miss.wav',    audioObj: null },
        SFX_TAX_SIREN:  { useAudio: false, src: './assets/audio/sfx_tax_siren.wav',     audioObj: null },
        SFX_COIN:       { useAudio: false, src: './assets/audio/sfx_coin.wav',          audioObj: null },
        SFX_POWERUP:    { useAudio: false, src: './assets/audio/sfx_powerup.wav',       audioObj: null },
        SFX_BANSOS:     { useAudio: false, src: './assets/audio/sfx_bansos.wav',        audioObj: null },
        SFX_TAKDIR:     { useAudio: false, src: './assets/audio/sfx_takdir.wav',        audioObj: null },
        SFX_MUSIBAH:    { useAudio: false, src: './assets/audio/sfx_musibah.wav',       audioObj: null },
        SFX_PAYDAY:     { useAudio: false, src: './assets/audio/sfx_payday.wav',        audioObj: null },
        SFX_HIT:        { useAudio: false, src: './assets/audio/sfx_hit.wav',           audioObj: null },
        SFX_LEVELUP:    { useAudio: false, src: './assets/audio/sfx_desil_up.wav',      audioObj: null },
        SFX_GAMEOVER:   { useAudio: false, src: './assets/audio/sfx_gameover.wav',      audioObj: null }
    }
};

const EXT_CANDIDATES = ['.png', '.jpg', '.jpeg'];
function getFallbackSrcs(src) {
    const match = src.match(/^(.*)\.(png|jpg|jpeg)$/i);
    if (!match) return [src];
    const base = match[1];
    const currentExt = '.' + match[2].toLowerCase();
    return [src, ...EXT_CANDIDATES.filter(ext => ext !== currentExt).map(ext => base + ext)];
}

function downscaleImage(img, maxDim = 256, maxH = null, totalFrames = 1) {
    const nw = img.naturalWidth || img.width;
    const nh = img.naturalHeight || img.height;
    if (!nw || !nh) return img;

    let targetW = nw;
    let targetH = nh;

    if (totalFrames > 1 && maxH) {
        const scale = Math.min(1, maxH / nh);
        const frameW = Math.max(1, Math.round((nw / totalFrames) * scale));
        targetW = frameW * totalFrames;
        targetH = Math.max(1, Math.round(nh * scale));
    } else if (maxH) {
        const scale = Math.min(1, maxH / nh);
        targetW = Math.max(1, Math.round(nw * scale));
        targetH = Math.max(1, Math.round(nh * scale));
    } else {
        const scale = Math.min(1, maxDim / Math.max(nw, nh));
        targetW = Math.max(1, Math.round(nw * scale));
        targetH = Math.max(1, Math.round(nh * scale));
    }

    if (targetW === nw && targetH === nh) return img;

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, targetW, targetH);
    return canvas;
}

// Auto-deteksi frame untuk strip bersekat hitam/transparan ATAU strip putih penuh (seperti av_polisi.png)
function extractBlackPaddedStrip(img, maxH = 170, defaultFrames = 30) {
    try {
        const nw = img.naturalWidth || img.width;
        const nh = img.naturalHeight || img.height;
        if (!nw || !nh) return { canvas: img, frames: 1 };

        const probeW = Math.min(nw, 4000);
        const probeH = 20;
        const probe = document.createElement('canvas');
        probe.width = probeW;
        probe.height = probeH;
        const pCtx = probe.getContext('2d', { willReadFrequently: true });
        pCtx.drawImage(img, 0, 0, probeW, probeH);
        const data = pCtx.getImageData(0, 0, probeW, probeH).data;

        const segments = [];
        let inFrame = false;
        let segStart = 0;

        for (let x = 0; x < probeW; x++) {
            let brightCount = 0;
            for (let y = 2; y < probeH - 2; y++) {
                const p = (y * probeW + x) * 4;
                const a = data[p + 3];
                const lum = (data[p] + data[p + 1] + data[p + 2]) / 3;
                if (a > 120 && lum > 150) brightCount++;
            }
            const isContentCol = brightCount >= 3;

            if (isContentCol && !inFrame) {
                inFrame = true;
                segStart = x;
            } else if (!isContentCol && inFrame) {
                inFrame = false;
                if (x - segStart >= 3) {
                    segments.push({ start: segStart, end: x });
                }
            }
        }
        if (inFrame && probeW - segStart >= 3) {
            segments.push({ start: segStart, end: probeW });
        }

        // Jika tidak ada sekat hitam/transparan (strip putih mulus seperti avatar), langsung pakai defaultFrames
        if (segments.length <= 1) {
            return {
                canvas: downscaleImage(img, 240, maxH, defaultFrames),
                frames: defaultFrames
            };
        }

        const origSegments = segments.map(seg => {
            const rawX = (seg.start / probeW) * nw;
            const rawW = ((seg.end - seg.start) / probeW) * nw;
            const inset = Math.min(Math.floor(rawW * 0.04), 5);
            return {
                sx: Math.max(0, Math.floor(rawX + inset)),
                sw: Math.max(2, Math.floor(rawW - inset * 2))
            };
        });

        const maxOrigW = Math.max(...origSegments.map(s => s.sw));
        const scale = Math.min(1, maxH / nh);
        const cellH = Math.max(1, Math.round(nh * scale));
        const cellW = Math.max(1, Math.round(maxOrigW * scale)) + 4;

        const strip = document.createElement('canvas');
        strip.width = cellW * origSegments.length;
        strip.height = cellH;
        const sCtx = strip.getContext('2d');
        sCtx.fillStyle = '#ffffff';
        sCtx.fillRect(0, 0, strip.width, strip.height);
        sCtx.imageSmoothingEnabled = true;
        sCtx.imageSmoothingQuality = 'high';

        origSegments.forEach((seg, i) => {
            const drawW = Math.max(1, Math.round(seg.sw * scale));
            const dx = i * cellW + Math.floor((cellW - drawW) / 2);
            sCtx.drawImage(img, seg.sx, 0, seg.sw, nh, dx, 0, drawW, cellH);
        });

        return { canvas: strip, frames: origSegments.length };
    } catch (e) {
        return { canvas: downscaleImage(img, 240, maxH, defaultFrames), frames: defaultFrames };
    }
}

function sliceGrid2x2ToHorizontal(img, maxFrameH = 460) {
    try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        if (!w || !h) return img;

        const panels = [
            { x: 0.038, y: 0.046, w: 0.442, h: 0.436 },
            { x: 0.520, y: 0.046, w: 0.442, h: 0.436 },
            { x: 0.038, y: 0.524, w: 0.442, h: 0.436 },
            { x: 0.520, y: 0.524, w: 0.442, h: 0.436 }
        ];

        const rawW = Math.floor(w * panels[0].w);
        const rawH = Math.floor(h * panels[0].h);
        const scale = Math.min(1, maxFrameH / rawH);
        const frameW = Math.max(1, Math.round(rawW * scale));
        const frameH = Math.max(1, Math.round(rawH * scale));

        const strip = document.createElement('canvas');
        strip.width = frameW * 4;
        strip.height = frameH;
        const ctx = strip.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        panels.forEach((p, idx) => {
            ctx.drawImage(
                img,
                Math.floor(w * p.x),
                Math.floor(h * p.y),
                rawW,
                rawH,
                idx * frameW,
                0,
                frameW,
                frameH
            );
        });

        return strip;
    } catch (e) {
        return img;
    }
}

function removeOuterBg(img, totalFrames = 1, mode = 'white') {
    try {
        const w = img.width || img.naturalWidth;
        const h = img.height || img.naturalHeight;
        if (!w || !h) return img;

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0);

        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;

        const visited = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0, tail = 0;

        const isBgPixel = (idx) => {
            const p = idx * 4;
            const r = data[p], g = data[p + 1], b = data[p + 2], a = data[p + 3];
            if (a < 25) return true;
            const max = Math.max(r, g, b);
            const min = Math.min(r, g, b);

            if (mode === 'white-soft') {
                return min > 168;
            }
            if (mode === 'black-and-white') {
                const isPureBlack = r < 14 && g < 14 && b < 14;
                const isWhite = r > 218 && g > 218 && b > 218 && (max - min) < 26;
                return isPureBlack || isWhite;
            }
            return r > 205 && g > 205 && b > 205 && (max - min) < 35;
        };

        const enqueue = (x, y) => {
            if (x < 0 || x >= w || y < 0 || y >= h) return;
            const idx = y * w + x;
            if (visited[idx]) return;
            if (isBgPixel(idx)) {
                visited[idx] = 1;
                queue[tail++] = idx;
            }
        };

        for (let x = 0; x < w; x++) {
            enqueue(x, 0);
            enqueue(x, h - 1);
        }
        const frameW = w / totalFrames;
        for (let f = 0; f < totalFrames; f++) {
            const leftX = Math.floor(f * frameW);
            const rightX = Math.min(w - 1, Math.floor((f + 1) * frameW) - 1);
            for (let y = 0; y < h; y++) {
                enqueue(leftX, y);
                enqueue(rightX, y);
            }
        }

        while (head < tail) {
            const idx = queue[head++];
            const p = idx * 4;

            if (mode === 'white-soft') {
                const r = data[p], g = data[p + 1], b = data[p + 2];
                const min = Math.min(r, g, b);
                if (min >= 242) {
                    data[p + 3] = 0;
                } else {
                    const t = Math.max(0, Math.min(1, (242 - min) / (242 - 168)));
                    const safeT = Math.max(0.08, t);
                    data[p]     = Math.max(0, Math.min(255, Math.round((r - 255 * (1 - t)) / safeT)));
                    data[p + 1] = Math.max(0, Math.min(255, Math.round((g - 255 * (1 - t)) / safeT)));
                    data[p + 2] = Math.max(0, Math.min(255, Math.round((b - 255 * (1 - t)) / safeT)));
                    data[p + 3] = Math.round(t * 255);
                }
            } else {
                data[p + 3] = 0;
            }

            const x = idx % w;
            const y = (idx - x) / w;
            enqueue(x + 1, y);
            enqueue(x - 1, y);
            enqueue(x, y + 1);
            enqueue(x, y - 1);
        }

        if (mode === 'white' || mode === 'black-and-white') {
            for (let y = 1; y < h - 1; y++) {
                for (let x = 1; x < w - 1; x++) {
                    const idx = y * w + x;
                    const p = idx * 4;
                    if (data[p + 3] === 0) continue;

                    const hasTransparentNeighbor =
                        data[(idx - 1) * 4 + 3] === 0 ||
                        data[(idx + 1) * 4 + 3] === 0 ||
                        data[(idx - w) * 4 + 3] === 0 ||
                        data[(idx + w) * 4 + 3] === 0;

                    if (hasTransparentNeighbor) {
                        const r = data[p], g = data[p + 1], b = data[p + 2];
                        const brightness = (r + g + b) / 3;
                        const sat = Math.max(r, g, b) - Math.min(r, g, b);
                        if (brightness > 150 && sat < 40) {
                            data[p + 3] = 0;
                        }
                    }
                }
            }
        }

        ctx.putImageData(imgData, 0, 0);
        return canvas;
    } catch (e) {
        return img;
    }
}

function trimTransparentMargins(img) {
    try {
        const w = img.width || img.naturalWidth;
        const h = img.height || img.naturalHeight;
        if (!w || !h) return img;

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0);

        const data = ctx.getImageData(0, 0, w, h).data;
        let minX = w, minY = h, maxX = -1, maxY = -1;

        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                if (data[(y * w + x) * 4 + 3] > 18) {
                    if (x < minX) minX = x;
                    if (x > maxX) maxX = x;
                    if (y < minY) minY = y;
                    if (y > maxY) maxY = y;
                }
            }
        }

        if (maxX < minX || maxY < minY) return img;

        const trimW = maxX - minX + 1;
        const trimH = maxY - minY + 1;
        const trimmed = document.createElement('canvas');
        trimmed.width = trimW;
        trimmed.height = trimH;
        trimmed.getContext('2d').drawImage(canvas, minX, minY, trimW, trimH, 0, 0, trimW, trimH);
        return trimmed;
    } catch (e) {
        return img;
    }
}

function trimSpriteSheetVertical(img) {
    try {
        const w = img.width || img.naturalWidth;
        const h = img.height || img.naturalHeight;
        if (!w || !h) return img;

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0);

        const data = ctx.getImageData(0, 0, w, h).data;
        let minY = h, maxY = -1;

        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                if (data[(y * w + x) * 4 + 3] > 18) {
                    if (y < minY) minY = y;
                    if (y > maxY) maxY = y;
                }
            }
        }

        if (maxY < minY) return img;

        const trimH = maxY - minY + 1;
        const trimmed = document.createElement('canvas');
        trimmed.width = w;
        trimmed.height = trimH;
        trimmed.getContext('2d').drawImage(canvas, 0, minY, w, trimH, 0, 0, w, trimH);
        return trimmed;
    } catch (e) {
        return img;
    }
}

export function drawSprite(
    ctx,
    assetKey,
    x,
    y,
    targetW,
    targetH,
    alignBottom = true,
    scaleBoost = 1.15,
    frameIndex = 0,
    fitByHeight = false,
    flipX = false
) {
    const item = ASSET_LIST.IMAGES[assetKey];
    if (!item || !item.useImage || !item.imgObj || !item.isLoaded) {
        return false;
    }

    const src = item.renderSource || item.imgObj;
    const nw = src.width || src.naturalWidth;
    const nh = src.height || src.naturalHeight;
    if (!nw || !nh) return false;

    const totalFrames = item.frames || 1;
    const safeFrame = Math.abs(Math.floor(frameIndex)) % totalFrames;
    const frameW = nw / totalFrames;
    const frameH = nh;
    const sx = safeFrame * frameW;

    const boxW = targetW * scaleBoost;
    const boxH = targetH * scaleBoost;
    const scale = fitByHeight ? (boxH / frameH) : Math.min(boxW / frameW, boxH / frameH);

    const drawW = frameW * scale;
    const drawH = frameH * scale;

    const drawX = x + (targetW - drawW) / 2;
    const drawY = alignBottom ? (y + targetH - drawH) : (y + (targetH - drawH) / 2);

    ctx.save();
    ctx.imageSmoothingEnabled = true;

    if (flipX) {
        ctx.translate(drawX + drawW / 2, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(src, sx, 0, frameW, frameH, -drawW / 2, drawY, drawW, drawH);
    } else {
        ctx.drawImage(src, sx, 0, frameW, frameH, drawX, drawY, drawW, drawH);
    }

    ctx.restore();
    return true;
}

// ===== SISTEM AUDIO PROCEDURAL (SFX + BGM CHIPTUNE OTOMATIS) =====
let audioCtx = null;
let bgmTimer = null;
let bgmStep = 0;

function getAudioContext() {
    if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) audioCtx = new AudioContextClass();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
    }
    return audioCtx;
}

function playNoiseBurst(ctx, duration = 0.12, gainVal = 0.14, delay = 0) {
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const gain = ctx.createGain();
    const now = ctx.currentTime + delay;
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
}

export function startBGM() {
    stopBGM();
    const item = ASSET_LIST.AUDIO.BGM_MAIN;
    if (item && item.useAudio && item.audioObj) {
        if (CONFIG.SETTINGS.audioEnabled) {
            item.audioObj.currentTime = 0;
            item.audioObj.play().catch(() => {});
        }
        return;
    }

    const melody = [
        440, 0, 523.25, 587.33, 659.25, 0, 587.33, 523.25,
        493.88, 0, 440, 392, 440, 523.25, 493.88, 0,
        440, 0, 523.25, 659.25, 783.99, 0, 659.25, 587.33,
        523.25, 587.33, 659.25, 493.88, 440, 0, 0, 0
    ];
    const bass = [
        110, 110, 164.81, 110, 130.81, 130.81, 196, 130.81,
        123.47, 123.47, 164.81, 123.47, 110, 130.81, 123.47, 98,
        110, 110, 164.81, 110, 146.83, 146.83, 220, 146.83,
        130.81, 146.83, 164.81, 123.47, 110, 110, 164.81, 110
    ];

    bgmStep = 0;
    bgmTimer = setInterval(() => {
        if (!CONFIG.SETTINGS.audioEnabled) return;
        const ctx = getAudioContext();
        if (!ctx || ctx.state !== 'running') return;

        const now = ctx.currentTime;
        const idx = bgmStep % melody.length;

        const mFreq = melody[idx];
        if (mFreq > 0) {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'square';
            osc.frequency.setValueAtTime(mFreq, now);
            g.gain.setValueAtTime(0.022, now);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.14);
        }

        const bFreq = bass[idx];
        if (bFreq > 0) {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(bFreq, now);
            g.gain.setValueAtTime(0.045, now);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.15);
        }

        if (bgmStep % 2 === 1) {
            playNoiseBurst(ctx, 0.025, 0.015, 0);
        }

        bgmStep++;
    }, 155);
}

export function stopBGM() {
    if (bgmTimer) {
        clearInterval(bgmTimer);
        bgmTimer = null;
    }
    const item = ASSET_LIST.AUDIO.BGM_MAIN;
    if (item && item.audioObj) {
        item.audioObj.pause();
    }
}

function playSynthSFX(audioKey) {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const tone = (freqStart, freqEnd, duration, type = 'sine', gainVal = 0.14, delay = 0) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freqStart, now + delay);
        if (freqEnd !== freqStart) {
            osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + delay + duration);
        }
        gain.gain.setValueAtTime(gainVal, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + duration);
    };

    switch (audioKey) {
        case 'SFX_JUMP':
            tone(240, 620, 0.12, 'triangle', 0.14);
            tone(180, 420, 0.09, 'sine', 0.08, 0.02);
            break;
        case 'SFX_COIN':
            tone(987.77, 987.77, 0.06, 'square', 0.07);
            tone(1318.5, 1318.5, 0.16, 'square', 0.07, 0.055);
            break;
        case 'SFX_PARRY_OK':
            playNoiseBurst(ctx, 0.06, 0.16, 0);
            tone(1174.6, 2349.3, 0.14, 'triangle', 0.18, 0);
            tone(1760, 2637, 0.22, 'sine', 0.14, 0.02);
            break;
        case 'SFX_PARRY_MISS':
            tone(190, 85, 0.18, 'sawtooth', 0.1);
            break;
        case 'SFX_HIT':
            playNoiseBurst(ctx, 0.14, 0.22, 0);
            tone(140, 38, 0.22, 'sawtooth', 0.2);
            tone(95, 30, 0.2, 'square', 0.12, 0.02);
            break;
        case 'SFX_POWERUP':
            tone(523.25, 659.25, 0.08, 'triangle', 0.13, 0);
            tone(659.25, 1046.5, 0.16, 'triangle', 0.14, 0.08);
            break;
        case 'SFX_PAYDAY':
        case 'SFX_BANSOS':
            tone(523.25, 523.25, 0.07, 'square', 0.08, 0);
            tone(659.25, 659.25, 0.07, 'square', 0.08, 0.07);
            tone(783.99, 1046.5, 0.22, 'triangle', 0.15, 0.14);
            break;
        case 'SFX_LEVELUP':
        case 'SFX_TAKDIR':
            tone(523.25, 523.25, 0.09, 'triangle', 0.14, 0);
            tone(659.25, 659.25, 0.09, 'triangle', 0.14, 0.09);
            tone(783.99, 783.99, 0.09, 'triangle', 0.14, 0.18);
            tone(1046.5, 1046.5, 0.32, 'sine', 0.17, 0.27);
            break;
        case 'SFX_MUSIBAH':
            playNoiseBurst(ctx, 0.18, 0.16, 0);
            tone(280, 120, 0.35, 'sawtooth', 0.16, 0);
            tone(210, 82, 0.45, 'sawtooth', 0.16, 0.18);
            break;
        case 'SFX_TAX_SIREN':
            tone(680, 960, 0.16, 'square', 0.08, 0);
            tone(960, 680, 0.16, 'square', 0.08, 0.16);
            tone(680, 960, 0.16, 'square', 0.08, 0.32);
            break;
        case 'SFX_GAMEOVER':
            playNoiseBurst(ctx, 0.22, 0.24, 0);
            tone(110, 40, 0.35, 'sawtooth', 0.22, 0);
            tone(392.0, 380.0, 0.24, 'sawtooth', 0.13, 0.12);
            tone(369.99, 355.0, 0.24, 'sawtooth', 0.13, 0.38);
            tone(349.23, 335.0, 0.24, 'sawtooth', 0.13, 0.64);
            tone(329.63, 240.0, 0.72, 'sawtooth', 0.16, 0.90);
            tone(164.81, 120.0, 0.72, 'triangle', 0.16, 0.90);
            break;
    }
}

export function initAssets() {
    for (const key in ASSET_LIST.IMAGES) {
        const item = ASSET_LIST.IMAGES[key];
        item.isLoaded = false;
        item.renderSource = null;
        if (item.useImage) {
            const candidates = getFallbackSrcs(item.src);
            let attemptIdx = 0;

            item.imgObj = new Image();
            item.imgObj.onload = () => {
                let processed = item.imgObj;

                if (key.startsWith('BG_')) {
                    const bgTargetH = CONFIG.GROUND_Y - 118;
                    item.renderSource = downscaleImage(processed, 1920, bgTargetH, 1);
                    item.isLoaded = true;
                    return;
                }

                if (item.autoExtractBlackPadded) {
                    const extracted = extractBlackPaddedStrip(processed, item.maxH || 170, item.frames || 30);
                    processed = extracted.canvas;
                    item.frames = extracted.frames;
                } else if (item.sliceGrid2x2) {
                    processed = sliceGrid2x2ToHorizontal(processed, item.maxH || 460);
                } else {
                    processed = downscaleImage(
                        processed,
                        item.maxDim || 240,
                        item.maxH || null,
                        item.frames || 1
                    );
                }

                const bgMode = item.removeBgMode || (item.removeWhiteBg ? 'white' : null);
                if (bgMode) {
                    processed = removeOuterBg(processed, item.frames || 1, bgMode);
                }

                if (item.frames && item.frames > 1) {
                    item.renderSource = trimSpriteSheetVertical(processed);
                } else {
                    item.renderSource = trimTransparentMargins(processed);
                }
                item.isLoaded = true;
            };
            item.imgObj.onerror = () => {
                attemptIdx++;
                if (attemptIdx < candidates.length) {
                    item.imgObj.src = candidates[attemptIdx];
                } else {
                    console.warn(`[Assets] Gambar tidak ditemukan: ${item.src} (sudah coba .png/.jpg/.jpeg)`);
                    item.isLoaded = false;
                }
            };
            item.imgObj.src = candidates[0];
        }
    }
    for (const key in ASSET_LIST.AUDIO) {
        const item = ASSET_LIST.AUDIO[key];
        if (item.useAudio) {
            item.audioObj = new Audio(item.src);
            item.audioObj.loop = !!item.loop;
        }
    }
}

export function playSound(audioKey) {
    if (!CONFIG.SETTINGS.audioEnabled) return;
    const item = ASSET_LIST.AUDIO[audioKey];
    if (item && item.useAudio && item.audioObj) {
        item.audioObj.currentTime = 0;
        item.audioObj.play().catch(() => {});
        return;
    }
    playSynthSFX(audioKey);
}