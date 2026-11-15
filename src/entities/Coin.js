import { CONFIG } from '../Config.js';
import { drawSprite } from '../Assets.js';

export class Coin {
    constructor(y, speed) {
        this.size = CONFIG.COIN.SIZE;
        this.x = CONFIG.CANVAS_WIDTH + Math.random() * 100;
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
        const spriteDrawn = drawSprite(ctx, 'COIN_RUPIAH', this.x, this.y, this.size, this.size, false, 1.25);
        if (spriteDrawn) return;

        ctx.fillStyle = '#feca57';
        ctx.beginPath();
        ctx.arc(this.x + this.size / 2, this.y + this.size / 2, this.size / 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#ff9f43';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#1e272e';
        ctx.font = 'bold 12px Courier New';
        ctx.textAlign = 'center';
        ctx.fillText('Rp', this.x + this.size / 2, this.y + this.size / 2 + 4);
    }

    getHitbox() {
        return { x: this.x, y: this.y, width: this.size, height: this.size };
    }
}