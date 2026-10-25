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
        this.spawner.update(dt, desilCfg, this.taxChaser.active, this.status);
        this.coinSpawner.update(dt, desilCfg.obsSpeed);
        this.powerUpSpawner.update(dt, desilCfg.obsSpeed, this.status, this.taxChaser.active);
        
        this.status.update(dt, () => {
            // Callback tiap 10 detik jika terkena Musibah Aset Disita
            this.floatingTexts.spawn(this.player.x, this.player.y - 25, '🏦 ASET DISITA: -Rp 500.000', '#ff5252');
            playSound('SFX_HIT');
        });
        
        this.floatingTexts.update(dt);

        this.taxChaser.update(
            dt,
            (caughtMode) => {
                if (caughtMode === 'TAX') this.status.payTax(3);
                else if (caughtMode === 'PARKIR') this.status.payParkir();
                else if (caughtMode === 'PUNGLI') this.status.payPungli(3);
                this.floatingTexts.spawn(this.player.x, this.player.y - 20, 'KETANGKEP! 💸', '#ff5252');
                this.checkGameOver();
            },
            (escapedMode) => {
                this.status.showNotification(`😎 BERHASIL KABUR DARI ${escapedMode}! (Dompet Aman)`, 2.5);
                this.floatingTexts.spawn(this.player.x, this.player.y - 20, 'LOLOS! 😎', '#2ed573');
            }
        );

        this.scoreManager.update(dt, this.status.currentDesil, () => {
            const paid = this.status.triggerMonthlyPayday();
            if (paid) {
                this.floatingTexts.spawn(this.player.x, this.player.y - 30, 'GAJIAN CAIR! 💰', '#2ed573');
            } else {
                this.floatingTexts.spawn(this.player.x, this.player.y - 30, 'GAJI Rp 0 (PHK)! 😭', '#ff5252');
            }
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

        // 1. Cek Ambil Koin Rupiah (Otomatis dikali multiplier Sengketa Tanah / Sedekah Subuh)
        for (const coin of this.coinSpawner.coins) {
            if (!coin.markedForDeletion && this.isColliding(pBox, coin.getHitbox())) {
                coin.markedForDeletion = true;
                const earned = this.status.earnRupiah(desilCfg.coinValue);
                this.floatingTexts.spawn(coin.x, coin.y, `+${this.status.formatRupiah(earned)}`, '#feca57');
                playSound('SFX_COIN');
            }
        }

        // 2. Cek Ambil Power-Up & Takdir (Plot Armor)
        for (const pu of this.powerUpSpawner.powerUps) {
            if (!pu.markedForDeletion && this.isColliding(pBox, pu.getHitbox())) {
                pu.markedForDeletion = true;
                const popupText = this.status.applyPowerUp(pu.config, this);
                this.floatingTexts.spawn(this.player.x + 20, this.player.y - 15, popupText, pu.config.color);
                this.checkGameOver();
            }
        }

        // 3. Cek Interaksi dengan Obstacle & Musibah
        for (const obs of this.spawner.obstacles) {
            if (obs.isParried) continue;

            const oBox = obs.getHitbox();

            // A. Cek Parry pada Serangan Verbal atau Semprotan Water Cannon
            if ((obs.type === 'VERBAL' || obs.type === 'WATER_JET') && this.player.isParrying && this.isColliding(parryBox, oBox)) {
                obs.deflect();
                this.player.onParrySuccess();
                this.taxChaser.onPlayerParried();
                this.status.healMental(CONFIG.PLAYER.PARRY_MENTAL_REWARD);

                // Jika punya Takdir Menang Lomba, Parry Verbal juga ngasih duit!
                if (obs.type === 'VERBAL' && this.status.verbalToMoney) {
                    const bonus = this.status.earnRupiah(desilCfg.coinValue * 3);
                    this.floatingTexts.spawn(this.player.x + 30, this.player.y - 25, `🏆 +${this.status.formatRupiah(bonus)}`, '#2ed573');
                } else {
                    this.floatingTexts.spawn(this.player.x + 30, this.player.y - 20, 'PARRY! +5 🧠', '#00d2d3');
                }
                continue;
            }

            // B. Cek Melewati Pajak / Kang Parkir / Pungli -> Mulai Kejaran!
            if (['TAX_OFFICER', 'PARKIR', 'PUNGLI'].includes(obs.type) && !obs.taxHandled) {
                if (obs.x + obs.width < pBox.x) {
                    obs.taxHandled = true;
                    const mode = obs.type === 'TAX_OFFICER' ? 'TAX' : obs.type;
                    this.taxChaser.startChase(mode);
                    this.floatingTexts.spawn(this.player.x, this.player.y - 20, `DIKEJAR ${mode}! 🚨`, '#ff5252');
                    continue;
                }
            }

            // C. Cek Tabrakan Badan Player
            if (this.isColliding(pBox, oBox)) {
                // 1) Jika punya Takdir Menang Lomba: Tabrak VERBAL otomatis kebal & jadi duit!
                if (obs.type === 'VERBAL' && this.status.verbalToMoney) {
                    obs.deflect();
                    const bonus = this.status.earnRupiah(desilCfg.coinValue * 3);
                    this.floatingTexts.spawn(this.player.x, this.player.y - 20, `🏆 VERBAL JADI DUIT! +${this.status.formatRupiah(bonus)}`, '#2ed573');
                    playSound('SFX_COIN');
                    continue;
                }

                // 2) Jika menabrak MUSIBAH (Tetap kena walau invulnerable biasa, kecuali punya Imun Doa Ortu!)
                if (obs.type === 'MUSIBAH') {
                    obs.markedForDeletion = true;
                    if (this.status.isImmune()) {
                        this.floatingTexts.spawn(this.player.x, this.player.y - 20, '🤲 DITOLAK DOA ORTU!', '#ffffff');
                    } else {
                        this.status.applyMusibah(obs.musibahConfig);
                        this.floatingTexts.spawn(this.player.x, this.player.y - 25, `⚠️ TURUN KE DESIL ${this.status.currentDesil}!`, '#ff5252');
                        this.checkGameOver();
                    }
                    continue;
                }

                // 3) Jika menabrak Pajak / Pungli / Kang Parkir
                if (obs.type === 'TAX_OFFICER' || obs.type === 'PUNGLI') {
                    if (!obs.taxHandled) {
                        obs.taxHandled = true;
                        obs.markedForDeletion = true;
                        if (obs.type === 'TAX_OFFICER') this.status.payTax(1);
                        else this.status.payPungli(1);
                    }
                } else if (obs.type === 'PARKIR') {
                    if (!obs.taxHandled) {
                        obs.taxHandled = true;
                        obs.markedForDeletion = true;
                        this.taxChaser.startChase('PARKIR');
                        this.status.showNotification('📢 "PRITTT! PARKIR BOS!" Jangan keseringan Parry!', 3.0);
                    }
                } else if (!this.player.isInvulnerable()) {
                    // 4) Obstacle Reguler (Cek Imun Doa Ortu terlebih dahulu)
                    if (this.status.isImmune()) {
                        obs.markedForDeletion = true;
                        this.floatingTexts.spawn(this.player.x, this.player.y - 20, '🤲 IMUN DOA ORTU!', '#ffffff');
                        continue;
                    }

                    this.status.takeDamage(obs.type);
                    this.player.triggerInvulnerability();
                    this.player.applyHitSlowdown();
                    this.taxChaser.onPlayerSlowed();

                    const dmgLabel = obs.type === 'VERBAL' ? `-${desilCfg.mentalDamage} 🧠` : `-${desilCfg.hpDamage} ❤️`;
                    this.floatingTexts.spawn(this.player.x, this.player.y - 20, dmgLabel, '#ff5252');

                    this.checkGameOver();
                    break;
                }
            }
        }
    }

    checkGameOver() {
        // Memeriksa apakah mati atau diselamatkan oleh Revive Doa Orang Tua
        if (this.status.checkDeathOrRevive()) {
            this.isGameOver = true;
            this.deathReason = this.status.hp <= 0 
                ? 'FISIK TUMBANG (Kebanyakan Beban Hidup & Kurang Gizi)' 
                : 'KENA MENTAL (Stres Berat Menghadapi Realita WNI)';
            playSound('SFX_GAMEOVER');
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

        this.ctx.fillStyle = '#2f3640';
        this.ctx.fillRect(0, CONFIG.GROUND_Y, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_Y);
        this.ctx.fillStyle = '#00d2d3';
        this.ctx.fillRect(0, CONFIG.GROUND_Y, CONFIG.CANVAS_WIDTH, 4);

        this.coinSpawner.draw(this.ctx);
        this.powerUpSpawner.draw(this.ctx);
        this.taxChaser.draw(this.ctx, this.player.x);
        this.player.draw(this.ctx);
        this.spawner.draw(this.ctx);
        this.floatingTexts.draw(this.ctx);

        // Aura Putih Emas di sekitar Player jika sedang Imun Doa Orang Tua
        if (this.status.isImmune()) {
            this.ctx.strokeStyle = '#ffffff';
            this.ctx.lineWidth = 3;
            this.ctx.strokeRect(this.player.x - 6, this.player.y - 6, this.player.width + 12, this.player.height + 12);
        }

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
        this.ctx.fillStyle = 'rgba(18, 18, 18, 0.82)';
        this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, 115);
        this.ctx.fillStyle = '#353b48';
        this.ctx.fillRect(0, 115, CONFIG.CANVAS_WIDTH, 2);

        // Bar HP & Mental dengan Max Dinamis (bisa berkurang karena Musibah atau 2x lipat karena Sedekah Subuh)
        this.drawStatusBar(25, 42, '❤️', 'HP Fisik', this.status.hp, this.status.maxHp, '#ff5252');
        this.drawStatusBar(255, 42, '🧠', 'Mental Health', this.status.mentalHealth, this.status.maxMental, '#706fd3');

        // Indikator Efek Permanen Musibah & Takdir yang Sedang Aktif
        const badges = [];
        if (this.status.hasRevive) badges.push('🤲Revive(1x)');
        if (this.status.immuneTimer > 0) badges.push(`🛡️Imun(${Math.ceil(this.status.immuneTimer)}s)`);
        if (this.status.noObstacleTimer > 0) badges.push(`✨BebasObs(${Math.ceil(this.status.noObstacleTimer)}s)`);
        if (this.status.verbalToMoney) badges.push('🏆Verbal=Duit');
        if (this.status.sedekahSubuhDone) badges.push('✨Sedekah(2x)');
        if (this.status.isPHK) badges.push('📦PHK(Gaji=0)');
        else if (this.status.salaryMultiplier > 1) badges.push(`👔Gaji(${this.status.salaryMultiplier}x)`);
        if (this.status.sengketaTanah) badges.push('📜Sengketa(-50%Uang)');
        if (this.status.asetDisita) badges.push('🏦Sita(-500k/10s)');
        if (this.status.ayahMeninggal && this.status.ibuMeninggal) badges.push('🪦YatimPiatu(NoDoaOrtu)');

        this.ctx.textAlign = 'left';
        this.ctx.fillStyle = '#feca57';
        this.ctx.font = 'bold 12px Courier New';
        this.ctx.fillText(`Status Aktif: ${badges.length > 0 ? badges.join(' | ') : 'Normal (Belum Ada Musibah/Takdir)'}`, 25, 92);

        // Tengah Atas: Judul & Credit
        this.ctx.textAlign = 'center';
        this.ctx.fillStyle = '#feca57';
        this.ctx.font = 'bold 18px Courier New';
        this.ctx.fillText(CONFIG.CREDITS.TITLE, CONFIG.CANVAS_WIDTH / 2, 30);

        this.ctx.fillStyle = '#ced6e0';
        this.ctx.font = '11px Courier New';
        this.ctx.fillText(CONFIG.CREDITS.AUTHOR, CONFIG.CANVAS_WIDTH / 2, 48);

        // Kanan Atas: Tanggal, Uang, Desil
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

        if (this.status.notificationTimer > 0) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
            this.ctx.fillRect(CONFIG.CANVAS_WIDTH / 2 - 430, 125, 860, 36);
            this.ctx.strokeStyle = '#feca57';
            this.ctx.lineWidth = 1.5;
            this.ctx.strokeRect(CONFIG.CANVAS_WIDTH / 2 - 430, 125, 860, 36);

            this.ctx.textAlign = 'center';
            this.ctx.fillStyle = '#feca57';
            this.ctx.font = 'bold 16px Courier New';
            this.ctx.fillText(this.status.notificationText, CONFIG.CANVAS_WIDTH / 2, 149);
        }

        this.ctx.textAlign = 'left';
        this.ctx.fillStyle = '#ced6e0';
        this.ctx.font = '14px Courier New';
        this.ctx.fillText(`[W/Space]: Double Jump | [S/Down]: Menunduk | [F/Shift]: Parry | [G]: Pasrah | Hari: ${this.scoreManager.daysPassed}`, 25, 700);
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