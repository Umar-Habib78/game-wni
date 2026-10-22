import { CONFIG } from '../Config.js';
import { initAssets, playSound } from '../Assets.js';
import { InputHandler } from './InputHandler.js';
import { ScoreManager } from './ScoreManager.js';
import { StatusManager } from './StatusManager.js';
import { FloatingTextManager } from './FloatingTextManager.js';
import { Player } from '../entities/Player.js';
import { ObstacleSpawner } from '../entities/ObstacleSpawner.js';
import { CoinSpawner } from '../entities/CoinSpawner.js';
import { PowerUpSpawner } from '../entities/PowerUpSpawner.js';
import { TaxChaser } from '../entities/TaxChaser.js';

export class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        
        initAssets();

        this.input = new InputHandler();
        this.scoreManager = new ScoreManager();
        this.status = new StatusManager();
        this.floatingTexts = new FloatingTextManager();
        this.player = new Player();
        this.spawner = new ObstacleSpawner();
        this.coinSpawner = new CoinSpawner();
        this.powerUpSpawner = new PowerUpSpawner();
        this.taxChaser = new TaxChaser();

        this.lastTime = 0;
        this.isGameOver = false;
        this.deathReason = '';

        window.addEventListener('keydown', (e) => {
          if (this.isGameOver && e.code === 'KeyR') {
              this.restart();
          }
          // Tekan [G] saat main untuk langsung Menyerah / Game Over instan
          if (!this.isGameOver && e.code === 'KeyG') {
              this.isGameOver = true;
              this.deathReason = 'PASRAH DENGAN KEADAAN (Memilih Menyerah Jadi WNI)';
              playSound('SFX_GAMEOVER');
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
        this.powerUpSpawner.update(dt, desilCfg.obsSpeed, this.status.currentDesil);
        this.status.update(dt);
        this.floatingTexts.update(dt);

        this.taxChaser.update(
            dt,
            () => {
                this.status.payTax(3);
                this.floatingTexts.spawn(this.player.x, this.player.y - 20, 'DENDA PAJAK 3X! 💸', '#ff5252');
                this.checkGameOver();
            },
            () => {
                this.status.showNotification('😎 LOLOS DARI DIRJEN PAJAK! (Pajak Rp 0)', 2.5);
                this.floatingTexts.spawn(this.player.x, this.player.y - 20, 'LOLOS PAJAK! 😎', '#2ed573');
            }
        );

        this.scoreManager.update(dt, this.status.currentDesil, () => {
            this.status.triggerMonthlyPayday();
            this.floatingTexts.spawn(this.player.x, this.player.y - 30, 'GAJIAN CAIR! 💰', '#2ed573');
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
                this.floatingTexts.spawn(coin.x, coin.y, `+${this.status.formatRupiah(desilCfg.coinValue)}`, '#feca57');
                playSound('SFX_COIN');
            }
        }

        // 2. Cek Ambil Power-Up (Nasi, Kopi, Healing, Cuti, Bansos)
        for (const pu of this.powerUpSpawner.powerUps) {
            if (!pu.markedForDeletion && this.isColliding(pBox, pu.getHitbox())) {
                pu.markedForDeletion = true;
                const popupText = this.status.applyPowerUp(pu.config);
                this.floatingTexts.spawn(this.player.x + 20, this.player.y - 15, popupText, pu.config.color);
            }
        }

        // 3. Cek Interaksi dengan Obstacle
        for (const obs of this.spawner.obstacles) {
            if (obs.isParried) continue;

            const oBox = obs.getHitbox();

            // A. Cek Parry pada Serangan Verbal
            if ((obs.type === 'VERBAL' || obs.type === 'WATER_JET') && this.player.isParrying && this.isColliding(parryBox, oBox)) {
                obs.deflect();
                this.player.onParrySuccess();
                this.status.healMental(CONFIG.PLAYER.PARRY_MENTAL_REWARD);
                this.status.showNotification('⚡ PARRY SEMPURNA! (Mental +5 | Cooldown Reset)', 1.5);
                this.floatingTexts.spawn(this.player.x + 30, this.player.y - 20, 'PARRY! +5 🧠', '#00d2d3');
                continue;
            }

            // B. Cek Melompati Dirjen Pajak
            if (obs.type === 'TAX_OFFICER' && !obs.taxHandled) {
                if (obs.x + obs.width < pBox.x) {
                    obs.taxHandled = true;
                    this.taxChaser.startChase();
                    this.status.showNotification('🏃‍♂️ NGEMPLANG PAJAK! Dirjen Pajak Mengejarmu! Jangan Nabrak!', 3.0);
                    this.floatingTexts.spawn(this.player.x, this.player.y - 20, 'DIKEJAR PAJAK! 🚨', '#ff5252');
                    continue;
                }
            }

            // C. Cek Tabrakan Badan Player
            if (this.isColliding(pBox, oBox)) {
                if (obs.type === 'TAX_OFFICER') {
                    if (!obs.taxHandled) {
                        obs.taxHandled = true;
                        obs.markedForDeletion = true;
                        this.status.payTax(1);
                        this.floatingTexts.spawn(this.player.x, this.player.y - 20, 'BAYAR PAJAK 🧾', '#eab543');
                    }
                } else if (!this.player.isInvulnerable()) {
                    this.status.takeDamage(obs.type);
                    this.player.triggerInvulnerability();
                    this.player.applyHitSlowdown();
                    this.taxChaser.onPlayerSlowed();

                    const dmgLabel = obs.type === 'GROUND' ? `-${desilCfg.hpDamage} ❤️` : `-${desilCfg.mentalDamage} 🧠`;
                    this.floatingTexts.spawn(this.player.x, this.player.y - 20, dmgLabel, '#ff5252');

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
                ? 'FISIK TUMBANG (Kebanyakan Lembur & Kurang Gizi)' 
                : 'KENA MENTAL (Stres Berat Menghadapi Realita WNI)';
            playSound('SFX_GAMEOVER');
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

        // Tanah & Jalanan
        this.ctx.fillStyle = '#2f3640';
        this.ctx.fillRect(0, CONFIG.GROUND_Y, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_Y);
        this.ctx.fillStyle = '#00d2d3';
        this.ctx.fillRect(0, CONFIG.GROUND_Y, CONFIG.CANVAS_WIDTH, 4);

        // Entities
        this.coinSpawner.draw(this.ctx);
        this.powerUpSpawner.draw(this.ctx);
        this.taxChaser.draw(this.ctx, this.player.x);
        this.player.draw(this.ctx);
        this.spawner.draw(this.ctx);
        this.floatingTexts.draw(this.ctx);

        // Polished HUD Tahap 4
        this.drawHUD();

        if (this.isGameOver) {
            this.drawGameOver();
        }
    }

    drawStatusBar(x, y, icon, label, value, maxValue, barColor) {
        const barWidth = 210;
        const barHeight = 20;

        this.ctx.font = 'bold 16px Courier New';
        this.ctx.fillStyle = '#ffffff';
        this.ctx.textAlign = 'left';
        this.ctx.fillText(`${icon} ${label}`, x, y - 7);

        this.ctx.fillStyle = '#1e272e';
        this.ctx.fillRect(x, y, barWidth, barHeight);

        const fillWidth = Math.max(0, (value / maxValue) * barWidth);
        this.ctx.fillStyle = barColor;
        this.ctx.fillRect(x, y, fillWidth, barHeight);

        this.ctx.strokeStyle = '#dcdde1';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(x, y, barWidth, barHeight);

        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = 'bold 13px Courier New';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(`${value} / ${maxValue}`, x + barWidth / 2, y + 15);
    }

    drawHUD() {
        // Backdrop Panel Atas agar HUD selalu terbaca jelas
        this.ctx.fillStyle = 'rgba(18, 18, 18, 0.78)';
        this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, 115);
        this.ctx.fillStyle = '#353b48';
        this.ctx.fillRect(0, 115, CONFIG.CANVAS_WIDTH, 2);

        // 1. KIRI ATAS: Bar HP & Mental Health
        this.drawStatusBar(25, 42, '❤️', 'HP Fisik', this.status.hp, CONFIG.STATUS.MAX_HP, '#ff5252');
        this.drawStatusBar(255, 42, '🧠', 'Mental Health', this.status.mentalHealth, CONFIG.STATUS.MAX_MENTAL, '#706fd3');

        

        // 2. TENGAH ATAS: Judul & Credit Dosen/Mahasiswa
        this.ctx.textAlign = 'center';
        this.ctx.fillStyle = '#feca57';
        this.ctx.font = 'bold 18px Courier New';
        this.ctx.fillText(CONFIG.CREDITS.TITLE, CONFIG.CANVAS_WIDTH / 2, 30);

        this.ctx.fillStyle = '#ced6e0';
        this.ctx.font = '11px Courier New';
        this.ctx.fillText(CONFIG.CREDITS.AUTHOR, CONFIG.CANVAS_WIDTH / 2, 48);

        // 3. KANAN ATAS: Tanggal, Saldo Rupiah, & Status Desil
        this.ctx.textAlign = 'right';
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = 'bold 22px Courier New';
        this.ctx.fillText(`📅 ${this.scoreManager.getFormattedDate()}`, CONFIG.CANVAS_WIDTH - 25, 35);

        this.ctx.fillStyle = '#2ed573';
        this.ctx.font = 'bold 22px Courier New';
        this.ctx.fillText(`💵 ${this.status.formatRupiah(this.status.rupiah)}`, CONFIG.CANVAS_WIDTH - 25, 65);

        const nextDesil = this.status.currentDesil < 10 ? CONFIG.DESIL_TABLE[this.status.currentDesil + 1].minRupiah : null;
        const targetInfo = nextDesil ? `(Target Desil ${this.status.currentDesil + 1}: ${this.status.formatRupiah(nextDesil)})` : '(DESIL PUNCAK!)';
        
        this.ctx.fillStyle = '#feca57';
        this.ctx.font = 'bold 15px Courier New';
        this.ctx.fillText(`📊 DESIL ${this.status.currentDesil} ${targetInfo}`, CONFIG.CANVAS_WIDTH - 25, 92);

        // 4. NOTIFIKASI EVENT DI TENGAH LAYAR ATAS
        if (this.status.notificationTimer > 0) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            this.ctx.fillRect(CONFIG.CANVAS_WIDTH / 2 - 360, 130, 720, 36);
            this.ctx.strokeStyle = '#feca57';
            this.ctx.lineWidth = 1.5;
            this.ctx.strokeRect(CONFIG.CANVAS_WIDTH / 2 - 360, 130, 720, 36);

            this.ctx.textAlign = 'center';
            this.ctx.fillStyle = '#feca57';
            this.ctx.font = 'bold 18px Courier New';
            this.ctx.fillText(this.status.notificationText, CONFIG.CANVAS_WIDTH / 2, 154);
        }

        // 5. FOOTER KONTROL BAWAH
        this.ctx.textAlign = 'left';
        this.ctx.fillStyle = '#ced6e0';
        this.ctx.font = '14px Courier New';
        this.ctx.fillText(`[W/Space/A]: Double Jump | [S/Down/B]: Menunduk | [F/Shift/X-Kotak]: Parry Verbal | Bertahan: ${this.scoreManager.daysPassed} Hari`, 25, 700);
    }

    drawGameOver() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
        this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

        this.ctx.textAlign = 'center';
        this.ctx.fillStyle = '#ff5252';
        this.ctx.font = 'bold 48px Courier New';
        this.ctx.fillText('GAGAL BERTAHAN HIDUP!', CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2 - 70);

        this.ctx.fillStyle = '#feca57';
        this.ctx.font = 'bold 22px Courier New';
        this.ctx.fillText(`Penyebab: ${this.deathReason}`, CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2 - 20);

        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '20px Courier New';
        this.ctx.fillText(`Tumbang pada: ${this.scoreManager.getFormattedDate()} (${this.scoreManager.daysPassed} Hari Bertahan)`, CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2 + 25);
        this.ctx.fillText(`Kasta Ekonomi Akhir: DESIL ${this.status.currentDesil} | Saldo: ${this.status.formatRupiah(this.status.rupiah)}`, CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2 + 60);
        
        this.ctx.fillStyle = '#00d2d3';
        this.ctx.font = 'bold 22px Courier New';
        this.ctx.fillText('Tekan [R] atau [Tombol Lompat Controller] untuk Mengulang Nasib', CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2 + 115);
    }

    restart() {
        this.player = new Player();
        this.spawner.reset();
        this.coinSpawner.reset();
        this.powerUpSpawner.reset();
        this.taxChaser.reset();
        this.floatingTexts.reset();
        this.scoreManager = new ScoreManager();
        this.status = new StatusManager();
        this.isGameOver = false;
    }
}