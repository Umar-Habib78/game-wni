import { CONFIG } from './Config.js';

export const ASSET_LIST = {
    IMAGES: {
        // 1. GAMBAR 8 AVATAR SPESIFIK (Jika false, otomatis cek PLAYER_RUN atau kotak warna)
        AV_PEJUANG: { useImage: true, src: './assets/img/av_pejuang.png', imgObj: null, frames: 30, removeWhiteBg: true },
        AV_MHS_RANTAU:   { useImage: false, src: './assets/img/av_mhs_rantau.png', imgObj: null, frames: 8 },
        AV_PENGANGGURAN: { useImage: false, src: './assets/img/av_pengangguran.png', imgObj: null, frames: 8 },
        AV_KULI:         { useImage: false, src: './assets/img/av_kuli.png', imgObj: null, frames: 8 },
        AV_MHS_ABADI:    { useImage: false, src: './assets/img/av_mhs_abadi.png', imgObj: null, frames: 8 },
        AV_DAMKAR:       { useImage: false, src: './assets/img/av_damkar.png', imgObj: null, frames: 8 },
        AV_POLISI:       { useImage: false, src: './assets/img/av_polisi.png', imgObj: null, frames: 8 },
        AV_KETUM:        { useImage: false, src: './assets/img/av_ketum.png', imgObj: null, frames: 8 },

        // Pose Karakter Umum (Cadangan jika gambar per Avatar belum diisi)
        PLAYER_RUN:      { useImage: false, src: './assets/img/player_run.png', imgObj: null },
        PLAYER_CROUCH:   { useImage: false, src: './assets/img/player_crouch.png', imgObj: null },
        PLAYER_PARRY:    { useImage: false, src: './assets/img/player_parry.png', imgObj: null },

        // 2. GAMBAR OBSTACLE & PENGEJAR
        OBS_GROUND:      { useImage: false, src: './assets/img/obs_ground.png', imgObj: null },
        OBS_LOW_PORTAL:  { useImage: false, src: './assets/img/obs_kabel.png', imgObj: null },
        OBS_VERBAL:      { useImage: false, src: './assets/img/obs_verbal.png', imgObj: null },
        OBS_TAX:         { useImage: false, src: './assets/img/obs_tax.png', imgObj: null },
        OBS_PARKIR:      { useImage: false, src: './assets/img/obs_parkir.png', imgObj: null },
        OBS_PUNGLI:      { useImage: false, src: './assets/img/obs_pungli.png', imgObj: null },
        OBS_POLICE:      { useImage: false, src: './assets/img/obs_police.png', imgObj: null },
        OBS_TRUCK:       { useImage: true, src: './assets/img/obs_truck.png', imgObj: null },
        OBS_WATER:       { useImage: false, src: './assets/img/obs_water.png', imgObj: null },
        OBS_TEARGAS:     { useImage: false, src: './assets/img/obs_teargas.png', imgObj: null },
        OBS_MUSIBAH:     { useImage: false, src: './assets/img/obs_musibah.png', imgObj: null },
        OBS_DAMKAR_EVAC: { useImage: false, src: './assets/img/obs_evakuasi.png', imgObj: null },

        // 3. GAMBAR KOIN & POWER-UPS
        COIN_RUPIAH:     { useImage: true,  src: './assets/img/coin_rupiah.png', imgObj: null },
        PU_NASI:         { useImage: false, src: './assets/img/pu_nasi.png', imgObj: null },
        PU_KOPI:         { useImage: false, src: './assets/img/pu_kopi.png', imgObj: null },
        PU_HEALING:      { useImage: false, src: './assets/img/pu_healing.png', imgObj: null },
        PU_CUTI:         { useImage: false, src: './assets/img/pu_cuti.png', imgObj: null },
        PU_BANSOS:       { useImage: false, src: './assets/img/pu_bansos.png', imgObj: null },
        PU_TAKDIR:       { useImage: false, src: './assets/img/pu_takdir.png', imgObj: null },

        // 4. GAMBAR BACKGROUND 4 ZONA TEMPAT
        BG_ZONA_1:       { useImage: false, src: './assets/img/bg_zona1.png', imgObj: null },
        BG_ZONA_2:       { useImage: false, src: './assets/img/bg_zona2.png', imgObj: null },
        BG_ZONA_3:       { useImage: false, src: './assets/img/bg_zona3.png', imgObj: null },
        BG_ZONA_4:       { useImage: false, src: './assets/img/bg_zona4.png', imgObj: null }
    },
    AUDIO: {
        BGM_MAIN:       { useAudio: false, src: './assets/audio/bgm_main.mp3', audioObj: null, loop: true },
        SFX_JUMP:       { useAudio: false, src: './assets/audio/sfx_jump.wav', audioObj: null },
        SFX_PARRY_OK:   { useAudio: false, src: './assets/audio/sfx_parry_success.wav', audioObj: null },
        SFX_PARRY_MISS: { useAudio: false, src: './assets/audio/sfx_parry_miss.wav', audioObj: null },
        SFX_TAX_SIREN:  { useAudio: false, src: './assets/audio/sfx_tax_siren.wav', audioObj: null },
        SFX_COIN:       { useAudio: false, src: './assets/audio/sfx_coin.wav', audioObj: null },
        SFX_POWERUP:    { useAudio: false, src: './assets/audio/sfx_powerup.wav', audioObj: null },
        SFX_BANSOS:     { useAudio: false, src: './assets/audio/sfx_bansos.wav', audioObj: null },
        SFX_TAKDIR:     { useAudio: false, src: './assets/audio/sfx_takdir.wav', audioObj: null },
        SFX_MUSIBAH:    { useAudio: false, src: './assets/audio/sfx_musibah.wav', audioObj: null },
        SFX_PAYDAY:     { useAudio: false, src: './assets/audio/sfx_payday.wav', audioObj: null },
        SFX_HIT:        { useAudio: false, src: './assets/audio/sfx_hit.wav', audioObj: null },
        SFX_LEVELUP:    { useAudio: false, src: './assets/audio/sfx_desil_up.wav', audioObj: null },
        SFX_GAMEOVER:   { useAudio: false, src: './assets/audio/sfx_gameover.wav', audioObj: null }
    }
};

// Hapus background putih bagian luar saja (Flood Fill BFS + Anti-Halo pinggiran)
function removeOuterWhiteBg(img, totalFrames = 1) {
    try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        if (!w || !h) return img;

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);

        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;
        const visited = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0, tail = 0;

        // Cek apakah piksel tergolong putih/abu-terang netral (bukan warna kulit/baju)
        const isWhiteBg = (idx) => {
            const p = idx * 4;
            const r = data[p], g = data[p + 1], b = data[p + 2], a = data[p + 3];
            if (a < 20) return true;
            const max = Math.max(r, g, b);
            const min = Math.min(r, g, b);
            return r > 205 && g > 205 && b > 205 && (max - min) < 35;
        };

        const enqueue = (x, y) => {
            if (x < 0 || x >= w || y < 0 || y >= h) return;
            const idx = y * w + x;
            if (visited[idx]) return;
            if (isWhiteBg(idx)) {
                visited[idx] = 1;
                queue[tail++] = idx;
            }
        };

        // Mulai banjir transparansi dari tepi atas-bawah dan pinggir tiap frame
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

        // Jalankan BFS Flood Fill
        while (head < tail) {
            const idx = queue[head++];
            data[idx * 4 + 3] = 0; // Jadikan transparan

            const x = idx % w;
            const y = (idx - x) / w;
            enqueue(x + 1, y);
            enqueue(x - 1, y);
            enqueue(x, y + 1);
            enqueue(x, y - 1);
        }

        // Bersihkan sisa pinggiran putih tipis (1px anti-halo) di tepi outline hitam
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

        ctx.putImageData(imgData, 0, 0);
        return canvas;
    } catch (e) {
        return img;
    }
}


// Otomatis memotong ruang kosong transparan di pinggir gambar agar ukuran objek maksimal & proporsional
function trimTransparentMargins(img) {
    try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        if (!w || !h) return img;

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);

        const data = ctx.getImageData(0, 0, w, h).data;
        let minX = w, minY = h, maxX = -1, maxY = -1;

        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                const alpha = data[(y * w + x) * 4 + 3];
                if (alpha > 15) {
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
        const tCtx = trimmed.getContext('2d');
        tCtx.drawImage(canvas, minX, minY, trimW, trimH, 0, 0, trimW, trimH);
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
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);

        const data = ctx.getImageData(0, 0, w, h).data;
        let minY = h, maxY = -1;

        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                if (data[(y * w + x) * 4 + 3] > 15) {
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
        const tCtx = trimmed.getContext('2d');
        tCtx.drawImage(canvas, 0, minY, w, trimH, 0, 0, w, trimH);
        return trimmed;
    } catch (e) {
        return img;
    }
}

// FUNGSI RENDER GAMBAR HD HALUS, ANTI-GEPENG & SUPPORT SPRITE SHEET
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
    fitByHeight = false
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

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const boxW = targetW * scaleBoost;
    const boxH = targetH * scaleBoost;
    const scale = fitByHeight ? (boxH / frameH) : Math.min(boxW / frameW, boxH / frameH);

    const drawW = frameW * scale;
    const drawH = frameH * scale;

    const drawX = x + (targetW - drawW) / 2;
    const drawY = alignBottom ? (y + targetH - drawH) : (y + (targetH - drawH) / 2);

    ctx.drawImage(src, sx, 0, frameW, frameH, drawX, drawY, drawW, drawH);
    ctx.restore();
    return true;
}

// FUNGSI RENDER GAMBAR HD HALUS & ANTI-GEPENG
export function drawSprite(ctx, assetKey, x, y, targetW, targetH, alignBottom = true, scaleBoost = 1.15) {
    const item = ASSET_LIST.IMAGES[assetKey];
    if (!item || !item.useImage || !item.imgObj || !item.isLoaded) {
        return false;
    }

    const src = item.renderSource || item.imgObj;
    const nw = src.width || src.naturalWidth;
    const nh = src.height || src.naturalHeight;
    if (!nw || !nh) return false;

    ctx.save();
    // Aktifkan smoothing kualitas tinggi agar ilustrasi HD tidak bergerigi saat dikecilkan
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const boxW = targetW * scaleBoost;
    const boxH = targetH * scaleBoost;
    const scale = Math.min(boxW / nw, boxH / nh);

    const drawW = nw * scale;
    const drawH = nh * scale;

    const drawX = x + (targetW - drawW) / 2;
    const drawY = alignBottom ? (y + targetH - drawH) : (y + (targetH - drawH) / 2);

    ctx.drawImage(src, drawX, drawY, drawW, drawH);
    ctx.restore();
    return true;
}

let audioCtx = null;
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

function playSynthSFX(audioKey) {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const tone = (freqStart, freqEnd, duration, type = 'sine', gainVal = 0.12, delay = 0) => {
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
            tone(220, 520, 0.14, 'sine', 0.12);
            break;
        case 'SFX_COIN':
            tone(987, 987, 0.06, 'sine', 0.1);
            tone(1318, 1318, 0.14, 'sine', 0.1, 0.06);
            break;
        case 'SFX_PARRY_OK':
            tone(880, 1760, 0.18, 'triangle', 0.18);
            tone(1320, 2200, 0.15, 'sine', 0.12, 0.03);
            break;
        case 'SFX_PARRY_MISS':
            tone(180, 90, 0.2, 'sawtooth', 0.09);
            break;
        case 'SFX_HIT':
            tone(150, 45, 0.22, 'sawtooth', 0.16);
            break;
        case 'SFX_POWERUP':
            tone(440, 660, 0.1, 'triangle', 0.12);
            tone(660, 880, 0.15, 'triangle', 0.12, 0.1);
            break;
        case 'SFX_PAYDAY':
        case 'SFX_BANSOS':
            tone(523, 523, 0.08, 'triangle', 0.12, 0);
            tone(659, 659, 0.08, 'triangle', 0.12, 0.08);
            tone(784, 1046, 0.2, 'triangle', 0.14, 0.16);
            break;
        case 'SFX_LEVELUP':
        case 'SFX_TAKDIR':
            tone(440, 440, 0.09, 'sine', 0.13, 0);
            tone(554, 554, 0.09, 'sine', 0.13, 0.09);
            tone(659, 659, 0.09, 'sine', 0.13, 0.18);
            tone(880, 880, 0.28, 'sine', 0.15, 0.27);
            break;
        case 'SFX_MUSIBAH':
            tone(300, 140, 0.35, 'sawtooth', 0.15, 0);
            tone(220, 95, 0.4, 'sawtooth', 0.15, 0.2);
            break;
        case 'SFX_TAX_SIREN':
            tone(650, 920, 0.18, 'square', 0.08, 0);
            tone(920, 650, 0.18, 'square', 0.08, 0.18);
            tone(650, 920, 0.18, 'square', 0.08, 0.36);
            break;
        case 'SFX_GAMEOVER':
            tone(392, 370, 0.2, 'sawtooth', 0.12, 0);
            tone(349, 330, 0.2, 'sawtooth', 0.12, 0.2);
            tone(311, 261, 0.45, 'sawtooth', 0.14, 0.4);
            break;
    }
}

export function initAssets() {
    for (const key in ASSET_LIST.IMAGES) {
        const item = ASSET_LIST.IMAGES[key];
        item.isLoaded = false;
        item.renderSource = null;
        if (item.useImage) {
            item.imgObj = new Image();
            item.imgObj.onload = () => {
                let processed = item.imgObj;
                if (item.removeWhiteBg) {
                    processed = removeOuterWhiteBg(processed, item.frames || 1);
                }

                if (key.startsWith('BG_')) {
                    item.renderSource = processed;
                } else if (item.frames && item.frames > 1) {
                    item.renderSource = trimSpriteSheetVertical(processed);
                } else {
                    item.renderSource = trimTransparentMargins(processed);
                }
                item.isLoaded = true;
            };
            item.imgObj.onerror = () => {
                console.warn(`[Assets] Gambar gagal dimuat: ${item.src} -> Otomatis memakai kotak warna.`);
                item.isLoaded = false;
            };
            item.imgObj.src = item.src;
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