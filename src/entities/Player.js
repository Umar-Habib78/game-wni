import { CONFIG } from '../Config.js';
import { drawSprite, playSound } from '../Assets.js';

export class Player {
    constructor(avatarId = 'AV_PEJUANG') {
        this.avatarId = avatarId;
        this.width = CONFIG.PLAYER.WIDTH;
        this.height = CONFIG.PLAYER.NORMAL_HEIGHT;
        this.x = CONFIG.PLAYER.START_X;
        this.y = CONFIG.GROUND_Y - this.height;
        
        this.vy = 0;
        this.jumpCount = 0;
        this.maxJumps = CONFIG.PLAYER.MAX_JUMPS;
        this.isCrouching = false;
        
        this.invulnerableTimer = 0;

        this.isParrying = false;
        this.parryTimer = 0;
        this.parryCooldown = 0;
        this.parrySuccessFlag = false;

        this.slowTimer = 0;
    }

    update(dt, input) {
        if (this.invulnerableTimer > 0) this.invulnerableTimer -= dt;
        if (this.parryCooldown > 0) this.parryCooldown -= dt;

        if (this.slowTimer > 0) {
            this.slowTimer -= dt;
            const targetX = CONFIG.PLAYER.START_X - 45;
            this.x += (targetX - this.x) * 8 * dt;
        } else {
            this.x += (CONFIG.PLAYER.START_X - this.x) * 5 * dt;
        }

        if (this.isParrying) {
            this.parryTimer -= dt;
            if (this.parryTimer <= 0) {
                this.isParrying = false;
                if (!this.parrySuccessFlag) {
                    this.parryCooldown = CONFIG.PLAYER.PARRY_FAIL_COOLDOWN;
                    playSound('SFX_PARRY_MISS');
                }
            }
        }

        if (input.consumeParry() && !this.isParrying && this.parryCooldown <= 0) {
            this.isParrying = true;
            this.parryTimer = CONFIG.PLAYER.PARRY_DURATION;
            this.parrySuccessFlag = false;
        }

        if (input.isCrouchDown() && !this.isCrouching) {
            this.isCrouching = true;
            this.height = CONFIG.PLAYER.CROUCH_HEIGHT;
            this.y += (CONFIG.PLAYER.NORMAL_HEIGHT - CONFIG.PLAYER.CROUCH_HEIGHT);
            if (!this.isGrounded()) this.vy += 900;
        } else if (!input.isCrouchDown() && this.isCrouching) {
            this.isCrouching = false;
            this.y -= (CONFIG.PLAYER.NORMAL_HEIGHT - CONFIG.PLAYER.CROUCH_HEIGHT);
            this.height = CONFIG.PLAYER.NORMAL_HEIGHT;
        }

        if (input.consumeJump() && this.jumpCount < this.maxJumps) {
            if (this.isCrouching) {
                this.isCrouching = false;
                this.height = CONFIG.PLAYER.NORMAL_HEIGHT;
            }
            this.vy = CONFIG.PLAYER.JUMP_FORCE;
            this.jumpCount++;
            playSound('SFX_JUMP');
        }

        this.vy += CONFIG.PLAYER.GRAVITY * dt;
        this.y += this.vy * dt;

        const groundLevel = CONFIG.GROUND_Y - this.height;
        if (this.y >= groundLevel) {
            this.y = groundLevel;
            this.vy = 0;
            this.jumpCount = 0;
        }
    }

    onParrySuccess() {
        this.parrySuccessFlag = true;
        this.isParrying = false;
        this.parryCooldown = 0;
        playSound('SFX_PARRY_OK');
    }

    applyHitSlowdown() {
        this.slowTimer = 1.2;
    }

    isGrounded() {
        return this.y >= CONFIG.GROUND_Y - this.height;
    }

    triggerInvulnerability() {
        this.invulnerableTimer = CONFIG.PLAYER.INVULNERABLE_TIME;
    }

    isInvulnerable() {
        return this.invulnerableTimer > 0;
    }

    draw(ctx) {
        if (this.isInvulnerable() && Math.floor(this.invulnerableTimer * 15) % 2 === 0) {
            return;
        }

        // 1. Cek apakah ada gambar khusus pose (Parry / Crouch) atau gambar spesifik Avatar
        let drawn = false;
        if (this.isParrying) {
            drawn = drawSprite(ctx, 'PLAYER_PARRY', this.x, this.y, this.width, this.height, true, 1.25);
        } else if (this.isCrouching) {
            drawn = drawSprite(ctx, 'PLAYER_CROUCH', this.x, this.y, this.width, this.height, true, 1.2);
        }

        if (!drawn) {
            // Cek gambar sesuai ID Avatar yang dipilih (misal AV_KULI, AV_DAMKAR), jika tidak ada pakai PLAYER_RUN
            drawn = drawSprite(ctx, this.avatarId, this.x, this.y, this.width, this.height, true, 1.25) ||
                    drawSprite(ctx, 'PLAYER_RUN', this.x, this.y, this.width, this.height, true, 1.25);
        }

        // 2. Fallback Kotak Warna jika gambar belum diaktifkan
        if (!drawn) {
            ctx.fillStyle = this.isCrouching ? CONFIG.PLAYER.CROUCH_COLOR : CONFIG.PLAYER.COLOR;
            ctx.fillRect(this.x, this.y, this.width, this.height);

            ctx.fillStyle = '#1e272e';
            ctx.fillRect(this.x + this.width - 14, this.y + 12, 8, 8);
        }

        // Efek Perisai Biru/Emas saat menekan Parry
        if (this.isParrying) {
            ctx.strokeStyle = '#00d2d3';
            ctx.lineWidth = 4;
            ctx.strokeRect(this.x - 8, this.y - 6, this.width + 24, this.height + 12);

            ctx.fillStyle = 'rgba(0, 210, 211, 0.28)';
            ctx.fillRect(this.x + this.width, this.y - 5, 22, this.height + 10);
        }

        if (this.parryCooldown > 0) {
            ctx.fillStyle = '#ff5252';
            ctx.font = 'bold 12px Courier New';
            ctx.textAlign = 'center';
            ctx.fillText(`CD ${this.parryCooldown.toFixed(1)}s`, this.x + this.width / 2, this.y - 10);
        }
    }

    getHitbox() {
        return { x: this.x, y: this.y, width: this.width, height: this.height };
    }

    getParryHitbox() {
        return {
            x: this.x - 10,
            y: this.y - 15,
            width: this.width + 45,
            height: this.height + 30
        };
    }
}