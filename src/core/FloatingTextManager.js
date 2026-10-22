export class FloatingTextManager {
    constructor() {
        this.texts = [];
    }

    spawn(x, y, text, color = '#ffffff') {
        this.texts.push({
            x,
            y,
            text,
            color,
            alpha: 1.0,
            vy: -55 // Kecepatan naik ke atas
        });
    }

    update(dt) {
        for (let i = this.texts.length - 1; i >= 0; i--) {
            const item = this.texts[i];
            item.y += item.vy * dt;
            item.alpha -= dt * 0.85;

            if (item.alpha <= 0) {
                this.texts.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.font = 'bold 16px Courier New';
        ctx.textAlign = 'center';

        for (const item of this.texts) {
            ctx.globalAlpha = Math.max(0, item.alpha);
            ctx.fillStyle = item.color;
            ctx.fillText(item.text, item.x, item.y);
        }
        ctx.restore();
    }

    reset() {
        this.texts = [];
    }
}