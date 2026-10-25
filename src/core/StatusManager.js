import { CONFIG } from '../Config.js';
import { playSound } from '../Assets.js';

export class StatusManager {
    constructor(avatarConfig = CONFIG.AVATARS[0]) {
        this.avatar = avatarConfig;
        this.maxHp = avatarConfig.hp;
        this.maxMental = avatarConfig.mental;
        this.hp = this.maxHp;
        this.mentalHealth = this.maxMental;

        // Langsung loncat ke Desil & saldo minimal sesuai Avatar yang dipilih!
        this.currentDesil = avatarConfig.desil;
        this.rupiah = CONFIG.DESIL_TABLE[this.currentDesil].minRupiah;
        
        // Sistem Bintang Polisi (0 - 5)
        this.stars = 0;
        this.maxStars = 5;

        this.notificationText = '';
        this.notificationTimer = 0;

        this.triggeredMusibah = new Set();
        this.triggeredTakdir = new Set();

        this.ayahMeninggal = false;
        this.ibuMeninggal = false;
        this.sengketaTanah = false;
        this.asetDisita = false;
        this.asetDisitaTimer = 0;

        this.isPHK = false;
        this.salaryMultiplier = avatarConfig.salaryMult;
        this.baseIncomeMultiplier = avatarConfig.incomeMult;

        this.sedekahSubuhDone = false;
        this.noObstacleTimer = 0;
        this.immuneTimer = 0;
        this.hasRevive = false;
        this.verbalToMoney = false;
    }

    getDesilConfig() {
        return CONFIG.DESIL_TABLE[this.currentDesil];
    }

    // Tambah Bintang Polisi (Return true jika mencapai Bintang 5!)
    addStar(amount = 1, reason = '') {
        this.stars = Math.min(this.maxStars, this.stars + amount);
        if (this.stars >= this.maxStars) {
            this.showNotification(`🚓 BINTANG 5 PENUH! (${reason}) POLISI MENGEJARMU! JANGAN SAMPAI TERTANGKAP!`, 4.0);
            return true;
        } else {
            this.showNotification(`⭐ BINTANG NAIK (${this.stars}/5): ${reason}`, 2.5);
            return false;
        }
    }

    // Kurangi Bintang saat Patuh Bayar Pajak
    reduceStar(amount = 1) {
        if (this.stars > 0) {
            this.stars = Math.max(0, this.stars - amount);
            return true;
        }
        return false;
    }

    resetStars() {
        this.stars = 0;
    }

    getStarString() {
        return '⭐'.repeat(this.stars) + '☆'.repeat(this.maxStars - this.stars);
    }

    getIncomeMultiplier() {
        let mult = this.baseIncomeMultiplier;
        if (this.sengketaTanah) mult *= 0.5;
        if (this.sedekahSubuhDone) mult *= 2.0;
        return mult;
    }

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

    downgradeDesil() {
        if (this.currentDesil > 1) {
            this.currentDesil--;
            const nextMin = CONFIG.DESIL_TABLE[this.currentDesil + 1].minRupiah;
            if (this.rupiah >= nextMin) {
                this.rupiah = CONFIG.DESIL_TABLE[this.currentDesil].minRupiah;
            }
        }
    }

    applyMusibah(musibahCfg) {
        playSound('SFX_MUSIBAH');
        if (musibahCfg.once) {
            this.triggeredMusibah.add(musibahCfg.id);
        }

        this.downgradeDesil();

        switch (musibahCfg.id) {
            case 'AYAH_MENINGGAL': {
                this.ayahMeninggal = true;
                const reduction = this.sedekahSubuhDone ? 100 : 50;
                this.maxHp = Math.max(20, this.maxHp - reduction);
                this.hp = Math.min(this.hp, this.maxHp);
                this.showNotification(`🪦 MUSIBAH: Ayah Meninggal! (Max HP -${reduction} & Turun ke Desil ${this.currentDesil})`, 4.0);
                break;
            }
            case 'IBU_MENINGGAL': {
                this.ibuMeninggal = true;
                const reduction = this.sedekahSubuhDone ? 100 : 50;
                this.maxMental = Math.max(20, this.maxMental - reduction);
                this.mentalHealth = Math.min(this.mentalHealth, this.maxMental);
                this.showNotification(`🪦 MUSIBAH: Ibu Meninggal! (Max Mental -${reduction} & Turun ke Desil ${this.currentDesil})`, 4.0);
                break;
            }
            case 'SENGKETA_TANAH':
                this.sengketaTanah = true;
                this.showNotification(`📜 MUSIBAH: Sengketa Tanah! (Perolehan Uang -50% & Turun ke Desil ${this.currentDesil})`, 4.0);
                break;

            case 'ASET_DISITA':
                this.asetDisita = true;
                this.asetDisitaTimer = 0;
                this.showNotification(`🏦 MUSIBAH: Aset Disita! (-Rp 500rb/10dtk & Turun ke Desil ${this.currentDesil})`, 4.0);
                break;

            case 'PHK':
                this.isPHK = true;
                this.showNotification(`📦 MUSIBAH: KENA PHK! (Gaji Bulanan Hilang & Turun ke Desil ${this.currentDesil})`, 4.0);
                break;
        }
    }

    applyTakdir(typeConfig, gameRef) {
        playSound('SFX_TAKDIR');
        if (typeConfig.once) {
            this.triggeredTakdir.add(typeConfig.id);
        }

        switch (typeConfig.id) {
            case 'DOA_ORTU':
                this.immuneTimer = 30.0;
                this.hasRevive = true;
                this.showNotification('🤲 TAKDIR: Doa Orang Tua! (Imun 30 Detik + Bangkit 1x Saat Mati!)', 4.0);
                return '🤲 IMUN 30s + REVIVE!';

            case 'ORANG_DALAM':
                this.resetStars();
                if (gameRef) {
                    gameRef.taxChaser.reset();
                    gameRef.spawner.obstacles.forEach(o => {
                        if (['TAX_OFFICER', 'PARKIR', 'PUNGLI'].includes(o.type)) {
                            o.markedForDeletion = true;
                        }
                    });
                }
                this.showNotification('🤝 TAKDIR: Orang Dalam! (Semua Pengejar & Bintang Polisi Dihapus!)', 3.5);
                return '🤝 BEBAS HUKUM!';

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
                this.showNotification('✨ TAKDIR: Sedekah Subuh! (Max HP/MH 2x, Uang 2x, & Bebas Obstacle 30s!)', 4.5);
                return '✨ MAX 2X & BEBAS OBS!';

            case 'MENANG_LOMBA':
                this.verbalToMoney = true;
                this.showNotification('🏆 TAKDIR: Menang Lomba! (Kebal Omongan Verbal Permanen & Jadi Duit!)', 4.0);
                return '🏆 VERBAL JADI DUIT!';

            case 'KETERIMA_KERJA':
                this.isPHK = false;
                this.salaryMultiplier *= 2;
                this.showNotification(`👔 TAKDIR: Keterima Kerja! (Gaji Aktif Lagi & Naik ${this.salaryMultiplier}x Lipat!)`, 4.0);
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
            const desilBefore = this.currentDesil;

            if (this.currentDesil < 10) {
                const targetDesil = this.currentDesil + 1;
                const requiredMoney = CONFIG.DESIL_TABLE[targetDesil].minRupiah;
                const bonusCash = Math.max(2000000, requiredMoney - this.rupiah);
                this.rupiah += bonusCash;
                this.currentDesil = targetDesil;
                this.showNotification(`📦 BANSOS! +${this.formatRupiah(bonusCash)} & NAIK DESIL ${this.currentDesil}!`, 3.5);
            } else {
                this.earnRupiah(5000000);
            }

            // POIN 3: Ambil Bansos pas sudah Desil tinggi (Desil 8 atau 9) menambah +1 Bintang Polisi!
            if (desilBefore === 8 || desilBefore === 9) {
                const triggerPolice = this.addStar(1, `Korupsi Bansos di Desil ${desilBefore}!`);
                if (triggerPolice && gameRef) {
                    gameRef.taxChaser.startChase('POLICE');
                }
                return `📦 BANSOS ILEGAL! (+1 ⭐)`;
            }
            return `BANSOS! +DESIL ${this.currentDesil}`;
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
        this.showNotification(`💰 GAJIAN BULANAN: +${this.formatRupiah(finalSalary)}`, 2.5);
        playSound('SFX_PAYDAY');
        return true;
    }

    // POIN 4: Bayar Pajak normal meredakan -1 Bintang Polisi!
    payTax(multiplier = 1) {
        const baseTax = this.getDesilConfig().taxBase;
        const totalTax = baseTax * multiplier;
        this.spendRupiah(totalTax);

        if (multiplier === 1) {
            const starReduced = this.reduceStar(1);
            const starNote = starReduced ? ` | Bintang Turun Jadi ${this.stars}⭐!` : '';
            this.showNotification(`🧾 PATUH PAJAK: -${this.formatRupiah(totalTax)}${starNote}`, 2.5);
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

    checkDeathOrRevive() {
        if (this.hp <= 0 || this.mentalHealth <= 0) {
            if (this.hasRevive) {
                this.hasRevive = false;
                this.hp = this.maxHp;
                this.mentalHealth = this.maxMental;
                this.immuneTimer = Math.max(this.immuneTimer, 5.0);
                this.showNotification('🤲 BERKAH DOA ORANG TUA: Bangkit Kembali! (HP & Mental Pulih 100%)', 4.0);
                playSound('SFX_TAKDIR');
                return false;
            }
            return true;
        }
        return false;
    }

    showNotification(text, duration = 2.0) {
        this.notificationText = text;
        this.notificationTimer = duration;
    }

    update(dt, onAsetDisitaTick = null) {
        if (this.notificationTimer > 0) this.notificationTimer -= dt;
        if (this.immuneTimer > 0) this.immuneTimer = Math.max(0, this.immuneTimer - dt);
        if (this.noObstacleTimer > 0) this.noObstacleTimer = Math.max(0, this.noObstacleTimer - dt);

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