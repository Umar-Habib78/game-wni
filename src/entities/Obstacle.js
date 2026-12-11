import { CONFIG } from '../Config.js';
import { drawSprite } from '../Assets.js';

export class Obstacle {
    constructor(type = 'GROUND', speed = 450, musibahConfig = null, customLabel = null) {
        this.type = type;
        this.speed = speed;
        this.musibahConfig = musibahConfig;
        this.x = CONFIG.CANVAS_WIDTH + 60;
        this.markedForDeletion = false;

        this.isParried = false;
        this.vy = 0;
        this.taxHandled = false;
        this.animTimer = 0;

        if (this.type === 'GROUND') {
            this.width = 58;
            this.height = 60;
            this.y = CONFIG.GROUND_Y - this.height;
            this.color = '#ff5252';
            this.label = 'LUBANG/BANJIR';
        } else if (this.type === 'VERBAL') {
            this.width = 135;
            this.height = 48;
            this.y = CONFIG.GROUND_Y - 105;
            this.color = '#a55eea';
            const texts = CONFIG.VERBAL_TEXTS;
            this.label = customLabel || texts[Math.floor(Math.random() * texts.length)];
        } else if (this.type === 'TAX_OFFICER') {
            this.width = 52;
            this.height = 95;
            this.y = CONFIG.GROUND_Y - this.height;
            this.color = '#eab543';
            this.label = 'DIRJEN PAJAK';
        } else if (this.type === 'PARKIR') {
            this.width = 48;
            this.height = 90;
            this.y = CONFIG.GROUND_Y - this.height;
            this.color = '#ff9f43';
            this.label = 'KANG PARKIR';
        } else if (this.type === 'PUNGLI') {
            this.width = 52;
            this.height = 95;
            this.y = CONFIG.GROUND_Y - this.height;
            this.color = '#5f27cd';
            this.label = 'OKNUM PUNGLI';
        } else if (this.type === 'WATER_TRUCK') {
            this.width = 115;
            this.height = 85;
            this.y = CONFIG.GROUND_Y - this.height;
            this.color = '#2f3542';
            this.label = 'WATER CANNON';
            this.shotsFired = 0;
            this.shotCooldown = 0.2;
        } else if (this.type === 'WATER_JET') {
            this.width = 95;
            this.height = 28;
            this.y = CONFIG.GROUND_Y - 78;
            this.color = '#00a8ff';
            this.label = 'SEMPROTAN AIR';
        } else if (this.type === 'TEAR_GAS') {
            this.width = 85;
            this.height = 75;
            this.y = CONFIG.GROUND_Y - 115;
            this.floatTimer = 0;
            this.color = 'rgba(200, 214, 229, 0.85)';
            this.label = 'GAS AIR MATA';
        } else if (this.type === 'LOW_PORTAL') {
            this.width = 75;
            this.height = 420;
            this.y = CONFIG.GROUND_Y - 58 - this.height;
            this.color = '#e15f41';
            this.label = 'KABEL SEMRAWUT';
        } else if (this.type === 'MUSIBAH') {
            this.width = 115;
            this.height = 42;
            this.y = CONFIG.GROUND_Y - 94;
            this.color = this.musibahConfig ? this.musibahConfig.color : '#2c2c54';
            this.label = this.musibahConfig ? this.musibahConfig.label : '⚡ MUSIBAH';
        } else if (this.type === 'DAMKAR_EVAC') {
            this.width = 65;
            this.height = 75;
            this.y = CONFIG.GROUND_Y - this.height;
            this.color = '#ff7f50';
            const tasks = ['🐍 EVAKUASI ULAR', '🐱 KUCING DI POHON', '💍 CINCIN NYANGKUT', '🐝 SARANG TAWON'];
            this.label = tasks[Math.floor(Math.random() * tasks.length)];
        }
    }

    deflect() {
        this.isParried = true;
        this.vy = -450;
        this.label = 'TANGKIS! 💥';
    }

    update(dt) {
        this.animTimer += dt;

        if (this.isParried) {
            this.x += this.speed * 1.6 * dt;
            this.y += this.vy * dt;
            if (this.x > CONFIG.CANVAS_WIDTH + 200 || this.y < -100) {
                this.markedForDeletion = true;
            }
            return;
        }

        let moveSpeed = this.speed;
        if (this.type === 'WATER_TRUCK' && this.x < 1080 && this.shotsFired < 3) {
            moveSpeed = this.speed * 0.18;
        } else if (this.type === 'WATER_JET') {
            moveSpeed = this.speed * 1.45;
        }

        this.x -= moveSpeed * dt;

        if (this.type === 'TEAR_GAS') {
            this.floatTimer += dt * 5;
            this.y = (CONFIG.GROUND_Y - 105) + Math.sin(this.floatTimer) * 30;
        }

        if (this.x + this.width < -140) {
            this.markedForDeletion = true;
        }
    }

    drawOutlinedText(ctx, text, x, y, fillColor, font = 'bold 13px Courier New') {
        ctx.save();
        ctx.font = font;
        ctx.textAlign = 'center';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.88)';
        ctx.strokeText(text, x, y);
        ctx.fillStyle = fillColor;
        ctx.fillText(text, x, y);
        ctx.restore();
    }

    draw(ctx) {
        const assetMap = {
            GROUND: 'OBS_GROUND',
            LOW_PORTAL: 'OBS_LOW_PORTAL',
            VERBAL: 'OBS_VERBAL',
            TAX_OFFICER: 'OBS_TAX',
            PARKIR: 'OBS_PARKIR',
            PUNGLI: 'OBS_PUNGLI',
            WATER_TRUCK: 'OBS_TRUCK',
            WATER_JET: 'OBS_WATER',
            TEAR_GAS: 'OBS_TEARGAS',
            MUSIBAH: 'OBS_MUSIBAH',
            DAMKAR_EVAC: 'OBS_DAMKAR_EVAC'
        };

        let spriteDrawn = false;

        if (this.type === 'GROUND') {
            spriteDrawn = drawSprite(ctx, 'OBS_GROUND', this.x - 36, this.y + 22, 130, 68, true, 1.15);
        } else if (this.type === 'LOW_PORTAL') {
            const topY = 118;
            const hangH = (CONFIG.GROUND_Y - 58) - topY;
            const sparkFrame = Math.floor(this.animTimer * 8) % 4;
            spriteDrawn = drawSprite(ctx, 'OBS_LOW_PORTAL', this.x - 45, topY, this.width + 90, hangH, false, 1.0, sparkFrame, true);
        } else if (this.type === 'VERBAL') {
            spriteDrawn = drawSprite(ctx, 'OBS_VERBAL', this.x - 10, this.y - 16, this.width + 20, this.height + 32, false, 1.25);
        } else if (this.type === 'WATER_TRUCK') {
            spriteDrawn = drawSprite(ctx, 'OBS_TRUCK', this.x - 18, this.y + 6, this.width + 36, this.height, true, 1.22);
        } else if (this.type === 'WATER_JET') {
            spriteDrawn = drawSprite(ctx, 'OBS_WATER', this.x - 12, this.y - 14, this.width + 24, this.height + 28, false, 1.35);
        } else if (this.type === 'TEAR_GAS') {
            spriteDrawn = drawSprite(ctx, 'OBS_TEARGAS', this.x, this.y, this.width, this.height, false, 1.45);
        } else if (this.type === 'MUSIBAH') {
            const pulse = 1.85 + Math.sin(this.animTimer * 8) * 0.08;
            spriteDrawn = drawSprite(ctx, 'OBS_MUSIBAH', this.x, this.y, this.width, this.height, false, pulse);
        } else if (this.type === 'DAMKAR_EVAC') {
            spriteDrawn = drawSprite(ctx, 'OBS_DAMKAR_EVAC', this.x - 20, this.y, this.width + 40, this.height, true, 1.95);
        } else {
            const alignBottom = ['TAX_OFFICER', 'PARKIR', 'PUNGLI'].includes(this.type);
            spriteDrawn = drawSprite(ctx, assetMap[this.type], this.x, this.y, this.width, this.height, alignBottom, 1.25);
        }

        if (!spriteDrawn) {
            if (this.type === 'TEAR_GAS') {
                ctx.fillStyle = this.color;
                ctx.beginPath();
                ctx.arc(this.x + 25, this.y + 40, 26, 0, Math.PI * 2);
                ctx.arc(this.x + 50, this.y + 30, 28, 0, Math.PI * 2);
                ctx.arc(this.x + 40, this.y + 52, 24, 0, Math.PI * 2);
                ctx.fill();
                return;
            }

            ctx.fillStyle = this.isParried ? '#2ed573' : this.color;
            ctx.fillRect(this.x, this.y, this.width, this.height);

            ctx.strokeStyle = this.type === 'MUSIBAH' ? '#ff3f34' : '#ffffff';
            ctx.lineWidth = this.type === 'MUSIBAH' ? 3 : 2;
            ctx.strokeRect(this.x, this.y, this.width, this.height);
        }

        // Tampilan bersih: hanya tampilkan kalimat sindiran di dalam gelembung Verbal & jenis Musibah (karena 12 musibah pakai 1 ikon awan)
        const centerX = this.x + this.width / 2;

        if (this.type === 'VERBAL') {
            this.drawOutlinedText(ctx, this.label, centerX - 8, this.y + this.height / 2 + 4, '#ffffff', 'bold 13px Courier New');
        } else if (this.type === 'MUSIBAH') {
            this.drawOutlinedText(ctx, this.label, centerX, this.y - 16, '#ff6b6b', 'bold 12px Courier New');
        }
    }

    getHitbox() {
        return { x: this.x, y: this.y, width: this.width, height: this.height };
    }
}