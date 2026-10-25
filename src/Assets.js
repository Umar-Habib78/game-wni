import { CONFIG } from './Config.js';

export const ASSET_LIST = {
    IMAGES: {
        PLAYER_RUN:    { useImage: false, src: './assets/img/player_run.png', imgObj: null },
        PLAYER_CROUCH: { useImage: false, src: './assets/img/player_crouch.png', imgObj: null },
        PLAYER_PARRY:  { useImage: false, src: './assets/img/player_parry.png', imgObj: null },
        OBS_GROUND:    { useImage: false, src: './assets/img/obs_ground.png', imgObj: null },
        OBS_VERBAL:    { useImage: false, src: './assets/img/obs_verbal.png', imgObj: null },
        OBS_TAX:       { useImage: false, src: './assets/img/obs_tax.png', imgObj: null },
        OBS_TRUCK:     { useImage: false, src: './assets/img/obs_truck.png', imgObj: null },
        OBS_WATER:     { useImage: false, src: './assets/img/obs_water.png', imgObj: null },
        OBS_TEARGAS:   { useImage: false, src: './assets/img/obs_teargas.png', imgObj: null },
        OBS_MUSIBAH:   { useImage: false, src: './assets/img/obs_musibah.png', imgObj: null },
        COIN_RUPIAH:   { useImage: false, src: './assets/img/coin_rupiah.png', imgObj: null },
        PU_NASI:       { useImage: false, src: './assets/img/pu_nasi.png', imgObj: null },
        PU_KOPI:       { useImage: false, src: './assets/img/pu_kopi.png', imgObj: null },
        PU_HEALING:    { useImage: false, src: './assets/img/pu_healing.png', imgObj: null },
        PU_CUTI:       { useImage: false, src: './assets/img/pu_cuti.png', imgObj: null },
        PU_BANSOS:     { useImage: false, src: './assets/img/pu_bansos.png', imgObj: null },
        PU_TAKDIR:     { useImage: false, src: './assets/img/pu_takdir.png', imgObj: null },
        // Slot Gambar Background 4 Zona Tempat
        BG_ZONA_1:     { useImage: false, src: './assets/img/bg_zona1.png', imgObj: null },
        BG_ZONA_2:     { useImage: false, src: './assets/img/bg_zona2.png', imgObj: null },
        BG_ZONA_3:     { useImage: false, src: './assets/img/bg_zona3.png', imgObj: null },
        BG_ZONA_4:     { useImage: false, src: './assets/img/bg_zona4.png', imgObj: null }
    },
    AUDIO: {
        BGM_MAIN:      { useAudio: false, src: './assets/audio/bgm_main.mp3', audioObj: null, loop: true },
        SFX_JUMP:      { useAudio: false, src: './assets/audio/sfx_jump.wav', audioObj: null },
        SFX_PARRY_OK:  { useAudio: false, src: './assets/audio/sfx_parry_success.wav', audioObj: null },
        SFX_PARRY_MISS:{ useAudio: false, src: './assets/audio/sfx_parry_miss.wav', audioObj: null },
        SFX_TAX_SIREN: { useAudio: false, src: './assets/audio/sfx_tax_siren.wav', audioObj: null },
        SFX_COIN:      { useAudio: false, src: './assets/audio/sfx_coin.wav', audioObj: null },
        SFX_POWERUP:   { useAudio: false, src: './assets/audio/sfx_powerup.wav', audioObj: null },
        SFX_BANSOS:    { useAudio: false, src: './assets/audio/sfx_bansos.wav', audioObj: null },
        SFX_TAKDIR:    { useAudio: false, src: './assets/audio/sfx_takdir.wav', audioObj: null },
        SFX_MUSIBAH:   { useAudio: false, src: './assets/audio/sfx_musibah.wav', audioObj: null },
        SFX_PAYDAY:    { useAudio: false, src: './assets/audio/sfx_payday.wav', audioObj: null },
        SFX_HIT:       { useAudio: false, src: './assets/audio/sfx_hit.wav', audioObj: null },
        SFX_LEVELUP:   { useAudio: false, src: './assets/audio/sfx_desil_up.wav', audioObj: null },
        SFX_GAMEOVER:  { useAudio: false, src: './assets/audio/sfx_gameover.wav', audioObj: null }
    }
};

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

// Generator SFX Default Sintetis (Otomatis bunyi tanpa perlu file mp3/wav!)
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
        if (item.useImage) {
            item.imgObj = new Image();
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
    // Jika belum pakai file audio eksternal, bunyikan SFX Synthesizer bawaan!
    playSynthSFX(audioKey);
}