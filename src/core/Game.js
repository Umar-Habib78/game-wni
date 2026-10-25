import { CONFIG } from '../Config.js';
import { initAssets, playSound } from '../Assets.js';
import { InputHandler } from './InputHandler.js';
import { ScoreManager } from './ScoreManager.js';
import { StatusManager } from './StatusManager.js';
import { StageManager } from './StageManager.js';
import { FloatingTextManager } from './FloatingTextManager.js';
import { MenuManager } from './MenuManager.js';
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

        this.selectedAvatar = CONFIG.AVATARS[0];
        this.isPausedInMenu = true;

        this.input = new InputHandler();
        this.scoreManager = new ScoreManager();
        this.status = new StatusManager(this.selectedAvatar);
        this.stageManager = new StageManager();
        this.floatingTexts = new FloatingTextManager();
        this.player = new Player();
        this.spawner = new ObstacleSpawner();
        this.coinSpawner = new CoinSpawner();
        this.powerUpSpawner = new PowerUpSpawner();
        this.taxChaser = new TaxChaser();

        this.menuManager = new MenuManager(this);

        this.lastTime = 0;
        this.isGameOver = false;
        this.deathReason = '';

        window.addEventListener('keydown', (e) => {
            if (this.isPausedInMenu) return;

            if (this.isGameOver && e.code === 'KeyR') {
                this.startNewRun(this.selectedAvatar);
            }
            if (this.isGameOver && e.code === 'KeyM') {
                this.menuManager.showMenu();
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

    startNewRun(avatarConfig = this.selectedAvatar) {
        this.selectedAvatar = avatarConfig;
        this.player = new Player();
        CONFIG.PLAYER.COLOR = avatarConfig.color;
        this.spawner.reset();
        this.coinSpawner.reset();
        this.powerUpSpawner.reset();
        this.taxChaser.reset();
        this.floatingTexts.reset();
        this.scoreManager = new ScoreManager();
        this.status = new StatusManager(avatarConfig);
        this.stageManager.initForDesil(avatarConfig.desil);
        this.isGameOver = false;
        this.isPausedInMenu = false;
    }

    gameLoop(timestamp) {
        let dt = (timestamp - this.lastTime) / 1000;
        this.lastTime = timestamp;
        if (dt > 0.1) dt = 0.1;

        if (!this.isPausedInMenu) {
            this.update(dt);
        }
        this.draw();

        requestAnimationFrame((ts) => this.gameLoop(ts));
    }

    update(dt) {
        this.input.update();

        if (this.isGameOver) {
            if (this.input.consumeJump()) {
                this.startNewRun(this.selectedAvatar);
            }
            return;
        }

        const prevDesil = this.status.currentDesil;
        const desilCfg = this.status.getDesilConfig();
        const zoneCfg = this.stageManager.getZoneConfig();
        const effectiveSpeed = desilCfg.obsSpeed * zoneCfg.speedMult;

        this.player.update(dt, this.input);
        this.stageManager.update(dt, desilCfg.obsSpeed, this.status, this.floatingTexts, this.player, () => this.checkGameOver());
        this.spawner.update(dt, desilCfg, this.taxChaser.active, this.status, zoneCfg);
        this.coinSpawner.update(dt, effectiveSpeed, zoneCfg.coinRateMult);
        this.powerUpSpawner.update(dt, effectiveSpeed, this.status, this.taxChaser.active);
        
        this.status.update(dt, () => {
            this.spawnFloatingText(this.player.x, this.player.y - 25, '🏦 ASET DISITA: -Rp 500.000', '#ff5252');
            playSound('SFX_HIT');
        });
        
        this.floatingTexts.update(dt);

        this.taxChaser.update(
            dt,
            (caughtMode) => {
                if (caughtMode === 'POLICE') {
                    this.isGameOver = true;
                    this.deathReason = '⛓️ DIPENJARA POLISI! (Tertangkap Saat Bintang 5)';
                    playSound('SFX_GAMEOVER');
                    return;
                }
                if (caughtMode === 'TAX') this.status.payTax(3);
                else if (caughtMode === 'PARKIR') this.status.payParkir();
                else if (caughtMode === 'PUNGLI') this.status.payPungli(3);
                this.spawnFloatingText(this.player.x, this.player.y - 20, 'KETANGKEP! 💸', '#ff5252');
                this.checkGameOver();
            },
            (escapedMode) => {
                if (escapedMode === 'POLICE') {
                    this.status.resetStars();
                    this.status.showNotification('😎 LOLOS DARI KEJARAN POLISI! Status Buronan Bersih (0 ⭐)!', 3.5);
                    this.spawnFloatingText(this.player.x, this.player.y - 20, 'LOLOS POLISI! ⭐0', '#2ed573');
                } else {
                    this.status.showNotification(`😎 BERHASIL KABUR DARI ${escapedMode}! (Dompet Aman)`, 2.5);
                    this.spawnFloatingText(this.player.x, this.player.y - 20, 'LOLOS! 😎', '#2ed573');
                }
            }
        );

        // Update Kalender & Trigger Pergantian Bulan (Gajian + Rotasi Zona Tempat Opsi C)
        this.scoreManager.update(dt, this.status.currentDesil, () => {
            const paid = this.status.triggerMonthlyPayday();
            if (paid) {
                this.spawnFloatingText(this.player.x, this.player.y - 30, 'GAJIAN CAIR! 💰', '#2ed573');
            } else {
                this.spawnFloatingText(this.player.x, this.player.y - 30, 'GAJI Rp 0 (PHK)! 😭', '#ff5252');
            }
            this.stageManager.onNewMonth(this.status.currentDesil, this.status, this.floatingTexts, this.player);
        });

        this.checkCollisions(desilCfg);

        // Jika Desil berubah (naik karena Uang/Bansos atau turun karena Musibah), trigger pindah Zona Tempat!
        if (this.status.currentDesil !== prevDesil) {
            this.stageManager.onDesilChanged(this.status.currentDesil, this.status, this.floatingTexts, this.player);
        }
    }

    spawnFloatingText(x, y, text, color) {
        if (CONFIG.SETTINGS.showFloatingText) {
            this.floatingTexts.spawn(x, y, text, color);
        }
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

        for (const coin of this.coinSpawner.coins) {
            if (!coin.markedForDeletion && this.isColliding(pBox, coin.getHitbox())) {
                coin.markedForDeletion = true;
                const earned = this.status.earnRupiah(desilCfg.coinValue);
                this.spawnFloatingText(coin.x, coin.y, `+${this.status.formatRupiah(earned)}`, '#feca57');
                playSound('SFX_COIN');
            }
        }

        for (const pu of this.powerUpSpawner.powerUps) {
            if (!pu.markedForDeletion && this.isColliding(pBox, pu.getHitbox())) {
                pu.markedForDeletion = true;
                const popupText = this.status.applyPowerUp(pu.config, this);
                this.spawnFloatingText(this.player.x + 20, this.player.y - 15, popupText, pu.config.color);
                this.checkGameOver();
            }
        }

        for (const obs of this.spawner.obstacles) {
            if (obs.isParried) continue;

            const oBox = obs.getHitbox();

            if ((obs.type === 'VERBAL' || obs.type === 'WATER_JET') && this.player.isParrying && this.isColliding(parryBox, oBox)) {
                obs.deflect();
                this.player.onParrySuccess();
                this.taxChaser.onPlayerParried();
                this.status.healMental(CONFIG.PLAYER.PARRY_MENTAL_REWARD);

                if (obs.type === 'VERBAL' && this.status.verbalToMoney) {
                    const bonus = this.status.earnRupiah(desilCfg.coinValue * 3);
                    this.spawnFloatingText(this.player.x + 30, this.player.y - 25, `🏆 +${this.status.formatRupiah(bonus)}`, '#2ed573');
                } else {
                    this.spawnFloatingText(this.player.x + 30, this.player.y - 20, 'PARRY! +5 🧠', '#00d2d3');
                }
                continue;
            }

            if (['TAX_OFFICER', 'PARKIR', 'PUNGLI'].includes(obs.type) && !obs.taxHandled) {
                if (obs.x + obs.width < pBox.x) {
                    obs.taxHandled = true;
                    if (obs.type === 'TAX_OFFICER') {
                        const reached5 = this.status.addStar(1, 'Ngemplang Pajak!');
                        if (reached5) {
                            this.taxChaser.startChase('POLICE');
                            this.spawnFloatingText(this.player.x, this.player.y - 25, '⭐⭐⭐⭐⭐ POLISI MENGEJAR!', '#ff3f34');
                        } else {
                            this.taxChaser.startChase('TAX');
                            this.spawnFloatingText(this.player.x, this.player.y - 20, `DIKEJAR PAJAK! (+1 ⭐)`, '#ff5252');
                        }
                    } else {
                        this.taxChaser.startChase(obs.type);
                        this.spawnFloatingText(this.player.x, this.player.y - 20, `DIKEJAR ${obs.type}! 🚨`, '#ff5252');
                    }
                    continue;
                }
            }

            if (this.isColliding(pBox, oBox)) {
                if (obs.type === 'VERBAL' && this.status.verbalToMoney) {
                    obs.deflect();
                    const bonus = this.status.earnRupiah(desilCfg.coinValue * 3);
                    this.spawnFloatingText(this.player.x, this.player.y - 20, `🏆 +${this.status.formatRupiah(bonus)}`, '#2ed573');
                    playSound('SFX_COIN');
                    continue;
                }

                if (obs.type === 'MUSIBAH') {
                    obs.markedForDeletion = true;
                    if (this.status.isImmune()) {
                        this.spawnFloatingText(this.player.x, this.player.y - 20, '🤲 DITOLAK DOA ORTU!', '#ffffff');
                    } else {
                        this.status.applyMusibah(obs.musibahConfig);
                        this.spawnFloatingText(this.player.x, this.player.y - 25, `⚠️ TURUN KE DESIL ${this.status.currentDesil}!`, '#ff5252');
                        this.checkGameOver();
                    }
                    continue;
                }

                if (obs.type === 'TAX_OFFICER' || obs.type === 'PUNGLI') {
                    if (!obs.taxHandled) {
                        obs.taxHandled = true;
                        obs.markedForDeletion = true;
                        if (obs.type === 'TAX_OFFICER') {
                            this.status.payTax(1);
                            this.spawnFloatingText(this.player.x, this.player.y - 20, 'BAYAR PAJAK (-1 ⭐)', '#2ed573');
                        } else {
                            this.status.payPungli(1);
                        }
                    }
                } else if (obs.type === 'PARKIR') {
                    if (!obs.taxHandled) {
                        obs.taxHandled = true;
                        obs.markedForDeletion = true;
                        this.taxChaser.startChase('PARKIR');
                        this.status.showNotification('📢 "PRITTT! PARKIR BOS!" Jangan keseringan Parry!', 3.0);
                    }
                } else if (!this.player.isInvulnerable()) {
                    if (this.status.isImmune()) {
                        obs.markedForDeletion = true;
                        this.spawnFloatingText(this.player.x, this.player.y - 20, '🤲 IMUN DOA ORTU!', '#ffffff');
                        continue;
                    }

                    this.status.takeDamage(obs.type);
                    this.player.triggerInvulnerability();
                    this.player.applyHitSlowdown();
                    this.taxChaser.onPlayerSlowed();

                    const dmgLabel = obs.type === 'VERBAL' ? `-${desilCfg.mentalDamage} 🧠` : `-${desilCfg.hpDamage} ❤️`;
                    this.spawnFloatingText(this.player.x, this.player.y - 20, dmgLabel, '#ff5252');

                    this.checkGameOver();
                    break;
                }
            }
        }
    }

    checkGameOver() {
        if (this.status.checkDeathOrRevive()) {
            this.isGameOver = true;
            this.deathReason = this.status.hp <= 0 
                ? 'FISIK TUMBANG (Kebanyakan Beban Hidup / ISPA Polusi)' 
                : 'KENA MENTAL (Stres Berat Menghadapi Realita & Macet WNI)';
            playSound('SFX_GAMEOVER');
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

        // 1. Gambar Background & Jalanan sesuai Zona Tempat Aktif
        this.stageManager.drawBackground(this.ctx);

        // 2. Gambar Entities
        this.coinSpawner.draw(this.ctx);
        this.powerUpSpawner.draw(this.ctx);
        this.taxChaser.draw(this.ctx, this.player.x);
        this.player.draw(this.ctx);
        this.spawner.draw(this.ctx);

        // 3. Gambar Kabut Asap (Jika sedang di Zona 3: Kabut Asap)
        this.stageManager.drawForegroundOverlay(this.ctx);

        this.floatingTexts.draw(this.ctx);

        if (CONFIG.SETTINGS.showHitbox) {
            const pBox = this.player.getHitbox();
            this.ctx.strokeStyle = '#2ed573';
            this.ctx.lineWidth = 1;
            this.ctx.strokeRect(pBox.x, pBox.y, pBox.width, pBox.height);
        }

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
        const zCfg = this.stageManager.getZoneConfig();

        this.ctx.fillStyle = 'rgba(18, 18, 18, 0.85)';
        this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, 118);
        this.ctx.fillStyle = '#353b48';
        this.ctx.fillRect(0, 118, CONFIG.CANVAS_WIDTH, 2);

        this.drawStatusBar(25, 42, '❤️', 'HP Fisik', this.status.hp, this.status.maxHp, '#ff5252');
        this.drawStatusBar(255, 42, '🧠', 'Mental Health', this.status.mentalHealth, this.status.maxMental, '#706fd3');

        const badges = [];
        if (this.status.hasRevive) badges.push('🤲Revive');
        if (this.status.immuneTimer > 0) badges.push(`🛡️Imun(${Math.ceil(this.status.immuneTimer)}s)`);
        if (this.status.noObstacleTimer > 0) badges.push(`✨BebasObs(${Math.ceil(this.status.noObstacleTimer)}s)`);
        if (this.status.verbalToMoney) badges.push('🏆Verbal=Duit');
        if (this.status.sedekahSubuhDone) badges.push('✨Sedekah(2x)');
        if (this.status.isPHK) badges.push('📦PHK');
        if (this.status.sengketaTanah) badges.push('📜Sengketa(-50%)');
        if (this.status.asetDisita) badges.push('🏦Sita(-500k/10s)');

        this.ctx.textAlign = 'left';
        this.ctx.fillStyle = '#feca57';
        this.ctx.font = 'bold 12px Courier New';
        this.ctx.fillText(`Avatar: ${this.selectedAvatar.name} | Efek: ${badges.length > 0 ? badges.join(' ') : 'Normal'}`, 25, 92);

        // Tengah Atas: Judul, Credit, Bintang Polisi, & Nama Zona Tempat
        this.ctx.textAlign = 'center';
        this.ctx.fillStyle = '#feca57';
        this.ctx.font = 'bold 18px Courier New';
        this.ctx.fillText(CONFIG.CREDITS.TITLE, CONFIG.CANVAS_WIDTH / 2, 26);

        this.ctx.fillStyle = '#ced6e0';
        this.ctx.font = '11px Courier New';
        this.ctx.fillText(CONFIG.CREDITS.AUTHOR, CONFIG.CANVAS_WIDTH / 2, 42);

        this.ctx.fillStyle = this.status.stars >= 4 ? '#ff5252' : '#feca57';
        this.ctx.font = 'bold 17px Courier New';
        this.ctx.fillText(`Wanted: ${this.status.getStarString()}`, CONFIG.CANVAS_WIDTH / 2, 68);

        this.ctx.fillStyle = '#00d2d3';
        this.ctx.font = 'bold 13px Courier New';
        this.ctx.fillText(`🗺️ Lokasi: ${zCfg.name}`, CONFIG.CANVAS_WIDTH / 2, 92);

        // Kanan Atas: Tanggal, Uang, Desil
        this.ctx.textAlign = 'right';
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = 'bold 22px Courier New';
        this.ctx.fillText(`📅 ${this.scoreManager.getFormattedDate()}`, CONFIG.CANVAS_WIDTH - 25, 35);

        this.ctx.fillStyle = '#2ed573';
        this.ctx.font = 'bold 22px Courier New';
        this.ctx.fillText(`💵 ${this.status.formatRupiah(this.status.rupiah)}`, CONFIG.CANVAS_WIDTH - 25, 65);

        const nextDesil = this.status.currentDesil < 10 ? CONFIG.DESIL_TABLE[this.status.currentDesil + 1].minRupiah : null;
        const targetInfo = nextDesil ? `(Target D${this.status.currentDesil + 1}: ${this.status.formatRupiah(nextDesil)})` : '(PUNCAK!)';
        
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
            this.ctx.font = 'bold 15px Courier New';
            this.ctx.fillText(this.status.notificationText, CONFIG.CANVAS_WIDTH / 2, 148);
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
        this.ctx.fillText(`Avatar: ${this.selectedAvatar.name} | Kasta Akhir: DESIL ${this.status.currentDesil} | Saldo: ${this.status.formatRupiah(this.status.rupiah)}`, CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2 + 60);
        
        this.ctx.fillStyle = '#00d2d3';
        this.ctx.font = 'bold 20px Courier New';
        this.ctx.fillText('Tekan [R]: Main Lagi | Tekan [M]: Kembali ke Home Menu & Ganti Avatar', CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2 + 115);
    }
}