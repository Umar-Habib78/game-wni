import { CONFIG } from '../Config.js';

export class Obstacle {
    constructor(type = 'GROUND', speed = CONFIG.OBSTACLE.BASE_SPEED) {
        this.type = type;
        this.speed = speed;
        this.x = CONFIG.CANVAS_WIDTH + 50;
        this.markedForDeletion = false;

        if (this.type === 'GROUND') {
            // Rintangan bawah: harus dilompati
            this.width = 45;
            this.height = 65;
            this.y = CONFIG.GROUND_Y - this.height;
            this.color = '#ff5252'; // Merah
        } else if (this.type === 'HIGH_CROUCH') {
            // Rintangan melayang: harus menunduk (atau double jump tinggi)
            this.width = 65;
            this.height = 50;
            this.y = CONFIG.GROUND_Y - 110; // Celah 60px dari tanah (Player crouch = 45px)
            this.color = '#ff793f'; // Oranye
        }
    }

    update(dt) {
        this.x -= this.speed * dt;
        if (this.x + this.width < 0) {
            this.markedForDeletion = true;
        }
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }

    getHitbox() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
}