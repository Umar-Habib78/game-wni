import { CONFIG } from '../Config.js';
import { playSound } from '../Assets.js';

export class StatusManager {
    constructor(avatarConfig = CONFIG.AVATARS[0]) {
        this.avatar = avatarConfig;
        this.maxHp = avatarConfig.hp;
        this.maxMental = avatarConfig.mental;
        this.hp = this.maxHp;
        this.mentalHealth = this.maxMental;

        this.currentDesil = avatarConfig.desil;
        this.rupiah = CONFIG.DESIL_TABLE[this.currentDesil].minRupiah;
        
        this.stars = 0;
        this.maxStars = 5;

        this.notificationText = '';
        this.notificationTimer = 0;
        this.lastDamageReason = 'Realita Kehidupan WNI';

        this.triggeredMusibah = new Set();
        this.triggeredTakdir = new Set();

        // Musibah Lama
        this.ayahMeninggal = false;
        this.ibuMeninggal = false;
        this.sengketaTanah = false;
        this.asetDisita = false;
        this.asetDisitaTimer = 0;
        this.isPHK = false;

        // Musibah Baru (Poin 5)
        this.judolActive = false;
        this.judolTimer = 0;
        this.judolCurrentPenalty = 100000; // Mulai 100k, dikali 2 tiap 10 detik

        this.pinjolStacks = 0;             // Tiap stack potong 100k saat gajian bulanan
        this.kecelakaanActive = false;     // Speed -30% permanen
        this.noHealTimer = 0;              // Tidak bisa heal HP selama 30 detik
        this.hpRusak = false;              // 50% kanan layar blur & semua koin hilang
        this.pandemiActive = false;        // -1 HP tiap detik
        this.pandemiTickTimer = 0;

        // Timer Pasif Avatar (Fresh Graduate -1 MH/detik & Damkar gaji 2 bulan sekali)
        this.avatarPassiveTimer = 0;
        this.monthsSinceLastPayday = 0;

        // Takdir & Buff (Poin 6)
        this.salaryMultiplier = avatarConfig.salaryMult;
        this.baseIncomeMultiplier = avatarConfig.incomeMult * (avatarConfig.id === 'AV_D1_PENGANGGURAN' ? 0.3 : 1.0);
        this.hpBaruCoinMult = 1.0;

        this.sedekahSubuhDone = false;
        this.noObstacleTimer = 0;
        this.immuneTimer = 0;
        this.hasRevive = false;
        this.verbalToMoney = !!avatarConfig.immuneVerbal;

        this.kipkActive = false;
        this.kipkMonthCounter = 0;
        this.hasMotor = false;             // Menang Giveaway: kecepatan naik permanen
        this.tahajudTimer = 0;             // Tahajud: obstacle turun 50% selama 60 detik
    }

    getDesilConfig() {
        return CONFIG.DESIL_TABLE[this.currentDesil];
    }

    // Menghitung modifier kecepatan lari/permainan dari Avatar, Kecelakaan (-30%), dan Motor Giveaway (+25%)
    getPlayerSpeedMultiplier() {
        let mult = this.avatar.avatarSpeedMult || 1.0;
        if (this.kecelakaanActive) mult *= 0.70;
        if (this.hasMotor) mult *= 1.25;
        return mult;
    }

    addStar(amount = 1, reason = '') {
        if (this.avatar.immuneChasers) return false;
        this.stars = Math.min(this.maxStars, this.stars + amount);
        if (this.stars >= this.maxStars) {
            this.showNotification(`🚓 BINTANG 5 PENUH! (${reason}) POLISI MENGEJARMU!`, 4.0);
            return true;
        } else {
            this.showNotification(`⭐ BINTANG NAIK (${this.stars}/5): ${reason}`, 2.5);
            return false;
        }
    }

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
        let mult = this.baseIncomeMultiplier * this.hpBaruCoinMult;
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
        // Jika baru kena Kecelakaan (noHealTimer > 0), tidak bisa memulihkan HP dengan cara apapun!
        if (this.noHealTimer > 0) return false;
        this.hp = Math.min(this.maxHp, this.hp + amount);
        return true;
    }

    healMental(amount) {
        this.mentalHealth = Math.min(this.maxMental, this.mentalHealth + amount);
    }

    // Naik Desil secara instan (Untuk HP Baru, Pandemi Selesai, & Bansos)
    upgradeDesilBy(steps = 1) {
        this.currentDesil = Math.min(10, this.currentDesil + steps);
        const minReq = CONFIG.DESIL_TABLE[this.currentDesil].minRupiah;
        if (this.rupiah < minReq) {
            this.rupiah = minReq;
        }
    }

    // Turun Desil akibat Musibah (Bisa turun 1, 2, atau 3 Desil sekaligus)
    downgradeDesil(steps = 1) {
        if (steps <= 0) return;
        this.currentDesil = Math.max(1, this.currentDesil - steps);
        if (this.currentDesil < 10) {
            const nextMin = CONFIG.DESIL_TABLE[this.currentDesil + 1].minRupiah;
            if (this.rupiah >= nextMin) {
                this.rupiah = CONFIG.DESIL_TABLE[this.currentDesil].minRupiah;
            }
        }
    }

    applyMusibah(musibahCfg, gameRef = null) {
        // Cek Imunitas Avatar Ketua Partai Politik terhadap Musibah yang berhubungan dengan uang
        if (this.avatar.immuneMoneyMusibah && musibahCfg.isMoneyRelated) {
            this.showNotification(`🛡️ PRIVILEGE KETUA PARTAI: Kebal dari ${musibahCfg.label}!`, 2.5);
            return;
        }
        // Cek Imunitas Avatar Pengangguran terhadap PHK
        if (musibahCfg.id === 'PHK' && this.avatar.immunePHK) {
            this.showNotification('😎 PENGANGGURAN SANTUY: Mau di-PHK gimana orang nggak punya kerjaan!', 2.5);
            return;
        }

        playSound('SFX_MUSIBAH');
        if (musibahCfg.once) {
            this.triggeredMusibah.add(musibahCfg.id);
        }

        if (musibahCfg.downgrade > 0) {
            this.downgradeDesil(musibahCfg.downgrade);
        }

        switch (musibahCfg.id) {
            case 'AYAH_MENINGGAL': {
                this.ayahMeninggal = true;
                this.maxHp = Math.max(20, this.maxHp - 50);
                this.hp = Math.min(this.hp, this.maxHp);
                this.lastDamageReason = 'Kesedihan Mendalam & Kelelahan Setelah Ayah Meninggal';
                this.showNotification(`🪦 MUSIBAH: Ayah Meninggal! (Max HP -50 Permanen & Turun ke Desil ${this.currentDesil})`, 4.0);
                break;
            }
            case 'IBU_MENINGGAL': {
                this.ibuMeninggal = true;
                this.maxMental = Math.max(20, this.maxMental - 50);
                this.mentalHealth = Math.min(this.mentalHealth, this.maxMental);
                this.lastDamageReason = 'Guncangan Batin Setelah Ibu Meninggal';
                this.showNotification(`🥀 MUSIBAH: Ibu Meninggal! (Max Mental -50 Permanen & Turun ke Desil ${this.currentDesil})`, 4.0);
                break;
            }
            case 'SENGKETA_TANAH':
                this.sengketaTanah = true;
                this.showNotification(`📜 MUSIBAH: Sengketa Tanah! (Perolehan Uang -50% Permanen & Turun ke Desil ${this.currentDesil})`, 4.0);
                break;

            case 'ASET_DISITA':
                this.asetDisita = true;
                this.asetDisitaTimer = 0;
                this.showNotification(`🏦 MUSIBAH: Aset Disita! (-Rp 500rb/10dtk Permanen & Turun ke Desil ${this.currentDesil})`, 4.0);
                break;

            case 'PHK':
                this.isPHK = true;
                this.showNotification(`📦 MUSIBAH: KENA PHK! (Gaji Bulanan Hilang & Turun ke Desil ${this.currentDesil})`, 4.0);
                break;

            case 'JUDOL':
                this.judolActive = true;
                this.judolTimer = 0;
                this.judolCurrentPenalty = 100000;
                this.showNotification('🎰 MUSIBAH: Kecanduan Judol! (Uang Terkuras -100k x2 Lipat Tiap 10 Detik Permanen!)', 4.0);
                break;

            case 'PINJOL':
                this.pinjolStacks++;
                this.showNotification(`💳 MUSIBAH: Terjerat Pinjol (${this.pinjolStacks}x)! (Gaji Dipotong -Rp ${(this.pinjolStacks * 100000).toLocaleString('id-ID')}/bulan)`, 4.0);
                break;

            case 'KECELAKAAN':
                this.kecelakaanActive = true;
                this.noHealTimer = 30.0;
                this.maxHp = Math.max(20, this.maxHp - 30);
                this.hp = Math.min(this.hp, this.maxHp);
                this.lastDamageReason = 'Luka Parah Akibat Kecelakaan Lalu Lintas';
                this.showNotification(`🩼 MUSIBAH: Kecelakaan! (Max HP -30, Lari -30%, Gagal Heal 30s, & Turun 2 Desil ke D${this.currentDesil})`, 4.5);
                break;

            case 'RUMAH_BANJIR':
                this.maxMental = Math.max(20, this.maxMental - 40);
                this.mentalHealth = Math.max(0, this.mentalHealth - 40);
                this.lastDamageReason = 'Depresi Berat Karena Rumah Kebanjiran & Harta Hanyut';
                // Hapus semua buff positif yang menempel!
                this.hasRevive = false;
                this.immuneTimer = 0;
                this.noObstacleTimer = 0;
                this.sedekahSubuhDone = false;
                if (!this.avatar.immuneVerbal) this.verbalToMoney = false;
                this.hasMotor = false;
                this.kipkActive = false;
                this.tahajudTimer = 0;
                this.hpBaruCoinMult = 1.0;
                this.showNotification(`🌊 MUSIBAH: Rumah Kebanjiran! (Mental -40, SEMUA BUFF HILANG, & Turun 3 Desil ke D${this.currentDesil})`, 4.5);
                break;

            case 'HP_RUSAK':
                this.hpRusak = true;
                if (gameRef) {
                    gameRef.coinSpawner.reset();
                }
                this.showNotification('📱 MUSIBAH: HP Rusak! (50% Layar Kanan Blur & Semua Koin di Jalan Hilang!)', 4.0);
                break;

            case 'PANDEMI':
                this.pandemiActive = true;
                this.pandemiTickTimer = 0;
                this.lastDamageReason = 'Gagal Bertahan Melawan Wabah Pandemi (-1 HP/detik)';
                this.showNotification(`😷 MUSIBAH: Wabah Pandemi! (HP Terkuras -1 Tiap Detik & Turun 3 Desil ke D${this.currentDesil})`, 4.5);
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
                        if (['TAX_OFFICER', 'PARKIR', 'PUNGLI'].includes(o.type)) o.markedForDeletion = true;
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
                if (gameRef) gameRef.spawner.obstacles = [];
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

            case 'UTANG_LUNAS':
                this.pinjolStacks = Math.max(0, this.pinjolStacks - 1);
                this.showNotification(`💸 TAKDIR: Utang Lunas! (1x Cicilan Pinjol Lunas! Sisa Tumpukan Pinjol: ${this.pinjolStacks}x)`, 3.5);
                return '💸 1X PINJOL LUNAS!';

            case 'HP_BARU':
                this.hpRusak = false;
                // Izinkan Musibah HP Rusak bisa muncul lagi di masa depan sesuai aturan Poin 6
                this.triggeredMusibah.delete('HP_RUSAK');
                this.upgradeDesilBy(2);
                this.hpBaruCoinMult = 2.0;
                this.showNotification(`📲 TAKDIR: Beli HP Baru! (Layar Normal, Naik 2 Desil ke D${this.currentDesil}, & Koin Muncul Lagi 2x Lipat!)`, 4.5);
                return '📲 HP BARU! +2 DESIL & KOIN 2X!';

            case 'PANDEMI_SELESAI':
                this.pandemiActive = false;
                this.upgradeDesilBy(2);
                this.maxHp = Math.floor(this.maxHp * 1.10);
                this.healHP(Math.floor(this.maxHp * 0.2));
                this.showNotification(`💉 TAKDIR: Pandemi Selesai! (Wabah Berakhir, Naik 2 Desil ke D${this.currentDesil}, & Max HP +10%!)`, 4.5);
                return '💉 PANDEMI USAI! +2 DESIL!';

            case 'KIPK':
                this.kipkActive = true;
                this.kipkMonthCounter = 0;
                this.rupiah += 5700000;
                this.checkDesilUpgrade();
                this.showNotification('🎓 TAKDIR: Beasiswa KIP-K Cair! (+Rp 5.700.000 Sekarang & Cair Rutin Tiap 6 Bulan!)', 4.5);
                return '🎓 KIP-K +Rp 5,7 JUTA!';

            case 'MENANG_GIVEAWAY':
                this.noHealTimer = 0;
                this.hp = this.maxHp;
                this.mentalHealth = this.maxMental;
                this.hasMotor = true;
                this.showNotification('🏍️ TAKDIR: Menang Giveaway! (HP & Mental Langsung Penuh 100% + Dapat Motor Speed +25% Permanen!)', 4.5);
                return '🏍️ FULL HEAL + MOTOR BARU!';

            case 'TAHAJUD':
                // Menghapus SEMUA debuff/musibah tanpa terkecuali!
                this.sengketaTanah = false;
                this.asetDisita = false;
                this.isPHK = false;
                this.judolActive = false;
                this.pinjolStacks = 0;
                this.kecelakaanActive = false;
                this.noHealTimer = 0;
                this.hpRusak = false;
                this.pandemiActive = false;
                this.tahajudTimer = 60.0; // Obstacle turun 50% selama 1 menit (60 detik)
                this.showNotification('🕌 TAKDIR: Berkah Tahajud! (SEMUA MUSIBAH/DEBUFF DIHAPUS & Rintangan Berkurang 50% Selama 1 Menit!)', 5.0);
                return '🕌 SEMUA DEBUFF HILANG!';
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

            if (desilBefore === 8 || desilBefore === 9) {
                const triggerPolice = this.addStar(1, `Korupsi Bansos di Desil ${desilBefore}!`);
                if (triggerPolice && gameRef) {
                    gameRef.taxChaser.startChase('POLICE');
                }
                return `📦 BANSOS ILEGAL! (+1 ⭐)`;
            }
            return `BANSOS! +DESIL ${this.currentDesil}`;
        }

        if (typeConfig.hp > 0) {
            const healed = this.healHP(typeConfig.hp);
            if (!healed) {
                this.showNotification('🩼 GAGAL PULIH HP! Efek Luka Kecelakaan Masih Aktif!', 2.0);
                return '🩼 GAGAL HEAL!';
            }
        }
        if (typeConfig.hp < 0 && !this.isImmune()) {
            this.hp = Math.max(0, this.hp + typeConfig.hp);
            this.lastDamageReason = typeConfig.id === 'LEMBUR'
                ? 'Kelelahan Fisik Akibat Kebanyakan Lembur Bagai Kuda'
                : 'Keracunan Kolesterol Gorengan Limbah Plastik';
        }

        if (typeConfig.mental > 0) this.healMental(typeConfig.mental);
        if (typeConfig.mental < 0 && !this.isImmune()) {
            this.mentalHealth = Math.max(0, this.mentalHealth + typeConfig.mental);
            this.lastDamageReason = typeConfig.id === 'LEMBUR'
                ? 'Stres Berat & Burnout Akibat Lembur Berlebihan'
                : 'Depresi Akut Akibat Keseringan Scroll FOMO di Medsos';
        }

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
        // 1. Cek pencairan Beasiswa KIP-K tiap 6 bulan sekali
        if (this.kipkActive) {
            this.kipkMonthCounter++;
            if (this.kipkMonthCounter >= 6) {
                this.kipkMonthCounter = 0;
                this.rupiah += 5700000;
                this.checkDesilUpgrade();
                this.showNotification('🎓 BEASISWA KIP-K SEMESTER BARU CAIR: +Rp 5.700.000!', 3.5);
                playSound('SFX_TAKDIR');
            }
        }

        // 2. Potongan wajib Pinjol setiap bulan (-100k per stack)
        const pinjolCut = this.pinjolStacks * 100000;
        if (pinjolCut > 0) {
            this.spendRupiah(pinjolCut);
        }

        // 3. Cek Status PHK atau Pengangguran
        if (this.isPHK || this.avatar.id === 'AV_D1_PENGANGGURAN') {
            const cutMsg = pinjolCut > 0 ? ` & Dipotong Pinjol -${this.formatRupiah(pinjolCut)}` : '';
            this.showNotification(`📅 TANGGAL 1: Gaji Rp 0${cutMsg}! 😭`, 3.0);
            playSound('SFX_HIT');
            return false;
        }

        // 4. Cek interval gaji Avatar Damkar (Gaji 2 bulan sekali)
        this.monthsSinceLastPayday++;
        const interval = this.avatar.paydayInterval || 1;
        if (this.monthsSinceLastPayday < interval) {
            this.showNotification(`📅 TANGGAL 1: Gaji Damkar Baru Cair Bulan Depan!${pinjolCut > 0 ? ' (Pinjol -' + this.formatRupiah(pinjolCut) + ')' : ''}`, 2.5);
            return false;
        }
        this.monthsSinceLastPayday = 0;

        const baseSalary = this.getDesilConfig().monthlySalary * this.salaryMultiplier;
        const finalSalary = this.earnRupiah(baseSalary);
        const pinjolInfo = pinjolCut > 0 ? ` (Potong Pinjol -${this.formatRupiah(pinjolCut)})` : '';
        this.showNotification(`💰 GAJIAN BULANAN: +${this.formatRupiah(finalSalary)}${pinjolInfo}`, 2.5);
        playSound('SFX_PAYDAY');
        return true;
    }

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
            if (!this.isImmune()) {
                this.mentalHealth = Math.max(0, this.mentalHealth - 10);
                this.lastDamageReason = 'Stres Berat Akibat Denda Pajak 3x Lipat dari Dirjen Pajak';
            }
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
        if (!this.isImmune()) {
            this.mentalHealth = Math.max(0, this.mentalHealth - (5 * multiplier));
            this.lastDamageReason = 'Kena Mental Akibat Diperas Oknum Pungli';
        }
        this.showNotification(`👮 KENA PUNGLI (${multiplier}X): -${this.formatRupiah(fee)}!`, 3.0);
    }

    isImmune() {
        return this.immuneTimer > 0;
    }

    // POIN 3: Pencatatan Alasan Kematian Spesifik Sesuai Jenis Rintangan!
    takeDamage(obstacleType) {
        if (this.isImmune()) return;

        const cfg = this.getDesilConfig();
        if (obstacleType === 'GROUND') {
            this.hp = Math.max(0, this.hp - cfg.hpDamage);
            this.mentalHealth = Math.max(0, this.mentalHealth - Math.ceil(cfg.mentalDamage * 0.3));
            this.lastDamageReason = this.hp <= 0
                ? 'Tumbang Setelah Terperosok Lubang Jalanan & Banjir'
                : 'Stres Frustrasi Menghadapi Jalanan Rusak & Banjir';
        } else if (obstacleType === 'LOW_PORTAL') {
            this.hp = Math.max(0, this.hp - cfg.hpDamage);
            this.mentalHealth = Math.max(0, this.mentalHealth - Math.ceil(cfg.mentalDamage * 0.3));
            this.lastDamageReason = 'Tersengat & Terjerat Kabel Semrawut Karena Lupa Menunduk';
        } else if (obstacleType === 'WATER_TRUCK') {
            this.hp = Math.max(0, this.hp - cfg.hpDamage);
            this.mentalHealth = Math.max(0, this.mentalHealth - Math.ceil(cfg.mentalDamage * 0.3));
            this.lastDamageReason = 'Tertabrak Truk Water Cannon Saat Aksi Demo';
        } else if (obstacleType === 'WATER_JET') {
            this.hp = Math.max(0, this.hp - cfg.hpDamage);
            this.mentalHealth = Math.max(0, this.mentalHealth - Math.ceil(cfg.mentalDamage * 0.3));
            this.lastDamageReason = 'Terpental Terkena Tembakan Air Water Cannon Bertekanan Tinggi';
        } else if (obstacleType === 'TEAR_GAS') {
            this.hp = Math.max(0, this.hp - Math.ceil(cfg.hpDamage * 0.7));
            this.mentalHealth = Math.max(0, this.mentalHealth - Math.ceil(cfg.mentalDamage * 0.7));
            this.lastDamageReason = this.hp <= 0
                ? 'Sesak Napas Parah Akibat Kepulan Gas Air Mata'
                : 'Panik & Trauma Berat Terjebak Kepulan Gas Air Mata';
        } else if (obstacleType === 'VERBAL') {
            this.mentalHealth = Math.max(0, this.mentalHealth - cfg.mentalDamage);
            this.lastDamageReason = 'Kena Mental Akibat Pertanyaan Pedas Tetangga & Keluarga Saat Kumpul';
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

    // POIN 4: Mengembalikan HANYA IKON untuk ditampilkan di HUD agar tidak bertabrakan!
    getActiveIconsString() {
        const icons = [];
        // Ikon Buff / Takdir
        if (this.hasRevive) icons.push('🤲');
        if (this.immuneTimer > 0) icons.push('🛡️');
        if (this.noObstacleTimer > 0 || this.sedekahSubuhDone) icons.push('✨');
        if (this.verbalToMoney) icons.push('🗣️');
        if (this.kipkActive) icons.push('🎓');
        if (this.hasMotor) icons.push('🏍️');
        if (this.tahajudTimer > 0) icons.push('🕌');
        // Ikon Debuff / Musibah
        if (this.ayahMeninggal) icons.push('🪦');
        if (this.ibuMeninggal) icons.push('🥀');
        if (this.sengketaTanah) icons.push('📜');
        if (this.asetDisita) icons.push('🏦');
        if (this.isPHK) icons.push('📦');
        if (this.judolActive) icons.push('🎰');
        if (this.pinjolStacks > 0) icons.push(`💳x${this.pinjolStacks}`);
        if (this.kecelakaanActive || this.noHealTimer > 0) icons.push('🩼');
        if (this.hpRusak) icons.push('📱');
        if (this.pandemiActive) icons.push('😷');

        return icons.length > 0 ? icons.join(' ') : '-';
    }

    showNotification(text, duration = 2.0) {
        this.notificationText = text;
        this.notificationTimer = duration;
    }

    update(dt, callbacks = {}) {
        if (this.notificationTimer > 0) this.notificationTimer -= dt;
        if (this.immuneTimer > 0) this.immuneTimer = Math.max(0, this.immuneTimer - dt);
        if (this.noObstacleTimer > 0) this.noObstacleTimer = Math.max(0, this.noObstacleTimer - dt);
        if (this.noHealTimer > 0) this.noHealTimer = Math.max(0, this.noHealTimer - dt);
        if (this.tahajudTimer > 0) this.tahajudTimer = Math.max(0, this.tahajudTimer - dt);

        // 1. Efek Aset Disita (-500k tiap 10 detik)
        if (this.asetDisita) {
            this.asetDisitaTimer += dt;
            if (this.asetDisitaTimer >= 10.0) {
                this.asetDisitaTimer -= 10.0;
                this.spendRupiah(500000);
                if (callbacks.onAsetDisita) callbacks.onAsetDisita();
            }
        }

        // 2. Efek Judol (-100k x 2^n tiap 10 detik)
        if (this.judolActive) {
            this.judolTimer += dt;
            if (this.judolTimer >= 10.0) {
                this.judolTimer -= 10.0;
                const penalty = this.judolCurrentPenalty;
                this.spendRupiah(penalty);
                this.judolCurrentPenalty *= 2; // Eksponensial x2 terus!
                if (callbacks.onJudolTick) callbacks.onJudolTick(penalty);
            }
        }

        // 3. Efek Wabah Pandemi (-1 HP tiap 1 detik)
        if (this.pandemiActive && !this.isImmune()) {
            this.pandemiTickTimer += dt;
            if (this.pandemiTickTimer >= 1.0) {
                this.pandemiTickTimer -= 1.0;
                this.hp = Math.max(0, this.hp - 1);
                this.lastDamageReason = 'Gagal Bertahan Melawan Wabah Pandemi (-1 HP/detik)';
                if (callbacks.onTickDamage) callbacks.onTickDamage();
            }
        }

        // 4. Efek Pasif Fresh Graduate (-1 Mental Health tiap 1 detik)
        if (this.avatar.mhDrainPerSec && !this.isImmune()) {
            this.avatarPassiveTimer += dt;
            if (this.avatarPassiveTimer >= 1.0) {
                this.avatarPassiveTimer -= 1.0;
                this.mentalHealth = Math.max(0, this.mentalHealth - this.avatar.mhDrainPerSec);
                this.lastDamageReason = 'Overthinking & Krisis Identitas Fresh Graduate (-1 MH/detik)';
                if (callbacks.onTickDamage) callbacks.onTickDamage();
            }
        }
    }

    formatRupiah(num) {
        return 'Rp ' + num.toLocaleString('id-ID');
    }
}