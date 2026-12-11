import { CONFIG } from '../Config.js';
import { ASSET_LIST, drawSprite, playSound } from '../Assets.js';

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
        let staticKey = 'OBS_TAX';
        let runKey = 'OBS_TAX_RUN';

        if (this.mode === 'PARKIR') {
            bodyColor = '#ff9f43';
            staticKey = 'OBS_PARKIR';
            runKey = 'OBS_PARKIR_RUN';
        } else if (this.mode === 'PUNGLI') {
            bodyColor = '#5f27cd';
            staticKey = 'OBS_PUNGLI';
            runKey = 'OBS_PUNGLI_RUN';
        } else if (this.mode === 'POLICE') {
            bodyColor = '#1e3799';
            staticKey = 'OBS_POLICE';
            runKey = 'AV_POLISI';
            const isRed = Math.floor(this.sirenBlinkTimer * 12) % 2 === 0;
            ctx.fillStyle = isRed ? '#ff3f34' : '#00d2d3';
            ctx.fillRect(drawX + 8, this.y - 12, this.width - 16, 8);
        }

        let spriteDrawn = false;
        const runItem = ASSET_LIST.IMAGES[runKey];

        // Prioritas 1: Pakai sprite sheet lari (hadap kanan, mulus seperti avatar) kalau sudah diisi
        if (runItem && runItem.useImage && runItem.isLoaded) {
            const fps = (runItem.frames || 1) >= 20 ? 16 : 12;
            const runFrame = Math.floor(this.sirenBlinkTimer * fps);
            spriteDrawn = drawSprite(ctx, runKey, drawX, this.y, this.width, this.height, true, 1.25, runFrame, true, false);
        }

        // Prioritas 2 (Cadangan sementara): Flip gambar diam hadap kiri -> kanan + efek lari
        if (!spriteDrawn && this.mode !== 'POLICE') {
            const runBounce = Math.abs(Math.sin(this.sirenBlinkTimer * 16)) * 7;
            const leanTilt = 0.08 + Math.sin(this.sirenBlinkTimer * 16) * 0.04;

            ctx.save();
            ctx.translate(drawX + this.width / 2, this.y + this.height - runBounce);
            ctx.rotate(leanTilt);
            spriteDrawn = drawSprite(
                ctx,
                staticKey,
                -this.width / 2,
                -this.height,
                this.width,
                this.height,
                true,
                1.25,
                0,
                false,
                true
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

        // Hanya tampilkan bar jarak kabur tipis di atas pengejar (tanpa teks merah yang mengganggu)
        const barW = 70;
        const barX = drawX + (this.width - barW) / 2;
        const barY = this.y - 22;
        const progress = Math.max(0, Math.min(1, this.distance / CONFIG.CHASER.SAFE_ESCAPE_DISTANCE));

        ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
        ctx.fillRect(barX - 1, barY - 1, barW + 2, 9);
        ctx.fillStyle = progress > 0.6 ? '#2ed573' : '#ff5252';
        ctx.fillRect(barX, barY, barW * progress, 7);
    }

    reset() {
        this.active = false;
        this.distance = CONFIG.CHASER.START_DISTANCE;
        this.sirenBlinkTimer = 0;
    }
}