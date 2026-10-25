import { CONFIG } from '../Config.js';
import { playSound } from '../Assets.js';

export class StatusManager {
    constructor() {
        this.maxHp = CONFIG.STATUS.MAX_HP;
        this.maxMental = CONFIG.STATUS.MAX_MENTAL;
        this.hp = this.maxHp;
        this.mentalHealth = this.maxMental;
        this.rupiah = CONFIG.STATUS.START_RUPIAH;
        this.currentDesil = 1;
        
        this.notificationText = '';
        this.notificationTimer = 0;

        // Pelacak Musibah & Takdir yang hanya bisa muncul 1x seumur hidup
        this.triggeredMusibah = new Set();
        this.triggeredTakdir = new Set();

        // State Permanen & Dinamis
        this.ayahMeninggal = false;
        this.ibuMeninggal = false;
        this.sengketaTanah = false;     // Uang didapat -50%
        this.asetDisita = false;        // -500k tiap 10 detik
        this.asetDisitaTimer = 0;

        this.isPHK = false;             // Jika true: tidak dapat gaji bulanan, tapi membuka Takdir Keterima Kerja
        this.salaryMultiplier = 1;      // Naik 2x lipat saat dapat Takdir Keterima Kerja

        // State Takdir (Plot Armor)
        this.sedekahSubuhDone = false;  // Max HP/MH 2x lipat & uang didapat 2x lipat permanen
        this.noObstacleTimer = 0;       // Hapus semua obstacle selama 30 detik (Sedekah Subuh)
        this.immuneTimer = 0;           // Imun 30 detik (Doa Orang Tua)
        this.hasRevive = false;         // Bangkit 1x saat mati (Doa Orang Tua)
        this.verbalToMoney = false;     // Kebal verbal permanen & jadi duit (Menang Lomba)
    }

    getDesilConfig() {
        return CONFIG.DESIL_TABLE[this.currentDesil];
    }

    // Menghitung pengali perolehan uang (Gabungan Sengketa Tanah -50% dan Sedekah Subuh 2x)
    getIncomeMultiplier() {
        let mult = 1.0;
        if (this.sengketaTanah) mult *= 0.5;
        if (this.sedekahSubuhDone) mult *= 2.0;
        return mult;
    }

    // Digunakan untuk semua pemasukan uang (Koin, Gaji, Amplop, Lembur, Verbal->Duit)
    earnRupiah(baseAmount) {
        const finalAmount = Math.floor(baseAmount * this.getIncomeMultiplier());
        this.rupiah += finalAmount;
        this.checkDesilUpgrade();
        return finalAmount;
    }

    spendRupiah(amount) {
        this.rupiah = Math.max(0, this.rupiah - amount);
    }

    healHP(amount) {
        this.hp = Math.min(this.maxHp, this.hp + amount);
    }

    healMental(amount) {
        this.mentalHealth = Math.min(this.maxMental, this.mentalHealth + amount);
    }

    // Fungsi Turun Desil akibat Musibah
    downgradeDesil() {
        if (this.currentDesil > 1) {
            this.currentDesil--;
            // Jika saldo saat ini masih di atas syarat Desil lama, sesuaikan ke batas Desil baru agar tidak langsung naik lagi
            const nextMin = CONFIG.DESIL_TABLE[this.currentDesil + 1].minRupiah;
            if (this.rupiah >= nextMin) {
                this.rupiah = CONFIG.DESIL_TABLE[this.currentDesil].minRupiah;
            }
        }
    }

    // Eksekusi saat menabrak rintangan MUSIBAH
    applyMusibah(musibahCfg) {
        playSound('SFX_MUSIBAH');
        if (musibahCfg.once) {
            this.triggeredMusibah.add(musibahCfg.id);
        }

        // Semua Musibah menurunkan 1 tingkat Desil!
        this.downgradeDesil();

        switch (musibahCfg.id) {
            case 'AYAH_MENINGGAL': {
                this.ayahMeninggal = true;
                const reduction = this.sedekahSubuhDone ? 100 : 50;
                this.maxHp = Math.max(20, this.maxHp - reduction);
                this.hp = Math.min(this.hp, this.maxHp);
                this.showNotification(`🪦 MUSIBAH: Ayah Meninggal! (Max HP -${reduction} Permanen & Turun ke Desil ${this.currentDesil})`, 4.0);
                break;
            }
            case 'IBU_MENINGGAL': {
                this.ibuMeninggal = true;
                const reduction = this.sedekahSubuhDone ? 100 : 50;
                this.maxMental = Math.max(20, this.maxMental - reduction);
                this.mentalHealth = Math.min(this.mentalHealth, this.maxMental);
                this.showNotification(`🪦 MUSIBAH: Ibu Meninggal! (Max Mental -${reduction} Permanen & Turun ke Desil ${this.currentDesil})`, 4.0);
                break;
            }
            case 'SENGKETA_TANAH':
                this.sengketaTanah = true;
                this.showNotification(`📜 MUSIBAH: Sengketa Tanah! (Perolehan Uang -50% Permanen & Turun ke Desil ${this.currentDesil})`, 4.0);
                break;

            case 'ASET_DISITA':
                this.asetDisita = true;
                this.asetDisitaTimer = 0;
                this.showNotification(`🏦 MUSIBAH: Aset Disita! (-Rp 500rb tiap 10 detik Permanen & Turun ke Desil ${this.currentDesil})`, 4.0);
                break;

            case 'PHK':
                this.isPHK = true;
                this.showNotification(`📦 MUSIBAH: KENA PHK! (Gaji Bulanan Hilang & Turun ke Desil ${this.currentDesil})`, 4.0);
                break;
        }
    }

    // Eksekusi saat mengambil item TAKDIR (Plot Armor)
    applyTakdir(typeConfig, gameRef) {
        playSound('SFX_TAKDIR');
        if (typeConfig.once) {
            this.triggeredTakdir.add(typeConfig.id);
        }

        switch (typeConfig.id) {
            case 'DOA_ORTU':
                this.immuneTimer = 30.0;
                this.hasRevive = true;
                this.showNotification('🤲 TAKDIR: Doa Orang Tua! (Imun 30 Detik + Bisa Bangkit 1x Saat Mati!)', 4.0);
                return '🤲 IMUN 30s + REVIVE!';

            case 'ORANG_DALAM':
                if (gameRef) {
                    gameRef.taxChaser.reset();
                    // Bersihkan juga petugas pajak/parkir/pungli yang sedang ada di layar
                    gameRef.spawner.obstacles.forEach(o => {
                        if (['TAX_OFFICER', 'PARKIR', 'PUNGLI'].includes(o.type)) {
                            o.markedForDeletion = true;
                        }
                    });
                }
                this.showNotification('🤝 TAKDIR: Orang Dalam! (Semua Pengejar Pajak/Parkir/Pungli Dihapus!)', 3.5);
                return '🤝 PENGEJAR DIHAPUS!';

            case 'SEDEKAH_SUBUH':
                this.sedekahSubuhDone = true;
                this.maxHp *= 2;
                this.maxMental *= 2;
                this.hp = this.maxHp;
                this.mentalHealth = this.maxMental;
                this.noObstacleTimer = 30.0;
                if (gameRef) {
                    gameRef.spawner.obstacles = [];
                }
                this.showNotification('✨ TAKDIR: Sedekah Subuh! (Max HP/MH 2x, Uang 2x Permanen, & Bebas Obstacle 30s!)', 4.5);
                return '✨ MAX 2X & BEBAS OBS 30s!';

            case 'MENANG_LOMBA':
                this.verbalToMoney = true;
                this.showNotification('🏆 TAKDIR: Menang Lomba! (Kebal Omongan Verbal Permanen & Berubah Jadi Duit!)', 4.0);
                return '🏆 VERBAL JADI DUIT!';

            case 'KETERIMA_KERJA':
                this.isPHK = false;
                this.salaryMultiplier *= 2;
                this.showNotification(`👔 TAKDIR: Keterima Kerja Baru! (Gaji Bulanan Aktif Lagi & Naik ${this.salaryMultiplier}x Lipat!)`, 4.0);
                return `👔 GAJI ${this.salaryMultiplier}X LIPAT!`;
        }
        return typeConfig.label;
    }

    applyPowerUp(typeConfig, gameRef = null) {
        if (typeConfig.category === 'TAKDIR') {
            return this.applyTakdir(typeConfig, gameRef);
        }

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
                const earned = this.earnRupiah(3000000);
                return `+${this.formatRupiah(earned)}`;
            }
        }

        if (typeConfig.hp > 0) this.healHP(typeConfig.hp);
        if (typeConfig.hp < 0 && !this.isImmune()) this.hp = Math.max(0, this.hp + typeConfig.hp);

        if (typeConfig.mental > 0) this.healMental(typeConfig.mental);
        if (typeConfig.mental < 0 && !this.isImmune()) this.mentalHealth = Math.max(0, this.mentalHealth + typeConfig.mental);

        let moneyChange = 0;
        if (typeConfig.coinMult) {
            const rawMoney = cfg.coinValue * Math.abs(typeConfig.coinMult);
            if (typeConfig.coinMult > 0) {
                moneyChange = this.earnRupiah(rawMoney);
            } else if (!this.isImmune()) {
                moneyChange = rawMoney;
                this.spendRupiah(moneyChange);
            }
        }

        const isNegative = typeConfig.hp < 0 || typeConfig.mental < 0 || typeConfig.coinMult < 0;
        playSound(isNegative && typeConfig.coinMult <= 0 ? 'SFX_HIT' : 'SFX_POWERUP');

        if (typeConfig.id === 'LEMBUR') {
            this.showNotification(`💼 LEMBUR: +${this.formatRupiah(moneyChange)} (HP & Mental -15!)`, 2.5);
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
        if (this.isPHK) {
            this.showNotification('📅 TANGGAL 1: Tidak Ada Gaji Bulanan karena Masih Kena PHK! 😭', 3.0);
            playSound('SFX_HIT');
            return false;
        }
        const baseSalary = this.getDesilConfig().monthlySalary * this.salaryMultiplier;
        const finalSalary = this.earnRupiah(baseSalary);
        this.showNotification(`💰 GAJIAN BULANAN (${this.salaryMultiplier}x): +${this.formatRupiah(finalSalary)}`, 2.5);
        playSound('SFX_PAYDAY');
        return true;
    }

    payTax(multiplier = 1) {
        const baseTax = this.getDesilConfig().taxBase;
        const totalTax = baseTax * multiplier;
        this.spendRupiah(totalTax);

        if (multiplier === 1) {
            this.showNotification(`🧾 PATUH PAJAK: -${this.formatRupiah(totalTax)}`, 2.0);
        } else {
            this.showNotification(`🚨 KETANGKEP DIRJEN PAJAK! DENDA ${multiplier}X: -${this.formatRupiah(totalTax)}`, 3.5);
            if (!this.isImmune()) this.mentalHealth = Math.max(0, this.mentalHealth - 10);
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
        if (!this.isImmune()) this.mentalHealth = Math.max(0, this.mentalHealth - (5 * multiplier));
        this.showNotification(`👮 KENA PUNGLI (${multiplier}X): -${this.formatRupiah(fee)}!`, 3.0);
    }

    isImmune() {
        return this.immuneTimer > 0;
    }

    takeDamage(obstacleType) {
        if (this.isImmune()) return;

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

    // Cek kematian + Mekanik Bangkit Kembali (Revive dari Doa Orang Tua)
    checkDeathOrRevive() {
        if (this.hp <= 0 || this.mentalHealth <= 0) {
            if (this.hasRevive) {
                this.hasRevive = false;
                this.hp = this.maxHp;
                this.mentalHealth = this.maxMental;
                this.immuneTimer = Math.max(this.immuneTimer, 5.0); // Tambah kebal 5 detik setelah bangkit
                this.showNotification('🤲 BERKAH DOA ORANG TUA: Bangkit Kembali dari Keterpurukan! (HP & Mental Pulih 100%)', 4.0);
                playSound('SFX_TAKDIR');
                return false; // Batal mati!
            }
            return true; // Benar-benar Game Over
        }
        return false;
    }

    showNotification(text, duration = 2.0) {
        this.notificationText = text;
        this.notificationTimer = duration;
    }

    update(dt, onAsetDisitaTick = null) {
        if (this.notificationTimer > 0) {
            this.notificationTimer -= dt;
        }
        if (this.immuneTimer > 0) {
            this.immuneTimer = Math.max(0, this.immuneTimer - dt);
        }
        if (this.noObstacleTimer > 0) {
            this.noObstacleTimer = Math.max(0, this.noObstacleTimer - dt);
        }

        // Efek Permanen Aset Disita: Potong Rp 500.000 setiap 10 detik
        if (this.asetDisita) {
            this.asetDisitaTimer += dt;
            if (this.asetDisitaTimer >= 10.0) {
                this.asetDisitaTimer -= 10.0;
                this.spendRupiah(500000);
                if (onAsetDisitaTick) onAsetDisitaTick();
            }
        }
    }

    formatRupiah(num) {
        return 'Rp ' + num.toLocaleString('id-ID');
    }
}