import { CONFIG } from '../Config.js';
import { ASSET_LIST } from '../Assets.js';

export class Obstacle {
    constructor(type = 'GROUND', speed = 450) {
        this.type = type;
        this.speed = speed;
        this.x = CONFIG.CANVAS_WIDTH + 60;
        this.markedForDeletion = false;

        // Status khusus untuk serangan Verbal yang berhasil di-Parry
        this.isParried = false;
        this.vy = 0;

        // Status khusus untuk Dirjen Pajak (mendeteksi apakah pemain melompatinya)
        this.taxHandled = false;

        if (this.type === 'GROUND') {
            this.width = 48;
            this.height = 65;
            this.y = CONFIG.GROUND_Y - this.height;
            this.color = '#ff5252';
            this.label = 'LUBANG/BANJIR';
        } else if (this.type === 'VERBAL') {
            this.width = 130;
            this.height = 48;
            // Ketinggian pas di kepala Player berdiri (bisa di-Parry atau ditunduki/Crouch)
            this.y = CONFIG.GROUND_Y - 105;
            this.color = '#a55eea';
            const texts = CONFIG.VERBAL_TEXTS;
            this.label = texts[Math.floor(Math.random() * texts.length)];
        } else if (this.type === 'TAX_OFFICER') {
            this.width = 52;
            this.height = 95;
            this.y = CONFIG.GROUND_Y - this.height;
            this.color = '#eab543';
            this.label = 'DIRJEN PAJAK';
       } else if (this.type === 'WATER_TRUCK') {
          this.width = 110;
          this.height = 85;
          this.y = CONFIG.GROUND_Y - this.height;
          this.color = '#2f3542';
          this.label = '🚓 WATER CANNON';
          this.shotsFired = 0;      // Menghitung jumlah semprotan air (maks 3x)
          this.shotCooldown = 0.2;  // Jeda antar semprotan air
      } else if (this.type === 'WATER_JET') {
            // Semprotan Air dari Truk (Meluncur cepat & BISA DI-PARRY!)
            this.width = 95;
            this.height = 28;
            this.y = CONFIG.GROUND_Y - 75;
            this.color = '#00a8ff';
            this.label = '💦 SEMPROTAN AIR';
        } else if (this.type === 'TEAR_GAS') {
          // PERBAIKAN POIN 5: Gas Air Mata menyapu jalur bawah-tengah (pasti kena kalau diam!)
          this.width = 85;
          this.height = 75;
          this.y = CONFIG.GROUND_Y - 125;
          this.floatTimer = 0;
          this.color = 'rgba(200, 214, 229, 0.85)';
          this.label = '💨 GAS AIR MATA';
      } else if (this.type === 'LOW_PORTAL') {
          // PERBAIKAN POIN 7: Kabel Semrawut / Portal Rendah (Tak bisa dilompati & tak bisa di-Parry -> WAJIB NUNDUK!)
          this.width = 75;
          this.height = 420;
          this.y = CONFIG.GROUND_Y - 58 - this.height; // Celah bawah 58px (Player berdiri 90px, nunduk 45px)
          this.color = '#e15f41';
          this.label = '⚡ KABEL SEMRAWUT [WAJIB NUNDUK!]';
      }
    }

    // Efek mental terpental saat di-Parry
    deflect() {
        this.isParried = true;
        this.vy = -450; // Terpental miring ke kanan-atas
        this.label = 'MENTAL AMAN! 💥';
    }

    update(dt) {
        if (this.isParried) {
            // Truk melambat drastis di kanan layar saat sedang menembakkan 3 semprotan air!
      let moveSpeed = this.speed;
      if (this.type === 'WATER_TRUCK' && this.x < 1080 && this.shotsFired < 3) {
          moveSpeed = this.speed * 0.18; // Truk menahan jarak di kanan supaya kamu bisa Parry 3x dulu!
      } else if (this.type === 'WATER_JET') {
          moveSpeed = this.speed * 1.45; // Air meluncur cepat dari truk
      }

      this.x -= moveSpeed * dt;

      // Gas Air Mata mengayun naik-turun di area badan/kepala Player (Pasti kena kalau tidak menghindar!)
      if (this.type === 'TEAR_GAS') {
          this.floatTimer += dt * 5;
          this.y = (CONFIG.GROUND_Y - 100) + Math.sin(this.floatTimer) * 30;
      }

      if (this.x + this.width < -50) {
          this.markedForDeletion = true;
      }


        // Fisika jatuh melengkung khusus Gas Air Mata
        if (this.type === 'TEAR_GAS') {
            this.vy += 650 * dt; // Gravitasi ringan asap
            this.y += this.vy * dt;
            // Saat menyentuh tanah, memantul rendah / menyebar di atas permukaan tanah
            if (this.y > CONFIG.GROUND_Y - this.height) {
                this.y = CONFIG.GROUND_Y - this.height;
                this.vy = -Math.abs(this.vy) * 0.45;
            }
        }
            this.y += this.vy * dt;
            if (this.x > CONFIG.CANVAS_WIDTH + 200 || this.y < -100) {
                this.markedForDeletion = true;
            }
            return;
        }

        this.x -= this.speed * dt;
        if (this.x + this.width < -50) {
            this.markedForDeletion = true;
        }
    }

    draw(ctx) {
        const assetMap = {
          GROUND: 'OBS_GROUND',
          VERBAL: 'OBS_VERBAL',
          TAX_OFFICER: 'OBS_TAX',
          WATER_TRUCK: 'OBS_TRUCK',
          WATER_JET: 'OBS_WATER',
          TEAR_GAS: 'OBS_TEARGAS'
      };
        const imgAsset = ASSET_LIST.IMAGES[assetMap[this.type]];
        if (imgAsset && imgAsset.useImage && imgAsset.imgObj) {
            ctx.drawImage(imgAsset.imgObj, this.x, this.y, this.width, this.height);
            return;
        }

        // Visual khusus kepulan asap bundar untuk Gas Air Mata
        if (this.type === 'TEAR_GAS') {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x + 25, this.y + 40, 26, 0, Math.PI * 2);
            ctx.arc(this.x + 48, this.y + 30, 28, 0, Math.PI * 2);
            ctx.arc(this.x + 35, this.y + 50, 24, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#feca57';
            ctx.font = 'bold 12px Courier New';
            ctx.textAlign = 'center';
            ctx.fillText(this.label, this.x + this.width / 2, this.y - 6);
            return;
        }

        // Gambar Kotak Placeholder sesuai tipe
        ctx.fillStyle = this.isParried ? '#2ed573' : this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // Border khusus
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.width, this.height);

        // Teks Label di atas/dalam Obstacle
        ctx.font = 'bold 13px Courier New';
        ctx.textAlign = 'center';

        if (this.type === 'VERBAL' || this.type === 'WATER_JET') {
            ctx.fillStyle = '#ffffff';
            ctx.fillText('🗣️ ' + this.label, this.x + this.width / 2, this.y - 8);
            ctx.font = 'bold 11px Courier New';
            ctx.fillStyle = '#feca57';
            ctx.fillText('[F/Shift: PARRY]', this.x + this.width / 2, this.y + this.height / 2 + 4);
        } else if (this.type === 'TAX_OFFICER') {
            ctx.fillStyle = '#feca57';
            ctx.fillText('👔 DIRJEN PAJAK', this.x + this.width / 2, this.y - 22);
            ctx.font = '11px Courier New';
            ctx.fillStyle = '#ffffff';
            ctx.fillText('[Lompat = Dikejar!]', this.x + this.width / 2, this.y - 7);
            // Dasi merah simbolik
            ctx.fillStyle = '#ff5252';
            ctx.fillRect(this.x + this.width / 2 - 4, this.y + 25, 8, 30);
        } else {
            ctx.fillStyle = '#ffcccc';
            ctx.fillText(this.label, this.x + this.width / 2, this.y - 8);
        }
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