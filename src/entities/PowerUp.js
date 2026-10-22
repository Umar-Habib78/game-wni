import { CONFIG } from '../Config.js';
import { ASSET_LIST } from '../Assets.js';

export class PowerUp {
    constructor(typeConfig, yPos, speed) {
        this.config = typeConfig;
        this.size = CONFIG.POWERUPS.SIZE;
        this.x = CONFIG.CANVAS_WIDTH + 60;
        this.baseY = yPos;
        this.y = yPos;
        this.speed = speed;
        this.markedForDeletion = false;
        this.floatTimer = Math.random() * Math.PI * 2;
    }

    update(dt, currentSpeed) {
        this.speed = currentSpeed * 0.9; // Sedikit lebih lambat dari obstacle agar enak diambil
        this.x -= this.speed * dt;

        // Efek melayang naik-turun halus
        this.floatTimer += dt * 4;
        this.y = this.baseY + Math.sin(this.floatTimer) * 8;

        if (this.x + this.size < -50) {
            this.markedForDeletion = true;
        }
    }

    draw(ctx) {
        const imgAsset = ASSET_LIST.IMAGES[this.config.asset];
        if (imgAsset && imgAsset.useImage && imgAsset.imgObj) {
            ctx.drawImage(imgAsset.imgObj, this.x, this.y, this.size, this.size);
            return;
        }

        // Kotak Placeholder Power-Up
        ctx.fillStyle = this.config.color;
        ctx.fillRect(this.x, this.y, this.size, this.size);

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.strokeRect(this.x, this.y, this.size, this.size);

        // Label di atas Power-Up
        ctx.font = 'bold 13px Courier New';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(this.config.label, this.x + this.size / 2, this.y - 8);
    }

    getHitbox() {
        return {
            x: this.x,
            y: this.y,
            width: this.size,
            height: this.size
        };
    }
}