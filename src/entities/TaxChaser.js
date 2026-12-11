import { CONFIG } from '../Config.js';
import { drawSprite, playSound } from '../Assets.js';

export class TaxChaser {
    constructor() {
        this.active = false;
        this.mode = 'TAX';
        this.distance = CONFIG.CHASER.START_DISTANCE;
        this.width = 52;
        this.height = 95;
        this.y = CONFIG.GROUND_Y - this.height;
        this.sirenBlinkTimer = 0;
    }

    startChase(mode = 'TAX') {
        if (this.active && this.mode === 'POLICE' && mode !== 'POLICE') {
            this.distance = Math.max(15, this.distance - 25);
            return;
        }
        this.active = true;
        this.mode = mode;
        this.distance = CONFIG.CHASER.START_DISTANCE;
        playSound('SFX_TAX_SIREN');
    }

    onPlayerSlowed() {
        if (!this.active) return;
        if (['TAX', 'PUNGLI', 'POLICE'].includes(this.mode)) {
            this.distance -= CONFIG.CHASER.HIT_PENALTY_GAIN;
        }
    }

    onPlayerParried() {
        if (!this.active) return;
        if (['PARKIR', 'PUNGLI', 'POLICE'].includes(this.mode)) {
            this.distance -= CONFIG.CHASER.PARRY_PENALTY_GAIN;
        }
    }

    update(dt, onCaughtCallback, onEscapedCallback) {
        if (!this.active) return;
        this.sirenBlinkTimer += dt;

        let retreatSpeed = CONFIG.CHASER.TAX_RETREAT_SPEED;
        if (this.mode === 'PARKIR') retreatSpeed = CONFIG.CHASER.PARKIR_RETREAT_SPEED;
        if (this.mode === 'PUNGLI') retreatSpeed = CONFIG.CHASER.PUNGLI_RETREAT_SPEED;
        if (this.mode === 'POLICE') retreatSpeed = CONFIG.CHASER.POLICE_RETREAT_SPEED;

        this.distance += retreatSpeed * dt;

        if (this.distance <= 0) {
            const caughtMode = this.mode;
            this.active = false;
            if (onCaughtCallback) onCaughtCallback(caughtMode);
            return;
        }

        if (this.distance >= CONFIG.CHASER.SAFE_ESCAPE_DISTANCE) {
            const escapedMode = this.mode;
            this.active = false;
            if (onEscapedCallback) onEscapedCallback(escapedMode);
        }
    }

    draw(ctx, playerX) {
        if (!this.active) return;

        const chaserX = playerX - this.distance - this.width;
        const drawX = Math.max(10, chaserX);

        let bodyColor = '#eab543';
        let alertText = '🚨 DIRJEN PAJAK (Jangan Nabrak!)';
        let assetKey = 'OBS_TAX';

        if (this.mode === 'PARKIR') {
            bodyColor = '#ff9f43';
            alertText = '📢 "PARKIR! PARKIR!" (Jangan Keseringan Parry!)';
            assetKey = 'OBS_PARKIR';
        } else if (this.mode === 'PUNGLI') {
            bodyColor = '#5f27cd';
            alertText = '👮 PUNGLI MENGEJAR! (Jangan Nabrak & Jangan Parry!)';
            assetKey = 'OBS_PUNGLI';
        } else if (this.mode === 'POLICE') {
            bodyColor = '#1e3799';
            alertText = '🚓 BINTANG 5! POLISI MENGEJAR! (Ketangkep = PENJARA!)';
            assetKey = 'OBS_POLICE';
            const isRed = Math.floor(this.sirenBlinkTimer * 12) % 2 === 0;
            ctx.fillStyle = isRed ? '#ff3f34' : '#00d2d3';
            ctx.fillRect(drawX + 8, this.y - 12, this.width - 16, 9);
        }

        let spriteDrawn = false;

        if (this.mode === 'POLICE') {
            // Polisi Bintang 5: pakai OBS_POLICE (hadap kanan), atau otomatis pakai animasi lari AV_POLISI 30 frame!
            const runFrame = Math.floor(this.sirenBlinkTimer * 16);
            spriteDrawn =
                drawSprite(ctx, 'OBS_POLICE', drawX, this.y, this.width, this.height, true, 1.25, 0, false, false) ||
                drawSprite(ctx, 'AV_POLISI', drawX, this.y, this.width, this.height, true, 1.25, runFrame, true, false);
        } else {
            // TAX, PARKIR, PUNGLI: sprite aslinya hadap kiri -> di-flip jadi hadap kanan + efek lari condong & memantul
            const runBounce = Math.abs(Math.sin(this.sirenBlinkTimer * 16)) * 7;
            const leanTilt = 0.08 + Math.sin(this.sirenBlinkTimer * 16) * 0.04;

            ctx.save();
            ctx.translate(drawX + this.width / 2, this.y + this.height - runBounce);
            ctx.rotate(leanTilt);
            spriteDrawn = drawSprite(
                ctx,
                assetKey,
                -this.width / 2,
                -this.height,
                this.width,
                this.height,
                true,
                1.25,
                0,
                false,
                true // flipX = true -> balik badan hadap kanan mengejar player!
            );
            ctx.restore();
        }

        if (!spriteDrawn) {
            ctx.fillStyle = bodyColor;
            ctx.fillRect(drawX, this.y, this.width, this.height);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.strokeRect(drawX, this.y, this.width, this.height);
        }

        // Teks peringatan dengan outline gelap biar kebaca jelas
        ctx.save();
        ctx.font = 'bold 12px Courier New';
        ctx.textAlign = 'left';
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.9)';
        ctx.strokeText(alertText, drawX, this.y - 18);
        ctx.fillStyle = '#ff5252';
        ctx.fillText(alertText, drawX, this.y - 18);
        ctx.restore();

        const progress = Math.max(0, Math.min(1, this.distance / CONFIG.CHASER.SAFE_ESCAPE_DISTANCE));
        ctx.fillStyle = '#1e272e';
        ctx.fillRect(drawX, this.y - 34, 130, 8);
        ctx.fillStyle = progress > 0.6 ? '#2ed573' : '#ff5252';
        ctx.fillRect(drawX, this.y - 34, 130 * progress, 8);
    }

    reset() {
        this.active = false;
        this.distance = CONFIG.CHASER.START_DISTANCE;
        this.sirenBlinkTimer = 0;
    }
}