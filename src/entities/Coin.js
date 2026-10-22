import { CONFIG } from '../Config.js';
import { ASSET_LIST } from '../Assets.js';

export class Coin {
    constructor(yPos, speed) {
        this.size = CONFIG.COIN.SIZE;
        this.x = CONFIG.CANVAS_WIDTH + 50;
        this.y = yPos;
        this.speed = speed;
        this.markedForDeletion = false;
    }

    update(dt, currentSpeed) {
        this.speed = currentSpeed;
        this.x -= this.speed * dt;
        if (this.x + this.size < 0) {
            this.markedForDeletion = true;
        }
    }

    draw(ctx) {
        const imgAsset = ASSET_LIST.IMAGES.COIN_RUPIAH;
        if (imgAsset.useImage && imgAsset.imgObj) {
            ctx.drawImage(imgAsset.imgObj, this.x, this.y, this.size, this.size);
            return;
        }

        const centerX = this.x + this.size / 2;
        const centerY = this.y + this.size / 2;
        const radius = this.size / 2;

        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.fillStyle = '#feca57';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#ff9f43';
        ctx.stroke();

        ctx.fillStyle = '#1e272e';
        ctx.font = 'bold 13px Courier New';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Rp', centerX, centerY);
        ctx.textBaseline = 'alphabetic';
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