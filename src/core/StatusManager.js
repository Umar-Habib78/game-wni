import { CONFIG } from '../Config.js';
import { playSound } from '../Assets.js';

export class StatusManager {
    constructor() {
        this.hp = CONFIG.STATUS.MAX_HP;
        this.mentalHealth = CONFIG.STATUS.MAX_MENTAL;
        this.rupiah = CONFIG.STATUS.START_RUPIAH;
        this.currentDesil = 1;
        
        this.notificationText = '';
        this.notificationTimer = 0;
    }

    getDesilConfig() {
        return CONFIG.DESIL_TABLE[this.currentDesil];
    }

    addRupiah(amount) {
        this.rupiah += amount;
        this.checkDesilUpgrade();
    }

    spendRupiah(amount) {
        this.rupiah = Math.max(0, this.rupiah - amount);
    }

    healMental(amount) {
        this.mentalHealth = Math.min(CONFIG.STATUS.MAX_MENTAL, this.mentalHealth + amount);
    }

    checkDesilUpgrade() {
        for (let d = 10; d > this.currentDesil; d--) {
            if (this.rupiah >= CONFIG.DESIL_TABLE[d].minRupiah) {
                this.currentDesil = d;
                this.showNotification(`⬆️ NAIK KE DESIL ${this.currentDesil}! (Hidup Makin Berat)`, 3.0);
                playSound('SFX_LEVELUP');
                break;
            }
        }
    }

    triggerMonthlyPayday() {
        const salary = this.getDesilConfig().monthlySalary;
        this.addRupiah(salary);
        this.showNotification(`💰 GAJIAN BULANAN: +${this.formatRupiah(salary)}`, 2.5);
        playSound('SFX_PAYDAY');
    }

    payTax(multiplier = 1) {
        const baseTax = this.getDesilConfig().taxBase;
        const totalTax = baseTax * multiplier;
        this.spendRupiah(totalTax);

        if (multiplier === 1) {
            this.showNotification(`🧾 PATUH PAJAK: -${this.formatRupiah(totalTax)}`, 2.0);
        } else {
            // Ketangkep Dirjen Pajak setelah ngemplang!
            this.showNotification(`🚨 KETANGKEP DIRJEN PAJAK! DENDA ${multiplier}X: -${this.formatRupiah(totalTax)}`, 3.5);
            this.mentalHealth = Math.max(0, this.mentalHealth - 10);
        }
    }

    takeDamage(obstacleType) {
        const cfg = this.getDesilConfig();
        
        if (obstacleType === 'GROUND') {
            // Ground: HP berkurang penuh + Mental berkurang dikit (30%)
            this.hp = Math.max(0, this.hp - cfg.hpDamage);
            this.mentalHealth = Math.max(0, this.mentalHealth - Math.ceil(cfg.mentalDamage * 0.3));
        } else if (obstacleType === 'VERBAL') {
            // Air/Verbal: HP Fisik 100% AMAN, hanya Mental Health yang terkuras
            this.mentalHealth = Math.max(0, this.mentalHealth - cfg.mentalDamage);
        }
        playSound('SFX_HIT');
    }

    isDead() {
        return this.hp <= 0 || this.mentalHealth <= 0;
    }

    showNotification(text, duration = 2.0) {
        this.notificationText = text;
        this.notificationTimer = duration;
    }

    update(dt) {
        if (this.notificationTimer > 0) {
            this.notificationTimer -= dt;
        }
    }

    formatRupiah(num) {
        return 'Rp ' + num.toLocaleString('id-ID');
    }
}