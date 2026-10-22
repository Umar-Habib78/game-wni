import { CONFIG } from '../Config.js';
import { ASSET_LIST, playSound } from '../Assets.js';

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
        this.invulnerableTimer = 0;
    }

    update(dt, input) {
        if (this.invulnerableTimer > 0) {
            this.invulnerableTimer -= dt;
        }

        if (input.keys.crouchHeld) {
            this.isCrouching = true;
            this.height = CONFIG.PLAYER.CROUCH_HEIGHT;
            if (!this.isGrounded) {
                this.vy += CONFIG.PLAYER.GRAVITY * 1.5 * dt;
            }
        } else {
            this.isCrouching = false;
            this.height = CONFIG.PLAYER.NORMAL_HEIGHT;
        }

        if (input.consumeJump()) {
            if (this.jumpCount < this.maxJumps) {
                this.vy = CONFIG.PLAYER.JUMP_FORCE;
                this.jumpCount++;
                this.isGrounded = false;
                this.isCrouching = false;
                this.height = CONFIG.PLAYER.NORMAL_HEIGHT;
                playSound('SFX_JUMP');
            }
        }

        this.vy += CONFIG.PLAYER.GRAVITY * dt;
        this.y += this.vy * dt;

        const groundLevel = CONFIG.GROUND_Y - this.height;
        if (this.y >= groundLevel) {
            this.y = groundLevel;
            this.vy = 0;
            this.isGrounded = true;
            this.jumpCount = 0;
        }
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

        const assetKey = this.isCrouching ? 'PLAYER_CROUCH' : 'PLAYER_RUN';
        const imgAsset = ASSET_LIST.IMAGES[assetKey];
        if (imgAsset.useImage && imgAsset.imgObj) {
            ctx.drawImage(imgAsset.imgObj, this.x, this.y, this.width, this.height);
            return;
        }

        ctx.fillStyle = this.isCrouching ? CONFIG.PLAYER.CROUCH_COLOR : CONFIG.PLAYER.COLOR;
        ctx.fillRect(this.x, this.y, this.width, this.height);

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