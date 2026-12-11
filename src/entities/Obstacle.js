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
            this.label = '👔 DIRJEN PAJAK';
        } else if (this.type === 'PARKIR') {
            this.width = 48;
            this.height = 90;
            this.y = CONFIG.GROUND_Y - this.height;
            this.color = '#ff9f43';
            this.label = '📢 KANG PARKIR';
        } else if (this.type === 'PUNGLI') {
            this.width = 52;
            this.height = 95;
            this.y = CONFIG.GROUND_Y - this.height;
            this.color = '#5f27cd';
            this.label = '👮 OKNUM PUNGLI';
        } else if (this.type === 'WATER_TRUCK') {
            this.width = 115;
            this.height = 85;
            this.y = CONFIG.GROUND_Y - this.height;
            this.color = '#2f3542';
            this.label = '🚓 WATER CANNON';
            this.shotsFired = 0;
            this.shotCooldown = 0.2;
        } else if (this.type === 'WATER_JET') {
            this.width = 95;
            this.height = 28;
            this.y = CONFIG.GROUND_Y - 78;
            this.color = '#00a8ff';
            this.label = '💦 SEMPROTAN AIR';
        } else if (this.type === 'TEAR_GAS') {
            this.width = 85;
            this.height = 75;
            this.y = CONFIG.GROUND_Y - 115;
            this.floatTimer = 0;
            this.color = 'rgba(200, 214, 229, 0.85)';
            this.label = '💨 GAS AIR MATA';
        } else if (this.type === 'LOW_PORTAL') {
            this.width = 75;
            this.height = 420;
            this.y = CONFIG.GROUND_Y - 58 - this.height;
            this.color = '#e15f41';
            this.label = '⚡ KABEL SEMRAWUT [NUNDUK!]';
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

    // Helper label dengan garis tepi gelap agar selalu terbaca jelas di atas background ramai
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

        // Penyesuaian posisi & skala visual agar tiap gambar logis di jalanan
        if (this.type === 'GROUND') {
            // Lubang & cone ditanam sedikit masuk ke aspal (+22px) dan dilebarkan biar realistis
            spriteDrawn = drawSprite(ctx, 'OBS_GROUND', this.x - 36, this.y + 22, 130, 68, true, 1.15);
        } else if (this.type === 'LOW_PORTAL') {
            // Kabel menggantung dari bawah HUD (Y=118) tepat sampai batas kepala menunduk (GROUND_Y - 58) + animasi percikan listrik 4 frame
            const topY = 118;
            const hangH = (CONFIG.GROUND_Y - 58) - topY;
            const sparkFrame = Math.floor(this.animTimer * 8) % 4;
            spriteDrawn = drawSprite(ctx, 'OBS_LOW_PORTAL', this.x - 45, topY, this.width + 90, hangH, false, 1.0, sparkFrame, true);
        } else if (this.type === 'VERBAL') {
            // Gelembung serangan verbal dibuat besar & mantap
            spriteDrawn = drawSprite(ctx, 'OBS_VERBAL', this.x - 10, this.y - 16, this.width + 20, this.height + 32, false, 1.25);
        } else if (this.type === 'WATER_TRUCK') {
            // Truk Water Cannon napak pas di aspal
            spriteDrawn = drawSprite(ctx, 'OBS_TRUCK', this.x - 18, this.y + 6, this.width + 36, this.height, true, 1.22);
        } else if (this.type === 'WATER_JET') {
            // Semprotan air deras ke arah kiri
            spriteDrawn = drawSprite(ctx, 'OBS_WATER', this.x - 12, this.y - 14, this.width + 24, this.height + 28, false, 1.35);
        } else if (this.type === 'TEAR_GAS') {
            // Awan gas air mata sedikit mengembang
            spriteDrawn = drawSprite(ctx, 'OBS_TEARGAS', this.x, this.y, this.width, this.height, false, 1.45);
        } else if (this.type === 'MUSIBAH') {
            // Awan petir musibah melayang di tengah dengan sedikit efek berdenyut
            const pulse = 1.85 + Math.sin(this.animTimer * 8) * 0.08;
            spriteDrawn = drawSprite(ctx, 'OBS_MUSIBAH', this.x, this.y, this.width, this.height, false, pulse);
        } else if (this.type === 'DAMKAR_EVAC') {
            // Pohon evakuasi kucing & ular berdiri kokoh di pinggir jalan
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
                this.drawOutlinedText(ctx, this.label, this.x + this.width / 2, this.y - 6, '#feca57', 'bold 12px Courier New');
                return;
            }

            ctx.fillStyle = this.isParried ? '#2ed573' : this.color;
            ctx.fillRect(this.x, this.y, this.width, this.height);

            ctx.strokeStyle = this.type === 'MUSIBAH' ? '#ff3f34' : '#ffffff';
            ctx.lineWidth = this.type === 'MUSIBAH' ? 3 : 2;
            ctx.strokeRect(this.x, this.y, this.width, this.height);
        }

        // Tampilkan teks label dengan outline hitam biar tetap kebaca jelas di segala cuaca/zona
        const centerX = this.x + this.width / 2;

        if (this.type === 'MUSIBAH') {
            this.drawOutlinedText(ctx, '⚠️ ' + this.label, centerX, this.y - 22, '#ff6b6b', 'bold 13px Courier New');
            this.drawOutlinedText(ctx, '[LOMPAT / NUNDUK!]', centerX, this.y - 7, '#feca57', 'bold 11px Courier New');
        } else if (this.type === 'DAMKAR_EVAC') {
            const topLabelY = spriteDrawn ? (this.y - 82) : (this.y - 18);
            this.drawOutlinedText(ctx, this.label, centerX, topLabelY, '#feca57', 'bold 13px Courier New');
            this.drawOutlinedText(ctx, '[Sentuh: Evakuasi 5s]', centerX, topLabelY + 14, '#ffffff', 'bold 11px Courier New');
        } else if (this.type === 'VERBAL') {
            // Teks sindiran muncul tepat di atas/tengah gelembung komik ungu
            this.drawOutlinedText(ctx, this.label, centerX - 8, this.y + this.height / 2 + 4, '#ffffff', 'bold 13px Courier New');
            this.drawOutlinedText(ctx, '[F / Shift: PARRY]', centerX - 8, this.y - 18, '#feca57', 'bold 11px Courier New');
        } else if (this.type === 'WATER_JET') {
            this.drawOutlinedText(ctx, this.label, centerX, this.y - 14, '#74b9ff', 'bold 12px Courier New');
            this.drawOutlinedText(ctx, '[PARRY!]', centerX, this.y - 2, '#feca57', 'bold 11px Courier New');
        } else if (['TAX_OFFICER', 'PARKIR', 'PUNGLI'].includes(this.type)) {
            this.drawOutlinedText(ctx, this.label, centerX, this.y - 24, '#feca57', 'bold 13px Courier New');
            this.drawOutlinedText(ctx, '[Lewati = Dikejar!]', centerX, this.y - 9, '#ffffff', 'bold 11px Courier New');
        } else if (this.type === 'LOW_PORTAL') {
            this.drawOutlinedText(ctx, this.label, centerX, CONFIG.GROUND_Y - 68, '#feca57', 'bold 13px Courier New');
        } else if (this.type === 'GROUND') {
            this.drawOutlinedText(ctx, this.label, centerX, this.y - 6, '#ffcccc', 'bold 12px Courier New');
        } else {
            this.drawOutlinedText(ctx, this.label, centerX, this.y - 10, '#ffcccc', 'bold 12px Courier New');
        }
    }

    getHitbox() {
        return { x: this.x, y: this.y, width: this.width, height: this.height };
    }
}