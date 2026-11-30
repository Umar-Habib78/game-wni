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

        // Variabel Animasi Sprite Sheet & Procedural (Salto, Roll, Squash & Stretch)
        this.animTimer = 0;
        this.currentFrame = 0;
        this.isFlipping = false;
        this.spinAngle = 0;
        this.rollAngle = 0;
        this.scaleX = 1;
        this.scaleY = 1;
        this.wasGrounded = true;
        this.slideParticles = [];
    }

    update(dt, input, currentSpeed = 260) {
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
            this.isFlipping = false;
            this.spinAngle = 0;
            this.height = CONFIG.PLAYER.CROUCH_HEIGHT;
            this.y += (CONFIG.PLAYER.NORMAL_HEIGHT - CONFIG.PLAYER.CROUCH_HEIGHT);
            if (!this.isGrounded()) this.vy += 900;
        } else if (!input.isCrouchDown() && this.isCrouching) {
            this.isCrouching = false;
            this.rollAngle = 0;
            this.y -= (CONFIG.PLAYER.NORMAL_HEIGHT - CONFIG.PLAYER.CROUCH_HEIGHT);
            this.height = CONFIG.PLAYER.NORMAL_HEIGHT;
            this.scaleX = 0.88;
            this.scaleY = 1.14;
        }

        if (input.consumeJump() && this.jumpCount < this.maxJumps) {
            if (this.isCrouching) {
                this.isCrouching = false;
                this.rollAngle = 0;
                this.y -= (CONFIG.PLAYER.NORMAL_HEIGHT - CONFIG.PLAYER.CROUCH_HEIGHT);
                this.height = CONFIG.PLAYER.NORMAL_HEIGHT;
            }
            this.vy = CONFIG.PLAYER.JUMP_FORCE;
            this.jumpCount++;

            this.scaleX = 0.82;
            this.scaleY = 1.22;
            if (this.jumpCount === 2) {
                this.isFlipping = true;
                this.spinAngle = 0;
            }
            playSound('SFX_JUMP');
        }

        this.vy += CONFIG.PLAYER.GRAVITY * dt;
        this.y += this.vy * dt;

        const groundLevel = CONFIG.GROUND_Y - this.height;
        if (this.y >= groundLevel) {
            this.y = groundLevel;
            this.vy = 0;
            this.jumpCount = 0;

            if (!this.wasGrounded) {
                this.scaleX = 1.24;
                this.scaleY = 0.78;
                this.isFlipping = false;
                this.spinAngle = 0;
            }
        }
        this.wasGrounded = this.isGrounded();

        // Update putaran salto Double Jump
        if (this.isFlipping) {
            this.spinAngle += (Math.PI * 2) * (dt / 0.35);
            if (this.spinAngle >= Math.PI * 2) {
                this.spinAngle = 0;
                this.isFlipping = false;
            }
        }

        // Kembalikan skala ke normal secara halus
        this.scaleX += (1 - this.scaleX) * Math.min(1, 14 * dt);
        this.scaleY += (1 - this.scaleY) * Math.min(1, 14 * dt);

        // Update frame lari / putaran guling (Rolling) + debu aspal
        if (this.isCrouching) {
            const rollSpeed = Math.max(12, (currentSpeed / 260) * 15);
            this.rollAngle = (this.rollAngle + rollSpeed * dt) % (Math.PI * 2);
            this.currentFrame = 4; // Pose badan meringkuk agar terlihat bulat saat guling

            if (this.isGrounded() && Math.random() < 0.7) {
                this.slideParticles.push({
                    x: this.x + 8,
                    y: CONFIG.GROUND_Y - 4 - Math.random() * 12,
                    vx: -Math.max(120, currentSpeed * 0.45) - Math.random() * 60,
                    vy: -20 - Math.random() * 40,
                    size: 4 + Math.random() * 6,
                    alpha: 0.75
                });
            }
        } else if (this.isGrounded() && currentSpeed > 0) {
            const fps = Math.max(7, Math.min(20, (currentSpeed / 260) * 11));
            this.animTimer += dt * fps;
            this.currentFrame = Math.floor(this.animTimer);
        } else if (!this.isGrounded()) {
            this.currentFrame = 0;
        }

        for (let i = this.slideParticles.length - 1; i >= 0; i--) {
            const p = this.slideParticles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.alpha -= dt * 2.4;
            if (p.alpha <= 0) this.slideParticles.splice(i, 1);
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
        // Efek asap debu saat guling di aspal
        for (const p of this.slideParticles) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, p.alpha);
            ctx.fillStyle = '#dfe6e9';
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        if (this.isInvulnerable() && Math.floor(this.invulnerableTimer * 15) % 2 === 0) {
            return;
        }

        ctx.save();

        const isSpinningState = this.isFlipping || this.isCrouching;
        const pivotX = this.x + this.width / 2;
        const pivotY = this.isCrouching
            ? (this.y + this.height - 24)
            : (this.isFlipping ? (this.y + this.height / 2) : (this.y + this.height));
        ctx.translate(pivotX, pivotY);

        if (this.isCrouching) {
            // Efek cincin angin putaran (motion blur) biar gulingannya terasa kencang
            ctx.save();
            ctx.rotate(this.rollAngle * 1.4);
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, 24, 0, Math.PI * 0.9);
            ctx.stroke();

            ctx.strokeStyle = 'rgba(0, 210, 211, 0.5)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, 27, Math.PI, Math.PI * 1.75);
            ctx.stroke();
            ctx.restore();

            // Putar karakter ke depan dalam ukuran gulungan ~50px (aman di bawah semua obstacle)
            ctx.rotate(this.rollAngle);
            ctx.scale(0.52, 0.45);
        } else if (this.isFlipping) {
            ctx.rotate(this.spinAngle);
        } else {
            if (!this.isGrounded()) {
                const tilt = Math.max(-0.2, Math.min(0.2, this.vy * 0.00025));
                ctx.rotate(tilt);
            }
            ctx.scale(this.scaleX, this.scaleY);
        }

        const drawH = CONFIG.PLAYER.NORMAL_HEIGHT;
        const localX = -this.width / 2;
        const localY = isSpinningState ? (-drawH / 2) : (-drawH);
        const alignBottom = !isSpinningState;

        let drawn = drawSprite(ctx, this.avatarId, localX, localY, this.width, drawH, alignBottom, 1.25, this.currentFrame, true) ||
                    drawSprite(ctx, 'PLAYER_RUN', localX, localY, this.width, drawH, alignBottom, 1.25, this.currentFrame, true);

        if (!drawn) {
            ctx.fillStyle = this.isCrouching ? CONFIG.PLAYER.CROUCH_COLOR : CONFIG.PLAYER.COLOR;
            ctx.fillRect(localX, localY, this.width, drawH);

            ctx.fillStyle = '#1e272e';
            ctx.fillRect(localX + this.width - 14, localY + 12, 8, 8);
        }

        ctx.restore();

        if (this.isParrying) {
            ctx.save();
            ctx.strokeStyle = '#00d2d3';
            ctx.lineWidth = 4;
            ctx.strokeRect(this.x - 8, this.y - 6, this.width + 24, this.height + 12);

            ctx.fillStyle = 'rgba(0, 210, 211, 0.28)';
            ctx.fillRect(this.x + this.width, this.y - 5, 22, this.height + 10);
            ctx.restore();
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