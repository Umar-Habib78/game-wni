import { CONFIG } from '../Config.js';
import { initAssets, playSound } from '../Assets.js';
import { InputHandler } from './InputHandler.js';
import { ScoreManager } from './ScoreManager.js';
import { StatusManager } from './StatusManager.js';
import { Player } from '../entities/Player.js';
import { ObstacleSpawner } from '../entities/ObstacleSpawner.js';
import { CoinSpawner } from '../entities/CoinSpawner.js';
import { TaxChaser } from '../entities/TaxChaser.js';

export class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        
        initAssets();

        this.input = new InputHandler();
        this.scoreManager = new ScoreManager();
        this.status = new StatusManager();
        this.player = new Player();
        this.spawner = new ObstacleSpawner();
        this.coinSpawner = new CoinSpawner();
        this.taxChaser = new TaxChaser();

        this.lastTime = 0;
        this.isGameOver = false;
        this.deathReason = '';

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
        let dt = (timestamp - this.lastTime) / 1000;
        this.lastTime = timestamp;
        if (dt > 0.1) dt = 0.1;

        this.update(dt);
        this.draw();

        requestAnimationFrame((ts) => this.gameLoop(ts));
    }

    update(dt) {
        this.input.update();

        if (this.isGameOver) {
            if (this.input.consumeJump()) {
                this.restart();
            }
            return;
        }

        const desilCfg = this.status.getDesilConfig();

        this.player.update(dt, this.input);
        this.spawner.update(dt, desilCfg, this.taxChaser.active);
        this.coinSpawner.update(dt, desilCfg.obsSpeed);
        this.status.update(dt);

        // Update kejaran Dirjen Pajak
        this.taxChaser.update(
            dt,
            () => {
                // Callback jika tertangkap Dirjen Pajak: Bayar Pajak 3x Lipat!
                this.status.payTax(3);
                this.checkGameOver();
            },
            () => {
                // Callback jika berhasil kabur dengan mulus!
                this.status.showNotification('😎 LOLOS DARI DIRJEN PAJAK! (Pajak Rp 0)', 2.5);
            }
        );

        this.scoreManager.update(dt, this.status.currentDesil, () => {
            this.status.triggerMonthlyPayday();
        });

        this.checkCollisions(desilCfg);
    }

    isColliding(boxA, boxB) {
        return (
            boxA.x < boxB.x + boxB.width &&
            boxA.x + boxA.width > boxB.x &&
            boxA.y < boxB.y + boxB.height &&
            boxA.y + boxA.height > boxB.y
        );
    }

    checkCollisions(desilCfg) {
        const pBox = this.player.getHitbox();
        const parryBox = this.player.getParryHitbox();

        // 1. Cek Ambil Koin Rupiah
        for (const coin of this.coinSpawner.coins) {
            if (!coin.markedForDeletion && this.isColliding(pBox, coin.getHitbox())) {
                coin.markedForDeletion = true;
                this.status.addRupiah(desilCfg.coinValue);
                playSound('SFX_COIN');
            }
        }

        // 2. Cek Interaksi dengan Obstacle
        for (const obs of this.spawner.obstacles) {
            if (obs.isParried) continue;

            const oBox = obs.getHitbox();

            // A. CEK PARRY PADA SERANGAN VERBAL (UDARA)
            if (obs.type === 'VERBAL' && this.player.isParrying && this.isColliding(parryBox, oBox)) {
                obs.deflect();
                this.player.onParrySuccess();
                this.status.healMental(CONFIG.PLAYER.PARRY_MENTAL_REWARD);
                this.status.showNotification('⚡ PARRY SEMPURNA! (Mental +5 | Cooldown Reset)', 1.5);
                continue;
            }

            // B. CEK DETEKSI MELOMPATI DIRJEN PAJAK (NGEMPLANG PAJAK)
            if (obs.type === 'TAX_OFFICER' && !obs.taxHandled) {
                // Jika badan Dirjen Pajak sudah lewat di belakang kaki Player tanpa tertabrak
                if (obs.x + obs.width < pBox.x) {
                    obs.taxHandled = true;
                    this.taxChaser.startChase();
                    this.status.showNotification('🏃‍♂️ NGEMPLANG PAJAK! Dirjen Pajak Mengejarmu! Jangan Nabrak!', 3.0);
                    continue;
                }
            }

            // C. CEK TABRAKAN BADAN PLAYER DENGAN OBSTACLE
            if (this.isColliding(pBox, oBox)) {
                if (obs.type === 'TAX_OFFICER') {
                    if (!obs.taxHandled) {
                        // Pemain memilih menabrak Dirjen Pajak = Bayar Pajak Normal (1x), tidak dikejar & tidak melambat
                        obs.taxHandled = true;
                        obs.markedForDeletion = true;
                        this.status.payTax(1);
                    }
                } else if (!this.player.isInvulnerable()) {
                    // Kena rintangan GROUND atau VERBAL
                    this.status.takeDamage(obs.type);
                    this.player.triggerInvulnerability();
                    this.player.applyHitSlowdown();

                    // Karena melambat habis nabrak, Dirjen Pajak makin mendekat!
                    this.taxChaser.onPlayerSlowed();

                    this.checkGameOver();
                    break;
                }
            }
        }
    }

    checkGameOver() {
        if (this.status.isDead()) {
            this.isGameOver = true;
            this.deathReason = this.status.hp <= 0 
                ? 'FISIK TUMBANG (HP Habis)' 
                : 'KENA MENTAL (Mental Health Habis)';
            playSound('SFX_GAMEOVER');
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

        // Tanah
        this.ctx.fillStyle = '#485460';
        this.ctx.fillRect(0, CONFIG.GROUND_Y, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_Y);
        this.ctx.fillStyle = '#d2dae2';
        this.ctx.fillRect(0, CONFIG.GROUND_Y, CONFIG.CANVAS_WIDTH, 4);

        // Entities
        this.coinSpawner.draw(this.ctx);
        this.taxChaser.draw(this.ctx, this.player.x);
        this.player.draw(this.ctx);
        this.spawner.draw(this.ctx);

        // HUD
        this.drawHUD();

        if (this.isGameOver) {
            this.drawGameOver();
        }
    }

    drawStatusBar(x, y, icon, label, value, maxValue, barColor) {
        const barWidth = 220;
        const barHeight = 22;

        this.ctx.font = 'bold 18px Courier New';
        this.ctx.fillStyle = '#ffffff';
        this.ctx.textAlign = 'left';
        this.ctx.fillText(`${icon} ${label}`, x, y - 8);

        this.ctx.fillStyle = '#2f3640';
        this.ctx.fillRect(x, y, barWidth, barHeight);

        const fillWidth = Math.max(0, (value / maxValue) * barWidth);
        this.ctx.fillStyle = barColor;
        this.ctx.fillRect(x, y, fillWidth, barHeight);

        this.ctx.strokeStyle = '#dcdde1';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(x, y, barWidth, barHeight);

        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = 'bold 14px Courier New';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(`${value} / ${maxValue}`, x + barWidth / 2, y + 16);
    }

    drawHUD() {
        this.drawStatusBar(30, 45, '❤️', 'HP Fisik', this.status.hp, CONFIG.STATUS.MAX_HP, '#ff5252');
        this.drawStatusBar(280, 45, '🧠', 'Mental Health', this.status.mentalHealth, CONFIG.STATUS.MAX_MENTAL, '#706fd3');

        this.ctx.textAlign = 'right';
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = 'bold 26px Courier New';
        this.ctx.fillText(`📅 ${this.scoreManager.getFormattedDate()}`, CONFIG.CANVAS_WIDTH - 30, 45);

        this.ctx.fillStyle = '#2ed573';
        this.ctx.font = 'bold 24px Courier New';
        this.ctx.fillText(`💵 ${this.status.formatRupiah(this.status.rupiah)}`, CONFIG.CANVAS_WIDTH - 30, 80);

        const nextDesil = this.status.currentDesil < 10 ? CONFIG.DESIL_TABLE[this.status.currentDesil + 1].minRupiah : null;
        const targetInfo = nextDesil ? `(Target Desil ${this.status.currentDesil + 1}: ${this.status.formatRupiah(nextDesil)})` : '(DESIL MAKSIMAL!)';
        
        this.ctx.fillStyle = '#feca57';
        this.ctx.font = 'bold 18px Courier New';
        this.ctx.fillText(`📊 Status Ekonomi: DESIL ${this.status.currentDesil} ${targetInfo}`, CONFIG.CANVAS_WIDTH - 30, 110);

        if (this.status.notificationTimer > 0) {
            this.ctx.textAlign = 'center';
            this.ctx.fillStyle = '#feca57';
            this.ctx.font = 'bold 23px Courier New';
            this.ctx.fillText(this.status.notificationText, CONFIG.CANVAS_WIDTH / 2, 155);
        }

        // Info Kontrol Bawah
        this.ctx.textAlign = 'left';
        this.ctx.fillStyle = '#808e9b';
        this.ctx.font = '14px Courier New';
        this.ctx.fillText(`[W/Space/A]: Double Jump | [S/Down/B]: Menunduk | [F/Shift/X-Kotak]: Parry Verbal | Hari: ${this.scoreManager.daysPassed}`, 30, 700);
    }

    drawGameOver() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

        this.ctx.textAlign = 'center';
        this.ctx.fillStyle = '#ff5252';
        this.ctx.font = 'bold 50px Courier New';
        this.ctx.fillText('GAGAL BERTAHAN HIDUP!', CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2 - 60);

        this.ctx.fillStyle = '#feca57';
        this.ctx.font = 'bold 26px Courier New';
        this.ctx.fillText(`Penyebab: ${this.deathReason}`, CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2 - 10);

        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '22px Courier New';
        this.ctx.fillText(`Tumbang pada: ${this.scoreManager.getFormattedDate()} (Desil ${this.status.currentDesil})`, CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2 + 35);
        this.ctx.fillText(`Saldo Akhir: ${this.status.formatRupiah(this.status.rupiah)}`, CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2 + 70);
        
        this.ctx.fillStyle = '#00d2d3';
        this.ctx.fillText('Tekan [R] atau [Tombol Lompat Controller] untuk Coba Lagi', CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2 + 120);
    }

    restart() {
        this.player = new Player();
        this.spawner.reset();
        this.coinSpawner.reset();
        this.taxChaser.reset();
        this.scoreManager = new ScoreManager();
        this.status = new StatusManager();
        this.isGameOver = false;
    }
}