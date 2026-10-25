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
        PU_TAKDIR:     { useImage: false, src: './assets/img/pu_takdir.png', imgObj: null }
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
    }
}