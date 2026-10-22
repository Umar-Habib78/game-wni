export const CONFIG = {
    CANVAS_WIDTH: 1280,
    CANVAS_HEIGHT: 720,
    GROUND_Y: 620,

    // Identitas sesuai format template dosen (Silakan ubah Nama & NIM kamu di sini)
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

    TAX_CHASER: {
        START_DISTANCE: 65,
        SAFE_ESCAPE_DISTANCE: 210,
        RETREAT_SPEED: 22,
        HIT_PENALTY_GAIN: 60
    },

    VERBAL_TEXTS: [
        '"Kapan nikah?"',
        '"Kapan lulus?"',
        '"Gaji berapa?"',
        '"Kok belum PNS?"',
        '"Anak tetangga udah sukses!"',
        '"Masih ngontrak ya?"'
    ],

    // KONFIGURASI POWER-UP TAHAP 4
    POWERUPS: {
        SIZE: 42,
        SPAWN_MIN_TIME: 5.5, // Muncul setiap 5.5 - 9.5 detik
        SPAWN_MAX_TIME: 9.5,
        TYPES: {
            NASI:    { id: 'NASI',    label: '🍱 Nasi Padang', hp: 25, mental: 0,  color: '#ff6b6b', asset: 'PU_NASI',    weight: 28 },
            KOPI:    { id: 'KOPI',    label: '☕ Kopi Sachet', hp: 15, mental: 0,  color: '#cd6133', asset: 'PU_KOPI',    weight: 30 },
            HEALING: { id: 'HEALING', label: '🏖️ Healing',     hp: 0,  mental: 20, color: '#48dbfb', asset: 'PU_HEALING', weight: 20 },
            CUTI:    { id: 'CUTI',    label: '🛌 Cuti ACC',    hp: 0,  mental: 35, color: '#1dd1a1', asset: 'PU_CUTI',    weight: 14 },
            BANSOS:  { id: 'BANSOS',  label: '📦 BANSOS!',     hp: 0,  mental: 0,  color: '#feca57', asset: 'PU_BANSOS',  weight: 8  }
        }
    },

    STATUS: {
        MAX_HP: 100,
        MAX_MENTAL: 100,
        START_RUPIAH: 0
    },

    DESIL_TABLE: [
        null,
        // Desil 1 - 4: Jalan biasa / santai, koin receh (1k - 20k)
        { desil: 1,  minRupiah: 0,         coinValue: 1000,    monthlySalary: 300000,   taxBase: 100000,   hpDamage: 10, mentalDamage: 10, obsSpeed: 260, spawnMin: 1.6, spawnMax: 2.8 },
        { desil: 2,  minRupiah: 2000000,   coinValue: 5000,    monthlySalary: 600000,   taxBase: 250000,   hpDamage: 13, mentalDamage: 12, obsSpeed: 280, spawnMin: 1.5, spawnMax: 2.6 },
        { desil: 3,  minRupiah: 4000000,   coinValue: 10000,   monthlySalary: 1200000,  taxBase: 500000,   hpDamage: 16, mentalDamage: 15, obsSpeed: 305, spawnMin: 1.4, spawnMax: 2.5 },
        { desil: 4,  minRupiah: 8000000,   coinValue: 20000,   monthlySalary: 2400000,  taxBase: 1000000,  hpDamage: 20, mentalDamage: 18, obsSpeed: 330, spawnMin: 1.3, spawnMax: 2.3 },
        
        // Desil 5 - 7: Mulai cepat dikit, koin menengah (40k - 160k)
        { desil: 5,  minRupiah: 16000000,  coinValue: 40000,   monthlySalary: 4500000,  taxBase: 2000000,  hpDamage: 24, mentalDamage: 22, obsSpeed: 400, spawnMin: 1.15, spawnMax: 2.0 },
        { desil: 6,  minRupiah: 32000000,  coinValue: 80000,   monthlySalary: 9000000,  taxBase: 4000000,  hpDamage: 28, mentalDamage: 26, obsSpeed: 460, spawnMin: 1.05, spawnMax: 1.85 },
        { desil: 7,  minRupiah: 64000000,  coinValue: 160000,  monthlySalary: 18000000, taxBase: 8000000,  hpDamage: 32, mentalDamage: 30, obsSpeed: 520, spawnMin: 0.95, spawnMax: 1.7 },
        
        // Desil 8 - 10: Kecepatan tinggi / brutal, koin besar (320k - 1,28 Juta)
        { desil: 8,  minRupiah: 128000000, coinValue: 320000,  monthlySalary: 35000000, taxBase: 16000000, hpDamage: 36, mentalDamage: 35, obsSpeed: 640, spawnMin: 0.85, spawnMax: 1.5 },
        { desil: 9,  minRupiah: 256000000, coinValue: 640000,  monthlySalary: 70000000, taxBase: 32000000, hpDamage: 40, mentalDamage: 40, obsSpeed: 730, spawnMin: 0.75, spawnMax: 1.35 },
        { desil: 10, minRupiah: 512000000, coinValue: 1280000, monthlySalary: 140000000,taxBase: 64000000, hpDamage: 45, mentalDamage: 45, obsSpeed: 820, spawnMin: 0.65, spawnMax: 1.2 }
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