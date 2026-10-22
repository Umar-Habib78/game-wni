import { CONFIG } from '../Config.js';
import { playSound } from '../Assets.js';

export class TaxChaser {
    constructor() {
        this.active = false;
        this.distance = CONFIG.TAX_CHASER.START_DISTANCE;
        this.width = 52;
        this.height = 95;
        this.y = CONFIG.GROUND_Y - this.height;
        this.sirenBlinkTimer = 0;
    }

    startChase() {
        if (!this.active) {
            this.active = true;
            this.distance = CONFIG.TAX_CHASER.START_DISTANCE;
            playSound('SFX_TAX_SIREN');
        } else {
            // Jika sudah dikejar tapi nekat lompatin pajak lagi, makin deket!
            this.distance = Math.max(15, this.distance - 30);
        }
    }

    // Dipanggil setiap kali Player kena obstacle (melambat)
    onPlayerSlowed() {
        if (!this.active) return;
        this.distance -= CONFIG.TAX_CHASER.HIT_PENALTY_GAIN;
    }

    update(dt, onCaughtCallback, onEscapedCallback) {
        if (!this.active) return;

        this.sirenBlinkTimer += dt;

        // Selama player tidak nabrak, player perlahan menjauh dari kejaran Dirjen Pajak
        this.distance += CONFIG.TAX_CHASER.RETREAT_SPEED * dt;

        // Cek apakah tertangkap!
        if (this.distance <= 0) {
            this.active = false;
            if (onCaughtCallback) onCaughtCallback();
            return;
        }

        // Cek apakah berhasil kabur dengan pro!
        if (this.distance >= CONFIG.TAX_CHASER.SAFE_ESCAPE_DISTANCE) {
            this.active = false;
            if (onEscapedCallback) onEscapedCallback();
        }
    }

    draw(ctx, playerX) {
        if (!this.active) return;

        const chaserX = playerX - this.distance - this.width;
        const drawX = Math.max(10, chaserX);

        // Efek lampu sirine merah-biru berkedip di atas Dirjen Pajak
        const isRedSiren = Math.floor(this.sirenBlinkTimer * 10) % 2 === 0;
        ctx.fillStyle = isRedSiren ? '#ff3f34' : '#3c40c6';
        ctx.fillRect(drawX + 10, this.y - 12, this.width - 20, 8);

        // Badan Dirjen Pajak Pengejar
        ctx.fillStyle = '#eab543';
        ctx.fillRect(drawX, this.y, this.width, this.height);
        ctx.strokeStyle = '#ff3f34';
        ctx.lineWidth = 3;
        ctx.strokeRect(drawX, this.y, this.width, this.height);

        // Dasi Merah
        ctx.fillStyle = '#ff3f34';
        ctx.fillRect(drawX + this.width - 14, this.y + 25, 8, 30);

        // Teks Peringatan di atas kepala
        ctx.fillStyle = '#ff5252';
        ctx.font = 'bold 13px Courier New';
        ctx.textAlign = 'left';
        ctx.fillText('🚨 BAYAR PAJAK 3X!!', drawX, this.y - 20);

        // Bar Jarak Lolos
        const progress = Math.max(0, Math.min(1, this.distance / CONFIG.TAX_CHASER.SAFE_ESCAPE_DISTANCE));
        ctx.fillStyle = '#1e272e';
        ctx.fillRect(drawX, this.y - 36, 110, 8);
        ctx.fillStyle = progress > 0.6 ? '#2ed573' : '#ff5252';
        ctx.fillRect(drawX, this.y - 36, 110 * progress, 8);
    }

    reset() {
        this.active = false;
        this.distance = CONFIG.TAX_CHASER.START_DISTANCE;
    }
}