import { CONFIG } from '../Config.js';
import { drawSprite } from '../Assets.js';

export class PowerUp {
    constructor(typeConfig, y, speed) {
        this.config = typeConfig;
        this.size = CONFIG.POWERUPS.SIZE;
        this.x = CONFIG.CANVAS_WIDTH + 50;
        this.y = y;
        this.speed = speed;
        this.markedForDeletion = false;
        this.bobTimer = Math.random() * Math.PI * 2;
    }

    update(dt, currentSpeed) {
        this.speed = currentSpeed;
        this.x -= this.speed * dt;
        this.bobTimer += dt * 4.5;
        if (this.x + this.size < -80) {
            this.markedForDeletion = true;
        }
    }

    draw(ctx) {
        const bobOffset = Math.sin(this.bobTimer) * 4;
        const drawY = this.y + bobOffset;
        const centerX = this.x + this.size / 2;
        const centerY = drawY + this.size / 2;

        const isNegative = ['GORENGAN', 'FOMO', 'KUOTA'].includes(this.config.id);
        const isSpecial = this.config.category === 'TAKDIR' || this.config.category === 'LPDP';
        // Item dengan gambar unik sendiri (Nasi, Kopi, Healing, Cuti, Bansos) tidak perlu teks lagi
        const hasUniqueIcon = ['NASI', 'KOPI', 'HEALING', 'CUTI', 'BANSOS'].includes(this.config.id);

        ctx.save();
        if (isNegative) {
            const pulseR = this.size * 0.72 + Math.sin(this.bobTimer * 2) * 3;
            ctx.fillStyle = 'rgba(255, 59, 48, 0.34)';
            ctx.beginPath();
            ctx.arc(centerX, centerY, pulseR, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#ff5252';
            ctx.lineWidth = 2.5;
            ctx.stroke();
        } else if (isSpecial) {
            const pulseR = this.size * 0.78 + Math.sin(this.bobTimer * 1.8) * 4;
            const glowGrad = ctx.createRadialGradient(centerX, centerY, 4, centerX, centerY, pulseR);
            glowGrad.addColorStop(0, 'rgba(254, 202, 87, 0.55)');
            glowGrad.addColorStop(1, 'rgba(254, 202, 87, 0)');
            ctx.fillStyle = glowGrad;
            ctx.beginPath();
            ctx.arc(centerX, centerY, pulseR, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();

        const spriteDrawn = drawSprite(ctx, this.config.asset, this.x, drawY, this.size, this.size, false, 1.55);

        if (!spriteDrawn) {
            ctx.fillStyle = this.config.color;
            ctx.fillRect(this.x, drawY, this.size, this.size);

            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.strokeRect(this.x, drawY, this.size, this.size);
        }

        if (isNegative) {
            ctx.save();
            ctx.fillStyle = '#ff3f34';
            ctx.beginPath();
            ctx.arc(this.x + this.size + 4, drawY - 2, 9, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 11px Courier New';
            ctx.textAlign = 'center';
            ctx.fillText('!', this.x + this.size + 4, drawY + 2);
            ctx.restore();
        }

        // Hanya tampilkan label singkat untuk item spesial (Takdir/LPDP) & item yang berbagi ikon
        if (!hasUniqueIcon || !spriteDrawn) {
            ctx.save();
            ctx.font = 'bold 11px Courier New';
            ctx.textAlign = 'center';
            ctx.lineJoin = 'round';
            ctx.lineWidth = 3.5;
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.9)';
            const labelColor = isNegative ? '#ff6b6b' : (isSpecial ? '#feca57' : '#ffffff');
            const shortLabel = this.config.label.replace('TAKDIR: ', '');
            ctx.strokeText(shortLabel, centerX, drawY - 12);
            ctx.fillStyle = labelColor;
            ctx.fillText(shortLabel, centerX, drawY - 12);
            ctx.restore();
        }
    }

    getHitbox() {
        return { x: this.x, y: this.y, width: this.size, height: this.size };
    }
}