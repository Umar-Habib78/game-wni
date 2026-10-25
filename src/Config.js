export const CONFIG = {
    CANVAS_WIDTH: 1280,
    CANVAS_HEIGHT: 720,
    GROUND_Y: 620,

    CREDITS: {
        TITLE: 'WNI: FAR FROM SEJAHTERA',
        AUTHOR: 'Created by Septian Eko Prasetyo, S.Pd., M.Eng. | Modified by [Nama Kamu - NIM]'
    },
    
    PLAYER: {
        START_X: 220,
        WIDTH: 50,
        NORMAL_HEIGHT: 90,
        CROUCH_HEIGHT: 45,
        JUMP_FORCE: -750,
        GRAVITY: 2000,
        MAX_JUMPS: 2,
        INVULNERABLE_TIME: 1.0,
        COLOR: '#00d2d3',
        CROUCH_COLOR: '#01a3a4',
        PARRY_DURATION: 0.25,
        PARRY_FAIL_COOLDOWN: 1.0,
        PARRY_MENTAL_REWARD: 5
    },

    CHASER: {
        START_DISTANCE: 65,
        SAFE_ESCAPE_DISTANCE: 210,
        TAX_RETREAT_SPEED: 24,
        PARKIR_RETREAT_SPEED: 8,
        PUNGLI_RETREAT_SPEED: 12,
        HIT_PENALTY_GAIN: 55,
        PARRY_PENALTY_GAIN: 45
    },

    VERBAL_TEXTS: [
        '"Kapan nikah?"',
        '"Kapan lulus?"',
        '"Gaji berapa?"',
        '"Kok belum PNS?"',
        '"Anak tetangga udah sukses!"',
        '"Masih ngontrak ya?"'
    ],

    // 5 MUSIBAH (Melayang di Tengah: Harus Lompat Tinggi atau Menunduk! Semua bikin Turun Desil)
    MUSIBAH: {
        CHANCE_ON_SPAWN: 0.16, // 16% peluang rintangan yang muncul adalah Musibah
        TYPES: {
            AYAH_MENINGGAL: { id: 'AYAH_MENINGGAL', label: '🪦 Ayah Meninggal (-50 MaxHP & -Desil)',   color: '#2c2c54', once: true },
            IBU_MENINGGAL:  { id: 'IBU_MENINGGAL',  label: '🪦 Ibu Meninggal (-50 MaxMH & -Desil)',    color: '#474787', once: true },
            SENGKETA_TANAH: { id: 'SENGKETA_TANAH', label: '📜 Sengketa Tanah (Uang -50% & -Desil)',   color: '#b33939', once: true },
            ASET_DISITA:    { id: 'ASET_DISITA',    label: '🏦 Aset Disita (-500k/10dtk & -Desil)',    color: '#cd6133', once: true },
            PHK:            { id: 'PHK',            label: '📦 Kena PHK! (Gaji Bulanan Hilang & -Desil)', color: '#c0392b', once: false }
        }
    },

    POWERUPS: {
        SIZE: 42,
        SPAWN_MIN_TIME: 4.2,
        SPAWN_MAX_TIME: 7.8,
        TYPES: {
            // Item Reguler (Positif, Hybrid, Negatif)
            NASI:     { id: 'NASI',     category: 'REGULAR', label: '🍱 Nasi Padang',     hp: 25,  mental: 0,   coinMult: 0,  color: '#ff6b6b', asset: 'PU_NASI',    weight: 20 },
            KOPI:     { id: 'KOPI',     category: 'REGULAR', label: '☕ Kopi Sachet',     hp: 15,  mental: 0,   coinMult: 0,  color: '#cd6133', asset: 'PU_KOPI',    weight: 22 },
            HEALING:  { id: 'HEALING',  category: 'REGULAR', label: '🏖️ Healing',         hp: 0,   mental: 20,  coinMult: 0,  color: '#48dbfb', asset: 'PU_HEALING', weight: 16 },
            CUTI:     { id: 'CUTI',     category: 'REGULAR', label: '🛌 Cuti ACC',        hp: 0,   mental: 35,  coinMult: 0,  color: '#1dd1a1', asset: 'PU_CUTI',    weight: 12 },
            BANSOS:   { id: 'BANSOS',   category: 'REGULAR', label: '📦 BANSOS!',         hp: 0,   mental: 0,   coinMult: 0,  color: '#feca57', asset: 'PU_BANSOS',  weight: 6  },
            AMPLOP:   { id: 'AMPLOP',   category: 'REGULAR', label: '✉️ Amplop Cair',     hp: 0,   mental: 0,   coinMult: 10, color: '#2ed573', asset: 'PU_BANSOS',  weight: 15 },
            LEMBUR:   { id: 'LEMBUR',   category: 'REGULAR', label: '💼 Lemburan',        hp: -15, mental: -15, coinMult: 25, color: '#ff9f43', asset: 'PU_KOPI',    weight: 13 },
            GORENGAN: { id: 'GORENGAN', category: 'REGULAR', label: '☠️ Gorengan Limbah', hp: -15, mental: 0,   coinMult: 0,  color: '#576574', asset: 'PU_NASI',    weight: 10 },
            FOMO:     { id: 'FOMO',     category: 'REGULAR', label: '📱 Scroll FOMO',     hp: 0,   mental: -20, coinMult: 0,  color: '#ee5253', asset: 'PU_HEALING', weight: 10 },
            KUOTA:    { id: 'KUOTA',    category: 'REGULAR', label: '🌐 Kuota Habis',     hp: 0,   mental: -5,  coinMult: -8, color: '#8395a7', asset: 'PU_CUTI',    weight: 10 },

            // 5 TAKDIR / PLOT ARMOR (Muncul sebagai Item Emas Spesial)
            DOA_ORTU:       { id: 'DOA_ORTU',       category: 'TAKDIR', once: true,  label: '🤲 TAKDIR: Doa Orang Tua',  color: '#ffffff', asset: 'PU_TAKDIR', weight: 6 },
            ORANG_DALAM:    { id: 'ORANG_DALAM',    category: 'TAKDIR', once: true,  label: '🤝 TAKDIR: Orang Dalam',    color: '#feca57', asset: 'PU_TAKDIR', weight: 6 },
            SEDEKAH_SUBUH:  { id: 'SEDEKAH_SUBUH',  category: 'TAKDIR', once: true,  label: '✨ TAKDIR: Sedekah Subuh',  color: '#00d2d3', asset: 'PU_TAKDIR', weight: 5 },
            MENANG_LOMBA:   { id: 'MENANG_LOMBA',   category: 'TAKDIR', once: true,  label: '🏆 TAKDIR: Menang Lomba',   color: '#ff9ff3', asset: 'PU_TAKDIR', weight: 6 },
            KETERIMA_KERJA: { id: 'KETERIMA_KERJA', category: 'TAKDIR', once: false, label: '👔 TAKDIR: Keterima Kerja', color: '#1dd1a1', asset: 'PU_TAKDIR', weight: 14 }
        }
    },

    STATUS: {
        MAX_HP: 100,
        MAX_MENTAL: 100,
        START_RUPIAH: 0
    },

    DESIL_TABLE: [
        null,
        { desil: 1,  minRupiah: 0,         coinValue: 1000,    monthlySalary: 300000,    taxBase: 100000,   hpDamage: 10, mentalDamage: 10, obsSpeed: 260, spawnMin: 1.6,  spawnMax: 2.8 },
        { desil: 2,  minRupiah: 2000000,   coinValue: 5000,    monthlySalary: 600000,    taxBase: 250000,   hpDamage: 13, mentalDamage: 12, obsSpeed: 280, spawnMin: 1.5,  spawnMax: 2.6 },
        { desil: 3,  minRupiah: 4000000,   coinValue: 10000,   monthlySalary: 1200000,   taxBase: 500000,   hpDamage: 16, mentalDamage: 15, obsSpeed: 305, spawnMin: 1.4,  spawnMax: 2.5 },
        { desil: 4,  minRupiah: 8000000,   coinValue: 20000,   monthlySalary: 2400000,   taxBase: 1000000,  hpDamage: 20, mentalDamage: 18, obsSpeed: 330, spawnMin: 1.3,  spawnMax: 2.3 },
        { desil: 5,  minRupiah: 16000000,  coinValue: 40000,   monthlySalary: 4500000,   taxBase: 2000000,  hpDamage: 24, mentalDamage: 22, obsSpeed: 400, spawnMin: 1.15, spawnMax: 2.0 },
        { desil: 6,  minRupiah: 32000000,  coinValue: 80000,   monthlySalary: 9000000,   taxBase: 4000000,  hpDamage: 28, mentalDamage: 26, obsSpeed: 460, spawnMin: 1.05, spawnMax: 1.85 },
        { desil: 7,  minRupiah: 64000000,  coinValue: 160000,  monthlySalary: 18000000,  taxBase: 8000000,  hpDamage: 32, mentalDamage: 30, obsSpeed: 520, spawnMin: 0.95, spawnMax: 1.7 },
        { desil: 8,  minRupiah: 128000000, coinValue: 320000,  monthlySalary: 35000000,  taxBase: 16000000, hpDamage: 36, mentalDamage: 35, obsSpeed: 640, spawnMin: 0.85, spawnMax: 1.5 },
        { desil: 9,  minRupiah: 256000000, coinValue: 640000,  monthlySalary: 70000000,  taxBase: 32000000, hpDamage: 40, mentalDamage: 40, obsSpeed: 730, spawnMin: 0.75, spawnMax: 1.35 },
        { desil: 10, minRupiah: 512000000, coinValue: 1280000, monthlySalary: 140000000, taxBase: 64000000, hpDamage: 45, mentalDamage: 45, obsSpeed: 820, spawnMin: 0.65, spawnMax: 1.2 }
    ],

    COIN: {
        SIZE: 32,
        SPAWN_MIN_TIME: 0.8,
        SPAWN_MAX_TIME: 1.8
    },

    DATE: {
        START_YEAR: 2024,
        START_MONTH: 9,
        START_DAY: 20
    }
};