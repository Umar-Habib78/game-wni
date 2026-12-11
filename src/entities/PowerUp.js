import { CONFIG } from '../Config.js';
import { drawSprite } from '../Assets.js';

export class PowerUp {
    constructor(typeConfig, y, speed) {
        this.config = typeConfig;
        this.size = CONFIG.POWERUPS.SIZE;
        this.x = CONFIG.CANVAS_WIDTH + 50;
        this.y = y;
        this.speed = speed;
        this.markedForDeletion = false;
        this.bobTimer = Math.random() * Math.PI * 2;
    }

    update(dt, currentSpeed) {
        this.speed = currentSpeed;
        this.x -= this.speed * dt;
        this.bobTimer += dt * 4.5;
        if (this.x + this.size < -80) {
            this.markedForDeletion = true;
        }
    }

    // Ikon vektor kartun khusus untuk item negatif & bonus yang belum punya gambar sendiri
    drawCustomIcon(ctx, id, cx, cy, s) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        if (id === 'GORENGAN') {
            // Kantong kertas berminyak + gorengan gosong + asap racun hijau
            ctx.fillStyle = '#574b90';
            ctx.strokeStyle = '#1e272e';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(-20, -4);
            ctx.lineTo(20, -4);
            ctx.lineTo(13, 22);
            ctx.lineTo(-13, 22);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // 3 potong gorengan gosong
            const lumps = [[-10, -8, 10], [8, -9, 10], [-1, -14, 11]];
            for (const [lx, ly, lr] of lumps) {
                ctx.fillStyle = '#4a3222';
                ctx.beginPath();
                ctx.arc(lx, ly, lr, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            }

            // Tetesan limbah hijau & asap bau
            ctx.fillStyle = '#7bed9f';
            ctx.beginPath();
            ctx.arc(0, -10, 4, 0, Math.PI * 2);
            ctx.arc(-8, -4, 3, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#2ed573';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(-8, -22);
            ctx.quadraticCurveTo(-12, -28, -6, -32);
            ctx.moveTo(6, -22);
            ctx.quadraticCurveTo(10, -28, 4, -32);
            ctx.stroke();

            // Ikon tengkorak mini di kantong
            ctx.fillStyle = '#ff6b81';
            ctx.font = 'bold 13px Courier New';
            ctx.textAlign = 'center';
            ctx.fillText('☠', 0, 14);
            ctx.restore();
            return true;
        }

        if (id === 'FOMO') {
            // Smartphone gelap miring + layar merah + notif 99+
            ctx.rotate(-0.12);
            ctx.fillStyle = '#1e272e';
            ctx.strokeStyle = '#ff4757';
            ctx.lineWidth = 3;
            ctx.fillRect(-16, -24, 32, 48);
            ctx.strokeRect(-16, -24, 32, 48);

            // Layar medsos merah
            ctx.fillStyle = '#2f3542';
            ctx.fillRect(-12, -18, 24, 34);
            ctx.fillStyle = '#ff6b81';
            ctx.fillRect(-9, -14, 18, 7);
            ctx.fillStyle = '#a4b0be';
            ctx.fillRect(-9, -3, 18, 4);
            ctx.fillRect(-9, 4, 13, 4);

            // Balon notifikasi merah 99+
            ctx.fillStyle = '#ff3f34';
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(14, -18, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 10px Courier New';
            ctx.textAlign = 'center';
            ctx.fillText('99+', 14, -15);
            ctx.restore();
            return true;
        }

        if (id === 'KUOTA') {
            // Lingkaran latar gelap + ikon Wi-Fi mati + garis silang merah tebal
            ctx.fillStyle = '#2f3542';
            ctx.strokeStyle = '#ff4757';
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.arc(0, 0, 23, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Gelombang sinyal pudar
            ctx.strokeStyle = '#a4b0be';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 10, 18, Math.PI * 1.25, Math.PI * 1.75);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(0, 10, 11, Math.PI * 1.25, Math.PI * 1.75);
            ctx.stroke();
            ctx.fillStyle = '#a4b0be';
            ctx.beginPath();
            ctx.arc(0, 10, 3, 0, Math.PI * 2);
            ctx.fill();

            // Garis silang merah
            ctx.strokeStyle = '#ff3f34';
            ctx.lineWidth = 4.5;
            ctx.beginPath();
            ctx.moveTo(-15, -15);
            ctx.lineTo(15, 15);
            ctx.stroke();
            ctx.restore();
            return true;
        }

        if (id === 'AMPLOP') {
            // Amplop putih-emas tebal dengan segel Rp hijau
            ctx.fillStyle = '#f5f6fa';
            ctx.strokeStyle = '#1e272e';
            ctx.lineWidth = 3;
            ctx.fillRect(-23, -15, 46, 30);
            ctx.strokeRect(-23, -15, 46, 30);

            ctx.beginPath();
            ctx.moveTo(-23, -15);
            ctx.lineTo(0, 3);
            ctx.lineTo(23, -15);
            ctx.stroke();

            ctx.fillStyle = '#2ed573';
            ctx.beginPath();
            ctx.arc(0, 2, 9, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 10px Courier New';
            ctx.textAlign = 'center';
            ctx.fillText('Rp', 0, 6);
            ctx.restore();
            return true;
        }

        if (id === 'LEMBUR') {
            // Tas kerja cokelat-oranye + badge petir/jam
            ctx.strokeStyle = '#1e272e';
            ctx.lineWidth = 3;
            ctx.strokeRect(-8, -22, 16, 8);

            ctx.fillStyle = '#e67e22';
            ctx.fillRect(-22, -14, 44, 30);
            ctx.strokeRect(-22, -14, 44, 30);

            ctx.fillStyle = '#d35400';
            ctx.fillRect(-22, -14, 44, 11);
            ctx.strokeRect(-22, -14, 44, 11);

            ctx.fillStyle = '#feca57';
            ctx.fillRect(-5, -6, 10, 7);
            ctx.strokeRect(-5, -6, 10, 7);
            ctx.restore();
            return true;
        }

        ctx.restore();
        return false;
    }

    draw(ctx) {
        const bobOffset = Math.sin(this.bobTimer) * 4;
        const drawY = this.y + bobOffset;
        const centerX = this.x + this.size / 2;
        const centerY = drawY + this.size / 2;

        const isNegative = ['GORENGAN', 'FOMO', 'KUOTA'].includes(this.config.id);
        const isSpecial = this.config.category === 'TAKDIR' || this.config.category === 'LPDP';
        const hasSelfExplanatoryIcon = [
            'NASI', 'KOPI', 'HEALING', 'CUTI', 'BANSOS',
            'GORENGAN', 'FOMO', 'KUOTA', 'AMPLOP', 'LEMBUR'
        ].includes(this.config.id);

        ctx.save();
        if (isNegative) {
            const pulseR = this.size * 0.72 + Math.sin(this.bobTimer * 2) * 3;
            ctx.fillStyle = 'rgba(255, 59, 48, 0.30)';
            ctx.beginPath();
            ctx.arc(centerX, centerY, pulseR, 0, Math.PI * 2);
            ctx.fill();
        } else if (isSpecial) {
            const pulseR = this.size * 0.78 + Math.sin(this.bobTimer * 1.8) * 4;
            const glowGrad = ctx.createRadialGradient(centerX, centerY, 4, centerX, centerY, pulseR);
            glowGrad.addColorStop(0, 'rgba(254, 202, 87, 0.55)');
            glowGrad.addColorStop(1, 'rgba(254, 202, 87, 0)');
            ctx.fillStyle = glowGrad;
            ctx.beginPath();
            ctx.arc(centerX, centerY, pulseR, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();

        let drawn = drawSprite(ctx, this.config.asset, this.x, drawY, this.size, this.size, false, 1.55);

        if (!drawn) {
            drawn = this.drawCustomIcon(ctx, this.config.id, centerX, centerY, this.size);
        }

        if (!drawn) {
            ctx.fillStyle = this.config.color;
            ctx.fillRect(this.x, drawY, this.size, this.size);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.strokeRect(this.x, drawY, this.size, this.size);
        }

        // Hanya tampilkan label singkat untuk Takdir/LPDP (karena berbagi 1 emblem bintang emas)
        if (!hasSelfExplanatoryIcon || !drawn) {
            ctx.save();
            ctx.font = 'bold 11px Courier New';
            ctx.textAlign = 'center';
            ctx.lineJoin = 'round';
            ctx.lineWidth = 3.5;
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.9)';
            const labelColor = isNegative ? '#ff6b6b' : (isSpecial ? '#feca57' : '#ffffff');
            const shortLabel = this.config.label.replace('TAKDIR: ', '');
            ctx.strokeText(shortLabel, centerX, drawY - 12);
            ctx.fillStyle = labelColor;
            ctx.fillText(shortLabel, centerX, drawY - 12);
            ctx.restore();
        }
    }

    getHitbox() {
        return { x: this.x, y: this.y, width: this.size, height: this.size };
    }
}