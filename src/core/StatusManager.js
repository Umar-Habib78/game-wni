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

    applyPowerUp(typeConfig) {
        const cfg = this.getDesilConfig();

        if (typeConfig.id === 'BANSOS') {
            playSound('SFX_BANSOS');
            if (this.currentDesil < 10) {
                const targetDesil = this.currentDesil + 1;
                const requiredMoney = CONFIG.DESIL_TABLE[targetDesil].minRupiah;
                const bonusCash = Math.max(2000000, requiredMoney - this.rupiah);
                this.rupiah += bonusCash;
                this.currentDesil = targetDesil;
                this.showNotification(`📦 BANSOS! +${this.formatRupiah(bonusCash)} & NAIK DESIL ${this.currentDesil}!`, 3.5);
                return `BANSOS! +DESIL ${this.currentDesil}`;
            } else {
                this.addRupiah(3000000);
                return `+Rp 3.000.000`;
            }
        }

        if (typeConfig.hp > 0) this.healHP(typeConfig.hp);
        if (typeConfig.hp < 0) this.hp = Math.max(0, this.hp + typeConfig.hp);

        if (typeConfig.mental > 0) this.healMental(typeConfig.mental);
        if (typeConfig.mental < 0) this.mentalHealth = Math.max(0, this.mentalHealth + typeConfig.mental);

        let moneyChange = 0;
        if (typeConfig.coinMult) {
            moneyChange = cfg.coinValue * Math.abs(typeConfig.coinMult);
            if (typeConfig.coinMult > 0) this.addRupiah(moneyChange);
            else this.spendRupiah(moneyChange);
        }

        const isNegative = typeConfig.hp < 0 || typeConfig.mental < 0 || typeConfig.coinMult < 0;
        playSound(isNegative && typeConfig.coinMult <= 0 ? 'SFX_HIT' : 'SFX_POWERUP');

        if (typeConfig.id === 'LEMBUR') {
            this.showNotification(`💼 LEMBUR BAGAI KUDA: +${this.formatRupiah(moneyChange)} (HP & Mental -15!)`, 2.5);
            return `+${this.formatRupiah(moneyChange)} (-HP/-MH)`;
        }

        this.showNotification(`Item: ${typeConfig.label}`, 1.8);
        return typeConfig.label;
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

    payParkir() {
        const fee = this.getDesilConfig().coinValue * 6;
        this.spendRupiah(fee);
        this.showNotification(`📢 KENA PALAK KANG PARKIR! "Prittt! Bayar ${this.formatRupiah(fee)}!"`, 3.0);
    }

    payPungli(multiplier = 1) {
        const fee = Math.floor(this.getDesilConfig().taxBase * 0.7) * multiplier;
        this.spendRupiah(fee);
        this.mentalHealth = Math.max(0, this.mentalHealth - (5 * multiplier));
        this.showNotification(`👮 KENA PUNGLI (${multiplier}X): -${this.formatRupiah(fee)} & Mental Terguncang!`, 3.0);
    }

    takeDamage(obstacleType) {
        const cfg = this.getDesilConfig();
        
        if (['GROUND', 'WATER_TRUCK', 'WATER_JET', 'LOW_PORTAL'].includes(obstacleType)) {
            this.hp = Math.max(0, this.hp - cfg.hpDamage);
            this.mentalHealth = Math.max(0, this.mentalHealth - Math.ceil(cfg.mentalDamage * 0.3));
        } else if (obstacleType === 'TEAR_GAS') {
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