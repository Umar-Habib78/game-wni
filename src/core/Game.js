import { CONFIG } from '../Config.js';
import { initAssets, playSound, startBGM, stopBGM } from '../Assets.js';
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
        this.player = new Player(this.selectedAvatar.id);
        this.spawner = new ObstacleSpawner();
        this.coinSpawner = new CoinSpawner();
        this.powerUpSpawner = new PowerUpSpawner();
        this.taxChaser = new TaxChaser();

        this.menuManager = new MenuManager(this);

        this.lastTime = 0;
        this.isGameOver = false;
        this.activeEnding = null;
        this.deathReason = '';

        // Efek dramatis (Screen Shake, Flash Layar, & Animasi Game Over)
        this.shakeTimer = 0;
        this.shakeDuration = 0.25;
        this.shakeIntensity = 0;
        this.flashAlpha = 0;
        this.flashColor = '#ff3f34';
        this.gameOverTimer = 0;

        window.addEventListener('keydown', (e) => {
            if (this.isPausedInMenu) return;

            if ((this.isGameOver || this.activeEnding) && e.code === 'KeyR') {
                this.startNewRun(this.selectedAvatar);
            }
            if ((this.isGameOver || this.activeEnding) && e.code === 'KeyM') {
                stopBGM();
                this.menuManager.showMenu();
            }
            if (!this.isGameOver && !this.activeEnding && e.code === 'KeyP') {
                const d = this.status.currentDesil;
                const quote = CONFIG.SURRENDER_QUOTES[d] || 'Memilih Pasrah Menghadapi Realita WNI';
                this.triggerGameOver(quote);
            }

            if (!this.isGameOver && !this.activeEnding) {
                if (e.code === 'Digit1') {
                    this.activeEnding = CONFIG.ENDINGS.TYPES.ENDING_1;
                    stopBGM();
                    playSound('SFX_TAKDIR');
                } else if (e.code === 'Digit2') {
                    this.activeEnding = CONFIG.ENDINGS.TYPES.ENDING_2;
                    stopBGM();
                    playSound('SFX_TAKDIR');
                } else if (e.code === 'Digit3') {
                    this.activeEnding = CONFIG.ENDINGS.TYPES.ENDING_3;
                    stopBGM();
                    playSound('SFX_TAKDIR');
                }
            }
        });
    }

    triggerScreenShake(intensity = 10, duration = 0.22) {
        this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
        this.shakeDuration = Math.max(this.shakeDuration, duration);
        this.shakeTimer = Math.max(this.shakeTimer, duration);
    }

    triggerFlash(color = '#ff3f34', alpha = 0.35) {
        this.flashColor = color;
        this.flashAlpha = Math.max(this.flashAlpha, alpha);
    }

    triggerGameOver(reason) {
        if (this.isGameOver) return;
        this.isGameOver = true;
        this.deathReason = reason;
        this.gameOverTimer = 0;
        this.triggerScreenShake(18, 0.48);
        this.triggerFlash('#ff2e2e', 0.65);
        stopBGM();
        playSound('SFX_GAMEOVER');
    }

    start() {
        requestAnimationFrame((timestamp) => this.gameLoop(timestamp));
    }

    startNewRun(avatarConfig = this.selectedAvatar) {
        this.selectedAvatar = avatarConfig;
        this.player = new Player(avatarConfig.id);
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
        this.activeEnding = null;
        this.isPausedInMenu = false;
        this.shakeTimer = 0;
        this.flashAlpha = 0;
        this.gameOverTimer = 0;
        startBGM();
    }

    gameLoop(timestamp) {
        let dt = (timestamp - this.lastTime) / 1000;
        this.lastTime = timestamp;
        if (dt > 0.1 || dt < 0 || Number.isNaN(dt)) dt = 0.016;

        if (!this.isPausedInMenu) {
            this.update(dt);
        }
        this.draw();

        requestAnimationFrame((ts) => this.gameLoop(ts));
    }

    update(dt) {
        this.input.update();

        // Update efek visual kamera (tetap jalan meski sudah Game Over)
        if (this.shakeTimer > 0) {
            this.shakeTimer = Math.max(0, this.shakeTimer - dt);
            if (this.shakeTimer === 0) this.shakeIntensity = 0;
        }
        if (this.flashAlpha > 0) {
            this.flashAlpha = Math.max(0, this.flashAlpha - dt * 1.9);
        }

        if (this.isGameOver || this.activeEnding) {
            this.gameOverTimer += dt;
            // Jeda 0.8 detik agar tidak kepencet restart tanpa sengaja saat sedang melompat
            if (this.gameOverTimer > 0.8 && this.input.consumeJump()) {
                this.startNewRun(this.selectedAvatar);
            } else {
                this.input.consumeJump();
            }
            return;
        }

        const prevDesil = this.status.currentDesil;
        const desilCfg = this.status.getDesilConfig();
        const zoneCfg = this.stageManager.getZoneConfig();
        const speedMod = this.status.getPlayerSpeedMultiplier();
        const zoneSpeedMult = (zoneCfg.id === 'ZONA_2' && this.status.avatar.ignoreMacet) ? 1.0 : zoneCfg.speedMult;
        const effectiveSpeed = desilCfg.obsSpeed * zoneSpeedMult * speedMod;

        this.player.update(dt, this.input, effectiveSpeed);
        
        this.stageManager.update(dt, desilCfg.obsSpeed * speedMod, this.status, this.floatingTexts, this.player, () => {
            this.checkGameOver();
        });

        this.spawner.update(dt, desilCfg, this.taxChaser.active, this.status, zoneCfg);

        if (this.status.hpRusak) {
            this.coinSpawner.coins = [];
        } else {
            this.coinSpawner.update(dt, effectiveSpeed, zoneCfg.coinRateMult);
        }

        this.powerUpSpawner.update(dt, effectiveSpeed, this.status, this.taxChaser.active, this.stageManager.currentZoneKey);
        
        this.status.update(dt, {
            onAsetDisita: () => {
                this.spawnFloatingText(this.player.x, this.player.y - 25, '🏦 ASET DISITA: -Rp 500.000', '#ff5252');
                this.triggerScreenShake(6, 0.16);
                playSound('SFX_HIT');
            },
            onJudolTick: (penalty) => {
                this.spawnFloatingText(this.player.x, this.player.y - 40, `🎰 JUDOL: -${this.status.formatRupiah(penalty)}`, '#a55eea');
                playSound('SFX_HIT');
            },
            onDamkarDrain: () => {
                this.spawnFloatingText(this.player.x, this.player.y - 30, '🚒 EVAKUASI: -10 ❤️ | -10 🧠', '#ff7f50');
                playSound('SFX_HIT');
            },
            onTickDamage: () => {
                this.checkGameOver();
            }
        });
        
        this.floatingTexts.update(dt);

        if (this.status.damkarRescueTimer <= 0) {
            this.taxChaser.update(
                dt,
                (caughtMode) => {
                    if (caughtMode === 'POLICE') {
                        if (this.status.avatar.immuneChasers) {
                            this.taxChaser.reset();
                            return;
                        }
                        this.triggerGameOver('⛓️ DIPENJARA POLISI! (Tertangkap Saat Status Buronan Bintang 5)');
                        return;
                    }
                    if (caughtMode === 'TAX') this.status.payTax(3);
                    else if (caughtMode === 'PARKIR') this.status.payParkir();
                    else if (caughtMode === 'PUNGLI') this.status.payPungli(3);
                    this.triggerScreenShake(10, 0.25);
                    this.triggerFlash('#ff5252', 0.35);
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
        }

        this.scoreManager.update(dt, this.status.currentDesil, () => {
            const currentMonth = this.scoreManager.currentDate.getMonth();
            const currentZoneId = this.stageManager.currentZoneKey;
            const paid = this.status.triggerMonthlyPayday(currentMonth, currentZoneId, () => {
                this.spawner.triggerArisanBarrage(desilCfg.obsSpeed);
            });
            if (paid) {
                this.spawnFloatingText(this.player.x, this.player.y - 30, 'GAJIAN CAIR! 💰', '#2ed573');
            }
            this.stageManager.onNewMonth(this.status.currentDesil, this.status, this.floatingTexts, this.player);
        });

        this.checkCollisions(desilCfg);

        if (this.status.currentDesil !== prevDesil) {
            this.stageManager.onDesilChanged(this.status.currentDesil, this.status, this.floatingTexts, this.player);
        }

        const triggeredEnding = this.status.checkEndingCondition();
        if (triggeredEnding) {
            this.activeEnding = triggeredEnding;
            stopBGM();
            playSound('SFX_TAKDIR');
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

        if (!this.status.hpRusak) {
            for (const coin of this.coinSpawner.coins) {
                if (!coin.markedForDeletion && this.isColliding(pBox, coin.getHitbox())) {
                    coin.markedForDeletion = true;
                    const earned = this.status.earnRupiah(desilCfg.coinValue);
                    this.spawnFloatingText(coin.x, coin.y, `+${this.status.formatRupiah(earned)}`, '#feca57');
                    playSound('SFX_COIN');
                }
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
                this.triggerScreenShake(4, 0.1);
                this.triggerFlash('#00d2d3', 0.18);

                const mhReward = (obs.type === 'VERBAL' && this.status.avatar.parryMentalReward)
                    ? this.status.avatar.parryMentalReward
                    : CONFIG.PLAYER.PARRY_MENTAL_REWARD;
                this.status.healMental(mhReward);

                if (obs.type === 'VERBAL') {
                    this.status.verbalParryTotal++;
                }

                if (obs.type === 'WATER_JET') {
                    this.status.waterParryCount++;
                    if (this.status.waterParryCount >= 3) {
                        this.status.waterParryCount = 0;
                        const reached5 = this.status.addStar(1, 'Melawan Water Cannon Saat Demo!');
                        if (reached5) this.taxChaser.startChase('POLICE');
                    }
                }

                if (obs.type === 'VERBAL' && (this.status.verbalToMoney || this.status.avatar.parryVerbalCash)) {
                    const bonus = this.status.earnRupiah(desilCfg.coinValue * 3);
                    this.spawnFloatingText(this.player.x + 30, this.player.y - 25, `🗣️ +${this.status.formatRupiah(bonus)} (+${mhReward}🧠)`, '#2ed573');
                } else {
                    this.spawnFloatingText(this.player.x + 30, this.player.y - 20, `PARRY! +${mhReward} 🧠`, '#00d2d3');
                }
                continue;
            }

            if (['TAX_OFFICER', 'PARKIR', 'PUNGLI'].includes(obs.type) && !obs.taxHandled) {
                if (obs.x + obs.width < pBox.x) {
                    obs.taxHandled = true;
                    if (this.status.avatar.immuneChasers) continue;

                    if (obs.type === 'TAX_OFFICER' || obs.type === 'PUNGLI') {
                        const reason = obs.type === 'TAX_OFFICER' ? 'Ngemplang Pajak!' : 'Kabur dari Pungli!';
                        const mode = obs.type === 'TAX_OFFICER' ? 'TAX' : 'PUNGLI';
                        const reached5 = this.status.addStar(1, reason);
                        if (reached5) {
                            this.taxChaser.startChase('POLICE');
                            this.spawnFloatingText(this.player.x, this.player.y - 25, '⭐⭐⭐⭐⭐ POLISI MENGEJAR!', '#ff3f34');
                        } else {
                            this.taxChaser.startChase(mode);
                            this.spawnFloatingText(this.player.x, this.player.y - 20, `DIKEJAR ${mode}! (+1 ⭐)`, '#ff5252');
                        }
                    } else {
                        this.taxChaser.startChase('PARKIR');
                        this.spawnFloatingText(this.player.x, this.player.y - 20, `DIKEJAR PARKIR! 🚨`, '#ff5252');
                    }
                    continue;
                }
            }

            if (this.isColliding(pBox, oBox)) {
                if (obs.type === 'DAMKAR_EVAC') {
                    obs.markedForDeletion = true;
                    this.status.startDamkarEvacuation(obs.label);
                    continue;
                }

                if (obs.type === 'VERBAL' && (this.status.verbalToMoney || this.status.avatar.immuneVerbal)) {
                    obs.deflect();
                    if (this.status.verbalToMoney && !this.status.avatar.noTakdir) {
                        const bonus = this.status.earnRupiah(desilCfg.coinValue * 3);
                        this.spawnFloatingText(this.player.x, this.player.y - 20, `🗣️ +${this.status.formatRupiah(bonus)}`, '#2ed573');
                    } else {
                        this.spawnFloatingText(this.player.x, this.player.y - 20, '😎 KEBAL VERBAL!', '#00d2d3');
                    }
                    playSound('SFX_COIN');
                    continue;
                }

                if (obs.type === 'MUSIBAH') {
                    obs.markedForDeletion = true;
                    if (this.status.isImmune()) {
                        this.spawnFloatingText(this.player.x, this.player.y - 20, '🤲 DITOLAK DOA ORTU!', '#ffffff');
                    } else {
                        this.status.applyMusibah(obs.musibahConfig, this);
                        this.triggerScreenShake(12, 0.3);
                        this.triggerFlash('#a55eea', 0.35);
                        this.spawnFloatingText(this.player.x, this.player.y - 25, `${obs.musibahConfig.icon} MUSIBAH!`, '#ff5252');
                        this.checkGameOver();
                    }
                    continue;
                }

                if (obs.type === 'TAX_OFFICER' || obs.type === 'PUNGLI') {
                    if (!obs.taxHandled) {
                        obs.taxHandled = true;
                        obs.markedForDeletion = true;

                        if (obs.type === 'PUNGLI' && this.status.avatar.confiscatePungli) {
                            const seized = this.status.earnRupiah(desilCfg.coinValue * 5);
                            this.status.showNotification(`🚓 RAZIA PUNGLI! Menyita Barang Bukti Uang Pungli: +${this.status.formatRupiah(seized)}!`, 3.0);
                            this.spawnFloatingText(this.player.x, this.player.y - 25, `🚓 SITA PUNGLI +${this.status.formatRupiah(seized)}!`, '#2ed573');
                            playSound('SFX_COIN');
                            continue;
                        }

                        if (this.status.avatar.immuneChasers) {
                            this.spawnFloatingText(this.player.x, this.player.y - 20, '🤝 BEBAS APARAT!', '#feca57');
                            continue;
                        }

                        if (obs.type === 'TAX_OFFICER') {
                            this.status.payTax(1);
                            this.spawnFloatingText(this.player.x, this.player.y - 20, 'BAYAR PAJAK (-1 ⭐)', '#2ed573');
                        } else {
                            this.status.payPungli(1);
                            this.spawnFloatingText(this.player.x, this.player.y - 20, 'UANG DAMAI PUNGLI (-1 ⭐)', '#2ed573');
                        }
                        this.checkGameOver();
                    }
                } else if (obs.type === 'PARKIR') {
                    if (!obs.taxHandled) {
                        obs.taxHandled = true;
                        obs.markedForDeletion = true;
                        if (!this.status.avatar.immuneChasers) {
                            this.taxChaser.startChase('PARKIR');
                            this.status.showNotification('📢 "PRITTT! PARKIR BOS!" Jangan keseringan Parry!', 3.0);
                        }
                    }
                } else if (!this.player.isInvulnerable()) {
                    if (this.status.isImmune() || (this.status.avatar.immuneRegularObstacles && obs.type !== 'VERBAL')) {
                        obs.markedForDeletion = true;
                        this.spawnFloatingText(this.player.x, this.player.y - 20, '🛡️ KEBAL RINTANGAN!', '#2ed573');
                        continue;
                    }

                    const dmgDealt = this.status.takeDamage(obs.type, obs.label);
                    if (dmgDealt === 0 && obs.type === 'VERBAL') {
                        obs.markedForDeletion = true;
                        this.spawnFloatingText(this.player.x, this.player.y - 20, '😑 MATI RASA (KEBAL)!', '#feca57');
                        continue;
                    }

                    this.player.triggerInvulnerability();
                    this.player.applyHitSlowdown();
                    this.taxChaser.onPlayerSlowed();
                    this.triggerScreenShake(9, 0.22);
                    this.triggerFlash('#ff3f34', 0.28);

                    const dmgLabel = obs.type === 'VERBAL' ? `-${dmgDealt} 🧠` : `-${dmgDealt} ❤️`;
                    this.spawnFloatingText(this.player.x, this.player.y - 20, dmgLabel, '#ff5252');

                    this.checkGameOver();
                    break;
                }
            }
        }
    }

    checkGameOver() {
        if (this.status.checkDeathOrRevive()) {
            this.triggerGameOver(this.status.lastDamageReason);
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

        // Terapkan guncangan layar (Screen Shake) pada dunia game
        this.ctx.save();
        if (this.shakeTimer > 0) {
            const ratio = this.shakeTimer / this.shakeDuration;
            const mag = this.shakeIntensity * ratio;
            const dx = (Math.random() * 2 - 1) * mag;
            const dy = (Math.random() * 2 - 1) * mag;
            this.ctx.translate(dx, dy);
        }

        this.stageManager.drawBackground(this.ctx);

        this.coinSpawner.draw(this.ctx);
        this.powerUpSpawner.draw(this.ctx);
        this.taxChaser.draw(this.ctx, this.player.x);
        this.player.draw(this.ctx);
        this.spawner.draw(this.ctx);

        this.stageManager.drawForegroundOverlay(this.ctx);

        if (this.status.hpRusak) {
            const halfW = CONFIG.CANVAS_WIDTH / 2;
            const blurGrad = this.ctx.createLinearGradient(halfW - 60, 0, halfW + 120, 0);
            blurGrad.addColorStop(0, 'rgba(30, 39, 46, 0)');
            blurGrad.addColorStop(0.4, 'rgba(30, 39, 46, 0.92)');
            blurGrad.addColorStop(1, 'rgba(20, 25, 30, 0.98)');

            this.ctx.fillStyle = blurGrad;
            this.ctx.fillRect(halfW - 60, 118, halfW + 60, CONFIG.GROUND_Y - 118);

            this.ctx.fillStyle = '#ff5252';
            this.ctx.font = 'bold 22px Courier New';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('📱 LAYAR HP RUSAK (BLUR 50% & KOIN HILANG)', halfW + 310, 360);
            this.ctx.font = '15px Courier New';
            this.ctx.fillStyle = '#feca57';
            this.ctx.fillText('Cari Takdir [📲 HP Baru] atau [🕌 Tahajud] untuk Memperbaiki!', halfW + 310, 390);
        }

        if (this.status.damkarRescueTimer > 0) {
            this.ctx.fillStyle = '#ff7f50';
            this.ctx.font = 'bold 16px Courier New';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(`🚒 MENOLONG WARGA... (${Math.ceil(this.status.damkarRescueTimer)}s)`, this.player.x + 25, this.player.y - 25);
        }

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

        this.ctx.restore();

        // Efek kilatan warna saat kena damage / parry / tumbang
        if (this.flashAlpha > 0) {
            this.ctx.save();
            this.ctx.globalAlpha = this.flashAlpha;
            this.ctx.fillStyle = this.flashColor;
            this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
            this.ctx.restore();
        }

        this.drawHUD();

        if (this.activeEnding) {
            this.drawEndingScreen();
        } else if (this.isGameOver) {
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

        this.ctx.fillStyle = 'rgba(18, 18, 18, 0.88)';
        this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, 118);
        this.ctx.fillStyle = '#353b48';
        this.ctx.fillRect(0, 118, CONFIG.CANVAS_WIDTH, 2);

        this.drawStatusBar(25, 42, '❤️', 'HP Fisik', this.status.hp, this.status.maxHp, '#ff5252');
        this.drawStatusBar(255, 42, '🧠', 'Mental Health', this.status.mentalHealth, this.status.maxMental, '#706fd3');

        this.ctx.textAlign = 'left';
        this.ctx.fillStyle = '#feca57';
        this.ctx.font = 'bold 13px Courier New';
        this.ctx.fillText(`👤 ${this.selectedAvatar.name} | Efek: ${this.status.getActiveIconsString()}`, 25, 92);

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
        this.ctx.fillText(`🗺️ ${zCfg.name}`, CONFIG.CANVAS_WIDTH / 2, 92);

        this.ctx.textAlign = 'right';
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = 'bold 22px Courier New';
        this.ctx.fillText(`📅 ${this.scoreManager.getFormattedDate()}`, CONFIG.CANVAS_WIDTH - 25, 35);

        this.ctx.fillStyle = '#2ed573';
        this.ctx.font = 'bold 22px Courier New';
        this.ctx.fillText(`💵 ${this.status.formatRupiah(this.status.rupiah)}`, CONFIG.CANVAS_WIDTH - 25, 65);

        const nextDesil = this.status.currentDesil < 10 ? CONFIG.DESIL_TABLE[this.status.currentDesil + 1].minRupiah : null;
        let targetInfo = nextDesil ? `(Target D${this.status.currentDesil + 1}: ${this.status.formatRupiah(nextDesil)})` : '(PUNCAK KASTA!)';
        if (this.status.kipkActive && this.status.currentDesil === 4) {
            targetInfo = '(TERKUNCI KIP-K DI DESIL 4!)';
        }
        
        this.ctx.fillStyle = '#feca57';
        this.ctx.font = 'bold 15px Courier New';
        this.ctx.fillText(`📊 DESIL ${this.status.currentDesil} ${targetInfo}`, CONFIG.CANVAS_WIDTH - 25, 92);

        if (this.status.notificationTimer > 0) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
            this.ctx.fillRect(CONFIG.CANVAS_WIDTH / 2 - 480, 125, 960, 38);
            this.ctx.strokeStyle = '#feca57';
            this.ctx.lineWidth = 1.5;
            this.ctx.strokeRect(CONFIG.CANVAS_WIDTH / 2 - 480, 125, 960, 38);

            this.ctx.textAlign = 'center';
            this.ctx.fillStyle = '#feca57';
            this.ctx.font = 'bold 14px Courier New';
            this.ctx.fillText(this.status.notificationText, CONFIG.CANVAS_WIDTH / 2, 149);
        }

        this.ctx.textAlign = 'left';
        this.ctx.fillStyle = '#ced6e0';
        this.ctx.font = '14px Courier New';
        this.ctx.fillText(`[W/Space]: Double Jump | [S/Down]: Menunduk | [F/Shift]: Parry | [P]: Menyerah | Hari: ${this.scoreManager.daysPassed}`, 25, 700);
    }

    drawEndingScreen() {
        const end = this.activeEnding;
        this.ctx.fillStyle = 'rgba(10, 15, 20, 0.94)';
        this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

        this.ctx.strokeStyle = end.color;
        this.ctx.lineWidth = 4;
        this.ctx.strokeRect(100, 90, CONFIG.CANVAS_WIDTH - 200, CONFIG.CANVAS_HEIGHT - 180);

        this.ctx.textAlign = 'center';
        this.ctx.fillStyle = end.color;
        this.ctx.font = 'bold 34px Courier New';
        this.ctx.fillText('🎉 TAMAT / SECRET ENDING TERCAPAI! 🎉', CONFIG.CANVAS_WIDTH / 2, 155);

        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = 'bold 24px Courier New';
        this.ctx.fillText(end.title, CONFIG.CANVAS_WIDTH / 2, 205);

        this.ctx.fillStyle = '#a4b0be';
        this.ctx.font = 'italic 16px Courier New';
        this.wrapText(end.visualDesc, CONFIG.CANVAS_WIDTH / 2, 260, 960, 24);

        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
        this.ctx.fillRect(160, 325, CONFIG.CANVAS_WIDTH - 320, 140);
        this.ctx.fillStyle = '#feca57';
        this.ctx.font = 'bold 18px Courier New';
        this.wrapText(end.quote, CONFIG.CANVAS_WIDTH / 2, 360, 900, 28);

        this.ctx.fillStyle = '#2ed573';
        this.ctx.font = '18px Courier New';
        this.ctx.fillText(`Dicapai pada: ${this.scoreManager.getFormattedDate()} | Avatar: ${this.selectedAvatar.name} | Saldo: ${this.status.formatRupiah(this.status.rupiah)}`, CONFIG.CANVAS_WIDTH / 2, 515);

        this.ctx.fillStyle = '#00d2d3';
        this.ctx.font = 'bold 20px Courier New';
        this.ctx.fillText('Tekan [R]: Main Lagi | Tekan [M]: Kembali ke Home Menu & Coba Ending Lain', CONFIG.CANVAS_WIDTH / 2, 575);
    }

    wrapText(text, x, y, maxWidth, lineHeight) {
        const words = text.split(' ');
        let line = '';
        let curY = y;
        for (let n = 0; n < words.length; n++) {
            const testLine = line + words[n] + ' ';
            const metrics = this.ctx.measureText(testLine);
            if (metrics.width > maxWidth && n > 0) {
                this.ctx.fillText(line, x, curY);
                line = words[n] + ' ';
                curY += lineHeight;
            } else {
                line = testLine;
            }
        }
        this.ctx.fillText(line, x, curY);
    }

    drawGameOver() {
        const fade = Math.min(1, this.gameOverTimer / 0.45);
        const cx = CONFIG.CANVAS_WIDTH / 2;
        const cy = CONFIG.CANVAS_HEIGHT / 2;

        this.ctx.save();
        this.ctx.globalAlpha = fade;

        // Latar gelap + vignette merah dramatis ala "WASTED"
        const vig = this.ctx.createRadialGradient(cx, cy, 120, cx, cy, 780);
        vig.addColorStop(0, 'rgba(18, 12, 16, 0.86)');
        vig.addColorStop(1, 'rgba(95, 8, 12, 0.95)');
        this.ctx.fillStyle = vig;
        this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

        // Kartu laporan "Berita Duka / Realita" di tengah
        const cardW = 860;
        const cardH = 380;
        const cardX = cx - cardW / 2;
        const cardY = cy - cardH / 2 + 15;

        this.ctx.fillStyle = 'rgba(20, 24, 30, 0.94)';
        this.ctx.fillRect(cardX, cardY, cardW, cardH);
        this.ctx.strokeStyle = '#ff4757';
        this.ctx.lineWidth = 3;
        this.ctx.strokeRect(cardX, cardY, cardW, cardH);

        // Pita merah atas kartu
        this.ctx.fillStyle = '#ff4757';
        this.ctx.fillRect(cardX, cardY, cardW, 64);

        // Judul besar + efek drop-in
        const dropOffset = (1 - fade) * -28;
        this.ctx.textAlign = 'center';
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = 'bold 36px Courier New';
        this.ctx.fillText('💀 TUMBANG DI REALITA WNI 💀', cx, cardY + 45 + dropOffset);

        // Kotak penyebab kekalahan
        this.ctx.fillStyle = 'rgba(255, 71, 87, 0.14)';
        this.ctx.fillRect(cardX + 40, cardY + 84, cardW - 80, 68);
        this.ctx.fillStyle = '#feca57';
        this.ctx.font = 'bold 17px Courier New';
        this.wrapText(`Penyebab: ${this.deathReason}`, cx, cardY + 114, cardW - 110, 24);

        // Ringkasan statistik rapi
        this.ctx.fillStyle = '#dfe6e9';
        this.ctx.font = 'bold 18px Courier New';
        this.ctx.fillText(
            `📅 Tumbang: ${this.scoreManager.getFormattedDate()}  (${this.scoreManager.daysPassed} Hari Bertahan)`,
            cx,
            cardY + 195
        );

        this.ctx.fillStyle = '#2ed573';
        this.ctx.font = 'bold 19px Courier New';
        this.ctx.fillText(
            `👤 ${this.selectedAvatar.name}  |  📊 DESIL ${this.status.currentDesil}  |  💵 ${this.status.formatRupiah(this.status.rupiah)}`,
            cx,
            cardY + 235
        );

        // Garis pemisah tipis
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
        this.ctx.fillRect(cardX + 60, cardY + 268, cardW - 120, 2);

        // Teks aksi berkedip halus
        const pulseAlpha = 0.65 + Math.sin(this.gameOverTimer * 5) * 0.35;
        this.ctx.globalAlpha = fade * pulseAlpha;
        this.ctx.fillStyle = '#00d2d3';
        this.ctx.font = 'bold 19px Courier New';
        this.ctx.fillText('[R / Space]: Coba Bertahan Lagi   |   [M]: Kembali ke Menu', cx, cardY + 322);

        this.ctx.restore();
    }
}