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

    healHP(amount) {
        this.hp = Math.min(CONFIG.STATUS.MAX_HP, this.hp + amount);
    }

    healMental(amount) {
        this.mentalHealth = Math.min(CONFIG.STATUS.MAX_MENTAL, this.mentalHealth + amount);
    }

    // Logika Power-Up Tahap 4
    applyPowerUp(typeConfig) {
        if (typeConfig.id === 'BANSOS') {
            playSound('SFX_BANSOS');
            if (this.currentDesil < 10) {
                const targetDesil = this.currentDesil + 1;
                const requiredMoney = CONFIG.DESIL_TABLE[targetDesil].minRupiah;
                // Pastikan uang bertambah minimal 2 juta DAN cukup untuk mengunci Desil baru
                const bonusCash = Math.max(2000000, requiredMoney - this.rupiah);
                this.rupiah += bonusCash;
                this.currentDesil = targetDesil;
                this.showNotification(`📦 DAPAT BANSOS! +${this.formatRupiah(bonusCash)} & LANGSUNG NAIK DESIL ${this.currentDesil}!`, 3.5);
                return `BANSOS! +DESIL ${this.currentDesil}`;
            } else {
                // Jika sudah Desil 10, dapat bonus tunai 3 juta
                const bonusCash = 3000000;
                this.rupiah += bonusCash;
                this.showNotification(`📦 BANSOS CAIR: +${this.formatRupiah(bonusCash)}!`, 2.5);
                return `+${this.formatRupiah(bonusCash)}`;
            }
        }

        playSound('SFX_POWERUP');
        if (typeConfig.hp > 0) {
            this.healHP(typeConfig.hp);
            this.showNotification(`${typeConfig.label}: HP Fisik +${typeConfig.hp}!`, 2.0);
            return `+${typeConfig.hp} ❤️ HP`;
        }
        if (typeConfig.mental > 0) {
            this.healMental(typeConfig.mental);
            this.showNotification(`${typeConfig.label}: Mental Health +${typeConfig.mental}!`, 2.0);
            return `+${typeConfig.mental} 🧠 Mental`;
        }
        return '';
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
            this.showNotification(`🚨 KETANGKEP DIRJEN PAJAK! DENDA ${multiplier}X: -${this.formatRupiah(totalTax)}`, 3.5);
            this.mentalHealth = Math.max(0, this.mentalHealth - 10);
        }
    }

    takeDamage(obstacleType) {
        const cfg = this.getDesilConfig();
        
        if (obstacleType === 'GROUND' || obstacleType === 'WATER_TRUCK' || obstacleType === 'WATER_JET' || obstacleType === 'LOW_PORTAL') {
         this.hp = Math.max(0, this.hp - cfg.hpDamage);
         this.mentalHealth = Math.max(0, this.mentalHealth - Math.ceil(cfg.mentalDamage * 0.3));
     } else if (obstacleType === 'TEAR_GAS') {
         // Gas Air Mata menguras Fisik (sesak napas) dan Mental sekaligus!
         this.hp = Math.max(0, this.hp - Math.ceil(cfg.hpDamage * 0.7));
         this.mentalHealth = Math.max(0, this.mentalHealth - Math.ceil(cfg.mentalDamage * 0.7));
     } else if (obstacleType === 'VERBAL') {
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