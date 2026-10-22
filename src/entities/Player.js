import { CONFIG } from '../Config.js';
import { ASSET_LIST, playSound } from '../Assets.js';

export class Player {
    constructor() {
        this.baseX = CONFIG.PLAYER.START_X;
        this.x = this.baseX;
        this.width = CONFIG.PLAYER.WIDTH;
        this.height = CONFIG.PLAYER.NORMAL_HEIGHT;
        this.y = CONFIG.GROUND_Y - this.height;
        
        this.vy = 0;
        this.jumpCount = 0;
        this.maxJumps = CONFIG.PLAYER.MAX_JUMPS;
        this.isGrounded = true;
        this.isCrouching = false;
        this.invulnerableTimer = 0;

        // Variabel Mekanik Parry
        this.isParrying = false;
        this.parryTimer = 0;
        this.parryCooldown = 0;
        this.parrySuccessThisWindow = false;

        // Efek visual mundur/melambat saat kena hit
        this.slowOffset = 0;
    }

    update(dt, input) {
        if (this.invulnerableTimer > 0) {
            this.invulnerableTimer -= dt;
        }

        // Pulihkan posisi X perlahan setelah melambat karena kena obstacle
        if (this.slowOffset > 0) {
            this.slowOffset = Math.max(0, this.slowOffset - 40 * dt);
        }
        this.x = this.baseX - this.slowOffset;

        // 1. Update Timer Parry & Cooldown
        if (this.parryCooldown > 0) {
            this.parryCooldown = Math.max(0, this.parryCooldown - dt);
        }

        if (this.isParrying) {
            this.parryTimer -= dt;
            if (this.parryTimer <= 0) {
                this.isParrying = false;
                // Jika sampai window habis TIDAK berhasil menangkis apapun -> Kena CD 1 detik!
                if (!this.parrySuccessThisWindow) {
                    this.parryCooldown = CONFIG.PLAYER.PARRY_FAIL_COOLDOWN;
                    playSound('SFX_PARRY_MISS');
                }
            }
        }

        // 2. Cek Input Parry (F / Shift Kiri / X-Kotak)
        if (input.consumeParry()) {
            if (!this.isParrying && this.parryCooldown <= 0) {
                this.isParrying = true;
                this.parryTimer = CONFIG.PLAYER.PARRY_DURATION;
                this.parrySuccessThisWindow = false;
            }
        }

        // 3. Cek Input Crouch
        if (input.keys.crouchHeld && !this.isParrying) {
            this.isCrouching = true;
            this.height = CONFIG.PLAYER.CROUCH_HEIGHT;
            if (!this.isGrounded) {
                this.vy += CONFIG.PLAYER.GRAVITY * 1.5 * dt;
            }
        } else {
            this.isCrouching = false;
            this.height = CONFIG.PLAYER.NORMAL_HEIGHT;
        }

        // 4. Cek Input Jump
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

        // 5. Gravitasi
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

    // Dipanggil oleh Game.js saat berhasil menangkis serangan Verbal
    onParrySuccess() {
        this.parrySuccessThisWindow = true;
        this.isParrying = false;
        this.parryTimer = 0;
        this.parryCooldown = 0; // UNLIMITED PARRY jika tepat waktu!
        playSound('SFX_PARRY_OK');
    }

    // Efek melambat saat nabrak obstacle
    applyHitSlowdown() {
        this.slowOffset = Math.min(60, this.slowOffset + 35);
    }

    triggerInvulnerability() {
        this.invulnerableTimer = CONFIG.PLAYER.INVULNERABLE_TIME;
    }

    isInvulnerable() {
        return this.invulnerableTimer > 0;
    }

    // Hitbox perisai Parry di depan & atas badan pemain
    getParryHitbox() {
        return {
            x: this.x - 10,
            y: this.y - 25,
            width: this.width + 55,
            height: this.height + 35
        };
    }

    draw(ctx) {
        // Indikator Cooldown Parry (Jika gagal parry -> muncul bar merah 1 detik di atas kepala)
        if (this.parryCooldown > 0) {
            const cdWidth = 50;
            const ratio = this.parryCooldown / CONFIG.PLAYER.PARRY_FAIL_COOLDOWN;
            ctx.fillStyle = '#2f3640';
            ctx.fillRect(this.x, this.y - 22, cdWidth, 7);
            ctx.fillStyle = '#ff5252';
            ctx.fillRect(this.x, this.y - 22, cdWidth * ratio, 7);
            ctx.font = 'bold 11px Courier New';
            ctx.fillStyle = '#ff5252';
            ctx.textAlign = 'center';
            ctx.fillText('MISS!', this.x + this.width / 2, this.y - 26);
        }

        // Efek Visual Aura Perisai saat Parry Aktif
        if (this.isParrying) {
            const pBox = this.getParryHitbox();
            ctx.strokeStyle = '#feca57';
            ctx.lineWidth = 4;
            ctx.strokeRect(pBox.x, pBox.y, pBox.width, pBox.height);
            ctx.fillStyle = 'rgba(254, 202, 87, 0.28)';
            ctx.fillRect(pBox.x, pBox.y, pBox.width, pBox.height);

            ctx.fillStyle = '#feca57';
            ctx.font = 'bold 14px Courier New';
            ctx.textAlign = 'center';
            ctx.fillText('🛡️ PARRY!', this.x + this.width / 2, this.y - 12);
        }

        if (this.isInvulnerable() && Math.floor(this.invulnerableTimer * 15) % 2 === 0) {
            return;
        }

        const assetKey = this.isParrying ? 'PLAYER_PARRY' : (this.isCrouching ? 'PLAYER_CROUCH' : 'PLAYER_RUN');
        const imgAsset = ASSET_LIST.IMAGES[assetKey];
        if (imgAsset.useImage && imgAsset.imgObj) {
            ctx.drawImage(imgAsset.imgObj, this.x, this.y, this.width, this.height);
            return;
        }

        ctx.fillStyle = this.isParrying ? '#feca57' : (this.isCrouching ? CONFIG.PLAYER.CROUCH_COLOR : CONFIG.PLAYER.COLOR);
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