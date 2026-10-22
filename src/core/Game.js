import { CONFIG } from '../Config.js';
import { InputHandler } from './InputHandler.js';
import { ScoreManager } from './ScoreManager.js';
import { Player } from '../entities/Player.js';
import { ObstacleSpawner } from '../entities/ObstacleSpawner.js';

export class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        
        this.input = new InputHandler();
        this.scoreManager = new ScoreManager();
        this.player = new Player();
        this.spawner = new ObstacleSpawner();

        this.lastTime = 0;
        this.isGameOver = false;
        this.currentDesil = 1; // Default Tahap 1: Desil 1

        // Tombol R atau Start di Controller untuk Restart saat Game Over
        window.addEventListener('keydown', (e) => {
            if (this.isGameOver && e.code === 'KeyR') {
                this.restart();
            }
        });
    }

    start() {
        requestAnimationFrame((timestamp) => this.gameLoop(timestamp));
    }

    gameLoop(timestamp) {
        // Hitung Delta Time (dt) dalam satuan detik
        let dt = (timestamp - this.lastTime) / 1000;
        this.lastTime = timestamp;

        // Batasi dt maksimal 0.1 detik agar tidak glitch saat pindah tab browser
        if (dt > 0.1) dt = 0.1;

        this.update(dt);
        this.draw();

        requestAnimationFrame((ts) => this.gameLoop(ts));
    }

    update(dt) {
        this.input.update();

        if (this.isGameOver) {
            // Cek jika tombol lompat/A di controller ditekan saat Game Over untuk restart
            if (this.input.consumeJump()) {
                this.restart();
            }
            return;
        }

        this.player.update(dt, this.input);
        this.spawner.update(dt);
        this.scoreManager.update(dt, this.currentDesil);

        this.checkCollisions();
    }

    checkCollisions() {
        const pBox = this.player.getHitbox();

        for (const obs of this.spawner.obstacles) {
            const oBox = obs.getHitbox();

            if (
                pBox.x < oBox.x + oBox.width &&
                pBox.x + pBox.width > oBox.x &&
                pBox.y < oBox.y + oBox.height &&
                pBox.y + pBox.height > oBox.y
            ) {
                // Di Tahap 1, tabrakan langsung memicu Game Over sementara
                // (Di Tahap 2 nanti akan mengurangi HP / Mental Health)
                this.isGameOver = true;
            }
        }
    }

    draw() {
        // 1. Bersihkan layar
        this.ctx.clearRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

        // 2. Gambar Tanah
        this.ctx.fillStyle = '#485460';
        this.ctx.fillRect(0, CONFIG.GROUND_Y, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_Y);
        
        // Garis permukaan tanah
        this.ctx.fillStyle = '#d2dae2';
        this.ctx.fillRect(0, CONFIG.GROUND_Y, CONFIG.CANVAS_WIDTH, 4);

        // 3. Gambar Player & Obstacle
        this.player.draw(this.ctx);
        this.spawner.draw(this.ctx);

        // 4. Gambar HUD Dasar (Tahap 1)
        this.drawHUD();

        // 5. Layar Game Over
        if (this.isGameOver) {
            this.drawGameOver();
        }
    }

    drawHUD() {
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = 'bold 26px Courier New';
        this.ctx.textAlign = 'left';
        this.ctx.fillText(`Tanggal: ${this.scoreManager.getFormattedDate()}`, 30, 45);
        
        this.ctx.font = '18px Courier New';
        this.ctx.fillStyle = '#feca57';
        this.ctx.fillText(`Hari Bertahan: ${this.scoreManager.daysPassed} Hari | Desil Saat Ini: ${this.currentDesil}`, 30, 75);

        // Info Kontrol
        this.ctx.fillStyle = '#808e9b';
        this.ctx.font = '15px Courier New';
        const padStatus = this.input.gamepadConnected ? '🎮 Controller Aktif' : '⌨️ Keyboard (Colok Controller untuk Gamepad)';
        this.ctx.fillText(`[W/Space/A-Button]: Double Jump | [S/Down/B-Button]: Menunduk | ${padStatus}`, 30, 700);
    }

    drawGameOver() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
        this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

        this.ctx.fillStyle = '#ff5252';
        this.ctx.font = 'bold 54px Courier New';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('GAGAL BERTAHAN HIDUP!', CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2 - 30);

        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '24px Courier New';
        this.ctx.fillText(`Tumbang pada: ${this.scoreManager.getFormattedDate()}`, CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2 + 20);
        this.ctx.fillText('Tekan [R] atau [Tombol Lompat Controller] untuk Coba Lagi', CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2 + 65);
    }

    restart() {
        this.player = new Player();
        this.spawner.reset();
        this.scoreManager = new ScoreManager();
        this.isGameOver = false;
    }
}