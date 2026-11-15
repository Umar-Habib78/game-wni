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
    }

    update(dt, currentSpeed) {
        this.speed = currentSpeed;
        this.x -= this.speed * dt;
        if (this.x + this.size < -50) {
            this.markedForDeletion = true;
        }
    }

    draw(ctx) {
        const spriteDrawn = drawSprite(ctx, this.config.asset, this.x, this.y, this.size, this.size, false, 1.3);

        if (!spriteDrawn) {
            ctx.fillStyle = this.config.color;
            ctx.fillRect(this.x, this.y, this.size, this.size);

            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.strokeRect(this.x, this.y, this.size, this.size);
        }

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px Courier New';
        ctx.textAlign = 'center';
        ctx.fillText(this.config.label, this.x + this.size / 2, this.y - 8);
    }

    getHitbox() {
        return { x: this.x, y: this.y, width: this.size, height: this.size };
    }
}