import { CONFIG } from '../Config.js';
import { playSound } from '../Assets.js';

export class TaxChaser {
    constructor() {
        this.active = false;
        this.mode = 'TAX'; // 'TAX' | 'PARKIR' | 'PUNGLI' | 'POLICE'
        this.distance = CONFIG.CHASER.START_DISTANCE;
        this.width = 52;
        this.height = 95;
        this.y = CONFIG.GROUND_Y - this.height;
        this.sirenBlinkTimer = 0;
    }

    startChase(mode = 'TAX') {
        // Jika Polisi sedang mengejar (Bintang 5), jangan ditimpa oleh kejaran biasa
        if (this.active && this.mode === 'POLICE' && mode !== 'POLICE') {
            this.distance = Math.max(15, this.distance - 25);
            return;
        }
        this.active = true;
        this.mode = mode;
        this.distance = CONFIG.CHASER.START_DISTANCE;
        playSound('SFX_TAX_SIREN');
    }

    // Makin dekat saat Player nabrak rintangan (Pajak, Pungli, & POLISI)
    onPlayerSlowed() {
        if (!this.active) return;
        if (['TAX', 'PUNGLI', 'POLICE'].includes(this.mode)) {
            this.distance -= CONFIG.CHASER.HIT_PENALTY_GAIN;
        }
    }

    // Makin dekat saat Player melakukan PARRY (Parkir, Pungli, & POLISI)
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
        if (this.mode === 'PARKIR') {
            bodyColor = '#ff9f43';
            alertText = '📢 "PARKIR! PARKIR!" (Jangan Keseringan Parry!)';
        } else if (this.mode === 'PUNGLI') {
            bodyColor = '#5f27cd';
            alertText = '👮 PUNGLI MENGEJAR! (Jangan Nabrak & Jangan Parry!)';
        } else if (this.mode === 'POLICE') {
            bodyColor = '#1e3799';
            alertText = '🚓 BINTANG 5! POLISI MENGEJAR! (Ketangkep = PENJARA / GAME OVER!)';
            // Lampu sirine merah-biru berkedip di atas kepala Polisi
            const isRed = Math.floor(this.sirenBlinkTimer * 12) % 2 === 0;
            ctx.fillStyle = isRed ? '#ff3f34' : '#00d2d3';
            ctx.fillRect(drawX + 8, this.y - 12, this.width - 16, 9);
        }

        ctx.fillStyle = bodyColor;
        ctx.fillRect(drawX, this.y, this.width, this.height);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(drawX, this.y, this.width, this.height);

        ctx.fillStyle = '#ff5252';
        ctx.font = 'bold 12px Courier New';
        ctx.textAlign = 'left';
        ctx.fillText(alertText, drawX, this.y - 18);

        const progress = Math.max(0, Math.min(1, this.distance / CONFIG.CHASER.SAFE_ESCAPE_DISTANCE));
        ctx.fillStyle = '#1e272e';
        ctx.fillRect(drawX, this.y - 34, 130, 8);
        ctx.fillStyle = progress > 0.6 ? '#2ed573' : '#ff5252';
        ctx.fillRect(drawX, this.y - 34, 130 * progress, 8);
    }

    reset() {
        this.active = false;
        this.distance = CONFIG.CHASER.START_DISTANCE;
    }
}