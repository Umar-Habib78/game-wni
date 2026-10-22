export const CONFIG = {
    CANVAS_WIDTH: 1280,
    CANVAS_HEIGHT: 720,
    GROUND_Y: 620, // Posisi tanah (100px dari bawah layar)
    
    PLAYER: {
        START_X: 150,
        WIDTH: 50,
        NORMAL_HEIGHT: 90,
        CROUCH_HEIGHT: 45,
        JUMP_FORCE: -750,       // Kekuatan lompat (piksel/detik)
        GRAVITY: 2000,          // Gravitasi (piksel/detik^2)
        MAX_JUMPS: 2,           // Double jump
        COLOR: '#00d2d3',       // Cyan (Normal)
        CROUCH_COLOR: '#01a3a4' // Cyan gelap (Menunduk)
    },

    OBSTACLE: {
        BASE_SPEED: 450,        // Kecepatan awal (piksel/detik)
        MAX_SPEED: 950,         // Batas kecepatan maksimal (agar Desil 10 tetap playable)
        SPAWN_MIN_TIME: 1.0,    // Jeda spawn minimal (detik)
        SPAWN_MAX_TIME: 2.3     // Jeda spawn maksimal (detik)
    },

    DATE: {
        START_YEAR: 2024,
        START_MONTH: 9, // Index bulan di JS dimulai dari 0 (9 = Oktober)
        START_DAY: 20
    }
};