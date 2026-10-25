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

    // Inisialisasi zona awal saat mulai bermain berdasarkan Desil Avatar
    initForDesil(desil) {
        if (desil >= 7) this.currentZoneKey = 'ZONA_4';
        else if (desil >= 5) this.currentZoneKey = 'ZONA_3';
        else if (desil >= 3) this.currentZoneKey = 'ZONA_2';
        else this.currentZoneKey = 'ZONA_1';
        this.monthsCounter = 0;
        this.hazardTimer = 0;
    }

    // Dipanggil setiap pergantian bulan (Tanggal 1)
    onNewMonth(currentDesil, status, floatingTexts, player) {
        this.monthsCounter++;
        // Pindah tempat setiap 2 bulan sekali
        if (this.monthsCounter >= CONFIG.STAGE.MONTHS_PER_ROTATION) {
            this.monthsCounter = 0;
            this.rotateZone(currentDesil, status, floatingTexts, player, 'Rotasi Musim/Bulan');
        }
    }

    // Dipanggil setiap kali pemain Naik atau Turun Desil
    onDesilChanged(newDesil, status, floatingTexts, player) {
        this.monthsCounter = 0;
        this.rotateZone(newDesil, status, floatingTexts, player, `Pindah Kasta Desil ${newDesil}`);
    }

    rotateZone(currentDesil, status, floatingTexts, player, reason) {
        const allZones = Object.keys(CONFIG.ZONES);
        // Filter zona yang syarat minimal Desil-nya terpenuhi dan bukan zona yang sedang aktif
        const eligible = allZones.filter(k => {
            return CONFIG.ZONES[k].minDesil <= currentDesil && k !== this.currentZoneKey;
        });

        if (eligible.length === 0) return;

        // Saat naik ke Desil tinggi, prioritaskan zona yang lebih menantang
        const chosenKey = eligible[Math.floor(Math.random() * eligible.length)];
        this.setZone(chosenKey, status, floatingTexts, player, reason);
    }

    setZone(zoneKey, status, floatingTexts, player, reason = '') {
        this.currentZoneKey = zoneKey;
        this.hazardTimer = 0;
        const zCfg = this.getZoneConfig();

        // Jika masuk Zona 4 (Jalan Tol), potong saldo untuk Tarif E-Toll!
        if (zCfg.id === 'ZONA_4' && status) {
            const tollFee = status.getDesilConfig().coinValue * zCfg.tollMultiplier;
            status.spendRupiah(tollFee);
            status.showNotification(`🛣️ MASUK ${zCfg.name}! Tarif Gerbang E-Toll: -${status.formatRupiah(tollFee)} (Kecepatan +25%!)`, 3.5);
            if (floatingTexts && player) {
                floatingTexts.spawn(player.x, player.y - 35, `💳 E-TOLL: -${status.formatRupiah(tollFee)}`, '#feca57');
            }
            playSound('SFX_COIN');
        } else if (status) {
            status.showNotification(`🗺️ PINDAH LOKASI (${reason}): ${zCfg.name}! (${zCfg.desc})`, 3.5);
        }
    }

    update(dt, baseSpeed, status, floatingTexts, player, checkGameOverCallback) {
        const zCfg = this.getZoneConfig();
        const effectiveSpeed = baseSpeed * zCfg.speedMult;

        // Animasi gerak marka jalan & siluet latar belakang
        this.roadLineOffset = (this.roadLineOffset + effectiveSpeed * dt) % 120;
        this.bgScrollX = (this.bgScrollX + effectiveSpeed * 0.25 * dt) % 400;

        // Efek Pasif Lingkungan (Asap menguras HP, Macet menguras Mental)
        if (zCfg.hpDrainPerTick > 0 || zCfg.mentalDrainPerTick > 0) {
            this.hazardTimer += dt;
            if (this.hazardTimer >= 3.0) {
                this.hazardTimer -= 3.0;
                if (status && !status.isImmune()) {
                    if (zCfg.hpDrainPerTick > 0) {
                        status.hp = Math.max(0, status.hp - zCfg.hpDrainPerTick);
                        if (floatingTexts && player) {
                            floatingTexts.spawn(player.x, player.y - 15, `-${zCfg.hpDrainPerTick} ❤️ (Polusi Asap)`, '#ff6b6b');
                        }
                    }
                    if (zCfg.mentalDrainPerTick > 0) {
                        status.mentalHealth = Math.max(0, status.mentalHealth - zCfg.mentalDrainPerTick);
                        if (floatingTexts && player) {
                            floatingTexts.spawn(player.x, player.y - 15, `-${zCfg.mentalDrainPerTick} 🧠 (Stres Macet)`, '#a55eea');
                        }
                    }
                    if (checkGameOverCallback) checkGameOverCallback();
                }
            }
        }
    }

    // Menggambar Langit, Siluet Bangunan, dan Jalanan Sebelum Entities
    drawBackground(ctx) {
        const zCfg = this.getZoneConfig();

        // Cek apakah menggunakan gambar background asli dari Assets.js
        const bgAsset = ASSET_LIST.IMAGES[zCfg.bgAsset];
        if (bgAsset && bgAsset.useImage && bgAsset.imgObj) {
            ctx.drawImage(bgAsset.imgObj, 0, 0, CONFIG.CANVAS_WIDTH, CONFIG.GROUND_Y);
        } else {
            // 1. Gradasi Warna Langit sesuai Zona
            const grad = ctx.createLinearGradient(0, 0, 0, CONFIG.GROUND_Y);
            grad.addColorStop(0, zCfg.skyTop);
            grad.addColorStop(1, zCfg.skyBottom);
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.GROUND_Y);

            // 2. Siluet Dekorasi Latar Belakang (Bergerak Parallax)
            this.drawParallaxDecor(ctx, zCfg);
        }

        // 3. Permukaan Aspal / Tanah
        ctx.fillStyle = zCfg.groundColor;
        ctx.fillRect(0, CONFIG.GROUND_Y, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_Y);

        // Garis Pembatas Bahu Jalan
        ctx.fillStyle = zCfg.roadLineColor;
        ctx.fillRect(0, CONFIG.GROUND_Y, CONFIG.CANVAS_WIDTH, 4);

        // Marka Jalan Putus-Putus Bergerak
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        for (let x = -this.roadLineOffset; x < CONFIG.CANVAS_WIDTH; x += 120) {
            ctx.fillRect(x, CONFIG.GROUND_Y + 38, 65, 8);
        }
    }

    drawParallaxDecor(ctx, zCfg) {
        ctx.save();
        for (let x = -this.bgScrollX; x < CONFIG.CANVAS_WIDTH + 400; x += 200) {
            if (zCfg.id === 'ZONA_1') {
                // Siluet Tiang Listrik & Rumah Padat
                ctx.fillStyle = 'rgba(15, 20, 28, 0.55)';
                ctx.fillRect(x + 20, CONFIG.GROUND_Y - 120, 90, 120);
                ctx.fillRect(x + 140, CONFIG.GROUND_Y - 180, 6, 180);
            } else if (zCfg.id === 'ZONA_2') {
                // Siluet Gedung Pencakar Langit Ibu Kota
                ctx.fillStyle = 'rgba(44, 26, 48, 0.6)';
                ctx.fillRect(x + 10, CONFIG.GROUND_Y - 260, 75, 260);
                ctx.fillRect(x + 95, CONFIG.GROUND_Y - 190, 85, 190);
            } else if (zCfg.id === 'ZONA_3') {
                // Siluet Cerobong Pabrik & Pohon Kering
                ctx.fillStyle = 'rgba(55, 50, 45, 0.65)';
                ctx.fillRect(x + 30, CONFIG.GROUND_Y - 150, 100, 150);
                ctx.fillRect(x + 50, CONFIG.GROUND_Y - 240, 22, 90);
            } else if (zCfg.id === 'ZONA_4') {
                // Pagar Pembatas Tol (Guardrail) & Rambu Hijau Tol
                ctx.fillStyle = 'rgba(200, 214, 229, 0.35)';
                ctx.fillRect(x, CONFIG.GROUND_Y - 28, 200, 12);
                ctx.fillRect(x + 40, CONFIG.GROUND_Y - 28, 6, 28);
                ctx.fillStyle = '#05c46b';
                ctx.fillRect(x + 110, CONFIG.GROUND_Y - 160, 70, 40);
            }
        }
        ctx.restore();
    }

    // Menggambar Efek Kabut Asap (Foreground) setelah Entities digambar
    drawForegroundOverlay(ctx) {
        const zCfg = this.getZoneConfig();
        if (!zCfg.hasFog) return;

        // Kabut asap tebal di sisi kanan layar agar jarak pandang pendek!
        const fogGrad = ctx.createLinearGradient(350, 0, CONFIG.CANVAS_WIDTH, 0);
        fogGrad.addColorStop(0, 'rgba(180, 185, 190, 0.05)');
        fogGrad.addColorStop(0.55, 'rgba(165, 170, 175, 0.65)');
        fogGrad.addColorStop(1, 'rgba(150, 155, 160, 0.94)');

        ctx.fillStyle = fogGrad;
        ctx.fillRect(0, 118, CONFIG.CANVAS_WIDTH, CONFIG.GROUND_Y - 118);
    }
}