import { CONFIG } from '../Config.js';

export class Player {
    constructor() {
        this.x = CONFIG.PLAYER.START_X;
        this.width = CONFIG.PLAYER.WIDTH;
        this.height = CONFIG.PLAYER.NORMAL_HEIGHT;
        this.y = CONFIG.GROUND_Y - this.height;
        
        this.vy = 0;
        this.jumpCount = 0;
        this.maxJumps = CONFIG.PLAYER.MAX_JUMPS;
        this.isGrounded = true;
        this.isCrouching = false;
    }

    update(dt, input) {
        // 1. Cek Input Menunduk (Crouch)
        if (input.keys.crouchHeld) {
            this.isCrouching = true;
            this.height = CONFIG.PLAYER.CROUCH_HEIGHT;
            // Jika sedang di udara lalu menunduk, percepat turun (fast fall)
            if (!this.isGrounded) {
                this.vy += CONFIG.PLAYER.GRAVITY * 1.5 * dt;
            }
        } else {
            this.isCrouching = false;
            this.height = CONFIG.PLAYER.NORMAL_HEIGHT;
        }

        // 2. Cek Input Lompat (Double Jump)
        if (input.consumeJump()) {
            if (this.jumpCount < this.maxJumps) {
                this.vy = CONFIG.PLAYER.JUMP_FORCE;
                this.jumpCount++;
                this.isGrounded = false;
                // Jika lompat saat menunduk, kembalikan tinggi badan
                this.isCrouching = false;
                this.height = CONFIG.PLAYER.NORMAL_HEIGHT;
            }
        }

        // 3. Terapkan Gravitasi & Pergerakan Vertikal
        this.vy += CONFIG.PLAYER.GRAVITY * dt;
        this.y += this.vy * dt;

        // 4. Deteksi Tanah (Ground Collision)
        const groundLevel = CONFIG.GROUND_Y - this.height;
        if (this.y >= groundLevel) {
            this.y = groundLevel;
            this.vy = 0;
            this.isGrounded = true;
            this.jumpCount = 0;
        }
    }

    draw(ctx) {
        ctx.fillStyle = this.isCrouching ? CONFIG.PLAYER.CROUCH_COLOR : CONFIG.PLAYER.COLOR;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // Indikator mata (placeholder arah hadap kanan)
        ctx.fillStyle = '#1e272e';
        ctx.fillRect(this.x + this.width - 15, this.y + 10, 8, 8);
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