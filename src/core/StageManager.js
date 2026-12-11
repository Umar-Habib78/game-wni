import { CONFIG } from '../Config.js';
import { ASSET_LIST, playSound } from '../Assets.js';

export class StageManager {
    constructor() {
        this.currentZoneKey = 'ZONA_1';
        this.monthsCounter = 0;
        this.hazardTimer = 0;
        this.bgScrollX = 0;
        this.roadLineOffset = 0;
    }

    getZoneConfig() {
        return CONFIG.ZONES[this.currentZoneKey];
    }

    initForDesil(desil) {
        if (desil >= 7) this.currentZoneKey = 'ZONA_4';
        else if (desil >= 5) this.currentZoneKey = 'ZONA_3';
        else if (desil >= 3) this.currentZoneKey = 'ZONA_2';
        else this.currentZoneKey = 'ZONA_1';
        this.monthsCounter = 0;
        this.hazardTimer = 0;
    }

    onNewMonth(currentDesil, status, floatingTexts, player) {
        this.monthsCounter++;
        if (this.monthsCounter >= CONFIG.STAGE.MONTHS_PER_ROTATION) {
            this.monthsCounter = 0;
            this.rotateZone(currentDesil, status, floatingTexts, player, 'Rotasi Musim');
        }
    }

    onDesilChanged(newDesil, status, floatingTexts, player) {
        this.monthsCounter = 0;
        this.rotateZone(newDesil, status, floatingTexts, player, `Pindah Desil ${newDesil}`);
    }

    rotateZone(currentDesil, status, floatingTexts, player, reason) {
        const allZones = Object.keys(CONFIG.ZONES);
        const eligible = allZones.filter(k => {
            return CONFIG.ZONES[k].minDesil <= currentDesil && k !== this.currentZoneKey;
        });

        if (eligible.length === 0) return;

        const chosenKey = eligible[Math.floor(Math.random() * eligible.length)];
        this.setZone(chosenKey, status, floatingTexts, player, reason);
    }

    setZone(zoneKey, status, floatingTexts, player, reason = '') {
        this.currentZoneKey = zoneKey;
        this.hazardTimer = 0;
        const zCfg = this.getZoneConfig();

        if (zCfg.id === 'ZONA_4' && status) {
            const tollFee = status.getDesilConfig().coinValue * zCfg.tollMultiplier;
            status.spendRupiah(tollFee);
            status.showNotification(`🛣️ MASUK ${zCfg.name}! Tarif E-Toll: -${status.formatRupiah(tollFee)} (Speed +25%!)`, 3.5);
            if (floatingTexts && player) {
                floatingTexts.spawn(player.x, player.y - 35, `💳 E-TOLL: -${status.formatRupiah(tollFee)}`, '#feca57');
            }
            playSound('SFX_COIN');
        } else if (status) {
            status.showNotification(`🗺️ LOKASI (${reason}): ${zCfg.name}!`, 3.5);
        }
    }

    update(dt, baseSpeed, status, floatingTexts, player, checkGameOverCallback) {
        const zCfg = this.getZoneConfig();
        const zoneSpeedMult = (zCfg.id === 'ZONA_2' && status && status.avatar.ignoreMacet) ? 1.0 : zCfg.speedMult;
        const effectiveSpeed = baseSpeed * zoneSpeedMult;

        this.roadLineOffset = (this.roadLineOffset + effectiveSpeed * dt) % 120;
        // Parallax scroll tak terbatas agar perulangan latar mulus tanpa patah
        this.bgScrollX += effectiveSpeed * 0.25 * dt;

        if (zCfg.hpDrainPerTick > 0 || zCfg.mentalDrainPerTick > 0) {
            this.hazardTimer += dt;
            if (this.hazardTimer >= 2.5) {
                this.hazardTimer -= 2.5;
                if (status && !status.isImmune() && !status.avatar.immuneEnvHazard) {
                    if (zCfg.id === 'ZONA_2' && status.avatar.ignoreMacet) return;

                    if (zCfg.hpDrainPerTick > 0) {
                        status.hp = Math.max(0, status.hp - zCfg.hpDrainPerTick);
                        status.lastDamageReason = 'Sesak Napas Parah & Luka Bakar Akibat Asap Kebakaran Hutan';
                        if (floatingTexts && player) {
                            floatingTexts.spawn(player.x, player.y - 20, `-${zCfg.hpDrainPerTick} ❤️ (Asap Karhutla)`, '#ff5252');
                        }
                    }
                    if (zCfg.mentalDrainPerTick > 0) {
                        status.mentalHealth = Math.max(0, status.mentalHealth - zCfg.mentalDrainPerTick);
                        if (zCfg.id === 'ZONA_2') status.lastDamageReason = 'Stres Berat Terjebak Kemacetan Parah Ibu Kota';
                        if (floatingTexts && player) {
                            floatingTexts.spawn(player.x, player.y - 38, `-${zCfg.mentalDrainPerTick} 🧠`, '#a55eea');
                        }
                    }
                    if (checkGameOverCallback) checkGameOverCallback();
                }
            }
        }
    }

    drawBackground(ctx) {
        const zCfg = this.getZoneConfig();
        const bgAsset = ASSET_LIST.IMAGES[zCfg.bgAsset];

        let bgDrawn = false;
        if (bgAsset && bgAsset.useImage && bgAsset.imgObj && bgAsset.isLoaded && bgAsset.imgObj.naturalWidth > 0) {
            try {
                const bgImg = bgAsset.renderSource || bgAsset.imgObj;
                const nw = bgImg.naturalWidth || bgImg.width;
                const nh = bgImg.naturalHeight || bgImg.height;

                // Mulai tepat di bawah HUD (Y=118) sampai batas aspal (GROUND_Y=620) agar proporsional & tidak terpotong HUD
                const topY = 118;
                const bgH = CONFIG.GROUND_Y - topY;
                const tileW = Math.ceil((bgH / nh) * nw);

                // Mirror-tiling parallax: gambar normal -> cermin -> normal biar tidak ada garis sambungan kasar
                const cycleW = tileW * 2;
                const scroll = ((this.bgScrollX % cycleW) + cycleW) % cycleW;
                let tileIdx = Math.floor(scroll / tileW);
                let drawX = -(scroll % tileW);

                ctx.save();
                ctx.imageSmoothingEnabled = true;
                ctx.imageSmoothingQuality = 'high';

                while (drawX < CONFIG.CANVAS_WIDTH) {
                    ctx.save();
                    if (tileIdx % 2 === 1) {
                        ctx.translate(drawX + tileW, topY);
                        ctx.scale(-1, 1);
                        ctx.drawImage(bgImg, 0, 0, tileW + 1, bgH);
                    } else {
                        ctx.drawImage(bgImg, drawX, topY, tileW + 1, bgH);
                    }
                    ctx.restore();
                    drawX += tileW;
                    tileIdx++;
                }

                // Sedikit redupkan background tipis biar sprite karakter, koin, & obstacle tetap kontras dan mudah dibaca
                ctx.fillStyle = 'rgba(10, 14, 20, 0.16)';
                ctx.fillRect(0, topY, CONFIG.CANVAS_WIDTH, bgH);

                // Gradasi bayangan halus di pertemuan latar & aspal
                const groundBlend = ctx.createLinearGradient(0, CONFIG.GROUND_Y - 26, 0, CONFIG.GROUND_Y);
                groundBlend.addColorStop(0, 'rgba(0, 0, 0, 0)');
                groundBlend.addColorStop(1, 'rgba(0, 0, 0, 0.48)');
                ctx.fillStyle = groundBlend;
                ctx.fillRect(0, CONFIG.GROUND_Y - 26, CONFIG.CANVAS_WIDTH, 26);

                ctx.restore();
                bgDrawn = true;
            } catch (e) {
                bgDrawn = false;
            }
        }

        if (!bgDrawn) {
            const grad = ctx.createLinearGradient(0, 0, 0, CONFIG.GROUND_Y);
            grad.addColorStop(0, zCfg.skyTop);
            grad.addColorStop(1, zCfg.skyBottom);
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.GROUND_Y);

            this.drawParallaxDecor(ctx, zCfg);
        }

        // Lapisan jalan aspal tempat karakter berlari
        ctx.fillStyle = zCfg.groundColor;
        ctx.fillRect(0, CONFIG.GROUND_Y, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_Y);

        ctx.fillStyle = zCfg.roadLineColor;
        ctx.fillRect(0, CONFIG.GROUND_Y, CONFIG.CANVAS_WIDTH, 4);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        for (let x = -this.roadLineOffset; x < CONFIG.CANVAS_WIDTH; x += 120) {
            ctx.fillRect(x, CONFIG.GROUND_Y + 38, 65, 8);
        }
    }

    drawParallaxDecor(ctx, zCfg) {
        ctx.save();
        const fallbackScroll = this.bgScrollX % 400;
        for (let x = -fallbackScroll; x < CONFIG.CANVAS_WIDTH + 400; x += 200) {
            if (zCfg.id === 'ZONA_1') {
                ctx.fillStyle = 'rgba(15, 20, 28, 0.55)';
                ctx.fillRect(x + 20, CONFIG.GROUND_Y - 120, 90, 120);
                ctx.fillRect(x + 140, CONFIG.GROUND_Y - 180, 6, 180);
            } else if (zCfg.id === 'ZONA_2') {
                ctx.fillStyle = 'rgba(44, 26, 48, 0.6)';
                ctx.fillRect(x + 10, CONFIG.GROUND_Y - 260, 75, 260);
                ctx.fillRect(x + 95, CONFIG.GROUND_Y - 190, 85, 190);
            } else if (zCfg.id === 'ZONA_3') {
                ctx.fillStyle = 'rgba(30, 10, 10, 0.75)';
                ctx.fillRect(x + 40, CONFIG.GROUND_Y - 170, 18, 170);
                ctx.fillRect(x + 120, CONFIG.GROUND_Y - 130, 14, 130);
                ctx.fillStyle = 'rgba(255, 121, 63, 0.45)';
                ctx.beginPath();
                ctx.arc(x + 49, CONFIG.GROUND_Y - 30, 35, 0, Math.PI * 2);
                ctx.arc(x + 127, CONFIG.GROUND_Y - 25, 28, 0, Math.PI * 2);
                ctx.fill();
            } else if (zCfg.id === 'ZONA_4') {
                ctx.fillStyle = 'rgba(200, 214, 229, 0.35)';
                ctx.fillRect(x, CONFIG.GROUND_Y - 28, 200, 12);
                ctx.fillRect(x + 40, CONFIG.GROUND_Y - 28, 6, 28);
                ctx.fillStyle = '#05c46b';
                ctx.fillRect(x + 110, CONFIG.GROUND_Y - 160, 70, 40);
            }
        }
        ctx.restore();
    }

    drawForegroundOverlay(ctx) {
        const zCfg = this.getZoneConfig();
        if (!zCfg.hasFog) return;

        const fogGrad = ctx.createLinearGradient(300, 0, CONFIG.CANVAS_WIDTH, 0);
        fogGrad.addColorStop(0, 'rgba(180, 100, 80, 0.08)');
        fogGrad.addColorStop(0.5, 'rgba(130, 75, 65, 0.72)');
        fogGrad.addColorStop(1, 'rgba(90, 50, 45, 0.95)');

        ctx.fillStyle = fogGrad;
        ctx.fillRect(0, 118, CONFIG.CANVAS_WIDTH, CONFIG.GROUND_Y - 118);
    }
}