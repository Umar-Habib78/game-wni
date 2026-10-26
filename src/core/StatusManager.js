import { CONFIG } from '../Config.js';
import { playSound } from '../Assets.js';

export class StatusManager {
    constructor(avatarConfig = CONFIG.AVATARS[0]) {
        this.avatar = { ...avatarConfig };
        this.maxHp = this.avatar.hp;
        this.maxMental = this.avatar.mental;
        this.hp = this.maxHp;
        this.mentalHealth = this.maxMental;

        this.currentDesil = this.avatar.desil;
        this.rupiah = CONFIG.DESIL_TABLE[this.currentDesil].minRupiah;
        
        this.stars = 0;
        this.maxStars = 5;
        this.waterParryCount = 0;

        this.notificationText = '';
        this.notificationTimer = 0;
        this.lastDamageReason = 'Realita Kehidupan WNI';

        this.triggeredMusibah = new Set();
        this.triggeredTakdir = new Set();

        this.isUnemployed = !!this.avatar.startsUnemployed;
        this.hasEverWorked = !this.isUnemployed;

        this.ayahMeninggal = false;
        this.ibuMeninggal = false;
        this.sengketaTanah = false;
        this.asetDisita = false;
        this.asetDisitaTimer = 0;

        this.judolActive = false;
        this.judolTimer = 0;
        this.judolCurrentPenalty = 100000;

        this.pinjolStacks = 0;
        this.kecelakaanActive = false;
        this.noHealTimer = 0;
        this.hpRusak = false;
        this.pandemiActive = false;
        this.pandemiTickTimer = 0;

        // Variabel Khusus Avatar & Video Update
        this.kopiRushTimer = 0;
        this.bansosTakenCount = 0;
        this.privilegeStripped = false;
        this.unemployedMonthsCounter = 0; // Pengangguran: Tiap 3 bulan belum kerja -> Arisan Keluarga!

        // Variabel Evakuasi Petugas Damkar (Dari Video)
        this.damkarRescueTimer = 0;       // Berhenti diam 5 detik saat evakuasi
        this.damkarDrainAccum = 0;
        this.damkarEvacCount = 0;         // 5x Evakuasi -> Viral "Damkar Selalu Cepat"!

        // Variabel Pelacak 3 Ending
        this.backToNatureTimer = 0;       // Hitung mundur 10 menit (600 detik) tanpa Keterima Kerja di D1-D3
        this.verbalParryTotal = 0;
        this.hasToefl = false;            // Dokumen 1 LPDP
        this.hasLoa = false;              // Dokumen 2 LPDP

        this.monthsSinceLastPayday = 0;

        this.salaryMultiplier = this.isUnemployed ? 0 : (this.avatar.salaryMult || 1.0);
        this.baseIncomeMultiplier = this.avatar.incomeMult || 1.0;
        this.hpBaruCoinMult = 1.0;

        this.sedekahSubuhDone = false;
        this.noObstacleTimer = 0;
        this.immuneTimer = 0;
        this.hasRevive = false;
        this.verbalToMoney = false;

        this.kipkActive = false;
        this.kipkMonthCounter = 0;
        this.hasMotor = false;
        this.tahajudTimer = 0;
    }

    getDesilConfig() {
        return CONFIG.DESIL_TABLE[this.currentDesil];
    }

    getPlayerSpeedMultiplier() {
        // Jika Damkar sedang melakukan Evakuasi 5 detik, karakter berhenti berlari di tempat!
        if (this.damkarRescueTimer > 0) return 0;

        let mult = this.avatar.avatarSpeedMult || 1.0;
        if (this.kecelakaanActive) mult *= 0.70;
        if (this.hasMotor) mult *= 1.25;
        if (this.kopiRushTimer > 0) mult *= 1.30;
        return mult;
    }

    // Memulai Evakuasi Warga selama 5 detik (Khusus Damkar)
    startDamkarEvacuation(taskLabel) {
        this.damkarRescueTimer = 5.0;
        this.damkarDrainAccum = 0;
        this.showNotification(`🚒 ${taskLabel}! Berhenti 5 Detik untuk Evakuasi (-10 HP & -10 MH/dtk)! (${this.damkarEvacCount + 1}/5 Menuju Viral)`, 5.0);
        playSound('SFX_POWERUP');
    }

    // Mengecek apakah salah satu dari 3 Ending Satir sudah terpenuhi!
    checkEndingCondition() {
        // 1. ENDING 3: Jalur LPDP ("Brain Drain") -> Punya Sertifikat TOEFL 650 + LoA Ivy League
        if (this.hasToefl && this.hasLoa) {
            return CONFIG.ENDINGS.TYPES.ENDING_3;
        }
        // 2. ENDING 2: Back to Nature -> Desil 1-3, belum pernah ambil Keterima Kerja selama 10 menit, MH >= 80%, & pernah Parry Verbal
        if (
            this.avatar.canBackToNature &&
            this.currentDesil <= 3 &&
            !this.hasEverWorked &&
            this.backToNatureTimer >= CONFIG.ENDINGS.BACK_TO_NATURE_TIME &&
            this.mentalHealth >= this.maxMental * 0.8 &&
            this.verbalParryTotal >= 1
        ) {
            return CONFIG.ENDINGS.TYPES.ENDING_2;
        }
        // 3. ENDING 1: Pindah Warga Negara -> Mencapai Desil 10 dengan saldo >= Rp 100 Miliar
        if (this.currentDesil === 10 && this.rupiah >= CONFIG.ENDINGS.EXODUS_MONEY_REQ) {
            return CONFIG.ENDINGS.TYPES.ENDING_1;
        }
        return null;
    }

    stripAllPrivileges() {
        this.privilegeStripped = true;
        this.avatar.immuneChasers = false;
        this.avatar.immuneRegularObstacles = false;
        this.avatar.immuneVerbal = false;
        this.avatar.immuneMoneyMusibah = false;
        this.avatar.ignoreMacet = false;
        this.avatar.confiscatePungli = false;
        this.avatar.bansosTripleCash = false;
        this.avatar.noTakdir = true;
        this.isUnemployed = true;
        this.salaryMultiplier = 0;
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
        if (this.noHealTimer > 0) return false;
        this.hp = Math.min(this.maxHp, this.hp + amount);
        return true;
    }

    healMental(amount) {
        this.mentalHealth = Math.min(this.maxMental, this.mentalHealth + amount);
    }

    upgradeDesilBy(steps = 1) {
        const maxAllowed = this.kipkActive ? 4 : 10;
        this.currentDesil = Math.min(maxAllowed, this.currentDesil + steps);
        const minReq = CONFIG.DESIL_TABLE[this.currentDesil].minRupiah;
        if (this.rupiah < minReq) {
            this.rupiah = minReq;
        }
    }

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
        if (this.avatar.immuneMoneyMusibah && musibahCfg.isMoneyRelated) {
            this.showNotification(`🛡️ PRIVILEGE KETUA PARTAI: Kebal dari ${musibahCfg.label}!`, 2.5);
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
            case 'AYAH_MENINGGAL':
                this.ayahMeninggal = true;
                this.maxHp = Math.max(20, this.maxHp - 50);
                this.hp = Math.min(this.hp, this.maxHp);
                this.lastDamageReason = 'Kesedihan Mendalam & Kelelahan Setelah Ayah Meninggal';
                this.showNotification(`🪦 MUSIBAH: Ayah Meninggal! (Max HP -50 Permanen & Turun ke Desil ${this.currentDesil})`, 4.0);
                break;

            case 'IBU_MENINGGAL':
                this.ibuMeninggal = true;
                this.maxMental = Math.max(20, this.maxMental - 50);
                this.mentalHealth = Math.min(this.mentalHealth, this.maxMental);
                this.lastDamageReason = 'Guncangan Batin Setelah Ibu Meninggal';
                this.showNotification(`🥀 MUSIBAH: Ibu Meninggal! (Max Mental -50 Permanen & Turun ke Desil ${this.currentDesil})`, 4.0);
                break;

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
                this.isUnemployed = true;
                this.showNotification(`📦 MUSIBAH: KENA PHK! (Gaji Bulanan Hilang, Cuti/Lembur Terkunci, & Turun ke Desil ${this.currentDesil})`, 4.0);
                break;

            case 'JUDOL': {
                this.judolActive = true;
                this.judolTimer = 0;
                this.judolCurrentPenalty = 100000;
                const triggerPolice = this.addStar(1, 'Terdeteksi Main Judol Ilegal!');
                if (triggerPolice && gameRef) gameRef.taxChaser.startChase('POLICE');
                this.showNotification('🎰 MUSIBAH: Kecanduan Judol! (-100k x2 Lipat Tiap 10 Detik Permanen & +1 ⭐ Polisi!)', 4.0);
                break;
            }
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
                this.hasRevive = false;
                this.immuneTimer = 0;
                this.noObstacleTimer = 0;
                this.sedekahSubuhDone = false;
                this.verbalToMoney = false;
                this.hasMotor = false;
                this.kipkActive = false;
                this.tahajudTimer = 0;
                this.hpBaruCoinMult = 1.0;
                this.showNotification(`🌊 MUSIBAH: Rumah Kebanjiran! (Mental -40, SEMUA BUFF HILANG, & Turun 3 Desil ke D${this.currentDesil})`, 4.5);
                break;

            case 'HP_RUSAK':
                this.hpRusak = true;
                if (gameRef) gameRef.coinSpawner.reset();
                this.showNotification('📱 MUSIBAH: HP Rusak! (50% Layar Kanan Blur & Semua Koin di Jalan Hilang!)', 4.0);
                break;

            case 'PANDEMI':
                this.pandemiActive = true;
                this.pandemiTickTimer = 0;
                this.lastDamageReason = 'Gagal Bertahan Melawan Wabah Pandemi (-1 HP/detik)';
                this.showNotification(`😷 MUSIBAH: Wabah Pandemi! (HP Terkuras -1 Tiap Detik & Turun 3 Desil ke D${this.currentDesil})`, 4.5);
                break;

            case 'IPK_ANJLOK':
                this.kipkActive = false;
                this.mentalHealth = Math.max(0, this.mentalHealth - 30);
                this.lastDamageReason = 'Stres Berat Karena IPK Anjlok & Beasiswa KIP-K Dicabut';
                this.checkDesilUpgrade();
                this.showNotification(`📉 MUSIBAH: IPK Anjlok (<2.75)! (KIP-K Dicabut & Mental -30, TAPI Kunci Desil 5-10 Kini Terbuka!)`, 4.5);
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
                this.isUnemployed = false;
                this.unemployedMonthsCounter = 0;
                if (!this.hasEverWorked) {
                    this.hasEverWorked = true;
                    this.salaryMultiplier = 1.0;
                    if (this.avatar.id === 'AV_PENGANGGURAN') this.baseIncomeMultiplier = 1.0;
                    this.showNotification(`👔 TAKDIR: Keterima Kerja Pertama! (Dapat Gaji Bulanan Penuh & Bisa Ambil Cuti/Lembur!)`, 4.0);
                    return `👔 DAPAT KERJA TETAP!`;
                } else {
                    this.salaryMultiplier = (this.salaryMultiplier || 1.0) * 2;
                    this.showNotification(`👔 TAKDIR: Keterima Kerja Baru! (Gaji Aktif Lagi & Naik ${this.salaryMultiplier}x Lipat!)`, 4.0);
                    return `👔 GAJI ${this.salaryMultiplier}X LIPAT!`;
                }

            case 'UTANG_LUNAS':
                this.pinjolStacks = Math.max(0, this.pinjolStacks - 1);
                this.showNotification(`💸 TAKDIR: Utang Lunas! (1x Cicilan Pinjol Lunas! Sisa Pinjol: ${this.pinjolStacks}x)`, 3.5);
                return '💸 1X PINJOL LUNAS!';

            case 'HP_BARU':
                this.hpRusak = false;
                this.triggeredMusibah.delete('HP_RUSAK');
                this.upgradeDesilBy(2);
                this.hpBaruCoinMult = 2.0;
                this.showNotification(`📲 TAKDIR: Beli HP Baru! (Layar Normal, Naik 2 Desil ke D${this.currentDesil}, & Koin 2x Lipat!)`, 4.5);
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
                this.showNotification('🎓 TAKDIR: KIP-K Cair! (+Rp 5,7 Juta/6 bln! AWAS: Desil Terkunci Maks di Desil 4 Selama KIP-K Aktif!)', 4.5);
                return '🎓 KIP-K (+5,7JT | CAP D4)!';

            case 'MENANG_GIVEAWAY':
                this.noHealTimer = 0;
                this.hp = this.maxHp;
                this.mentalHealth = this.maxMental;
                this.hasMotor = true;
                this.showNotification('🏍️ TAKDIR: Menang Giveaway! (HP & Mental Penuh 100% + Dapat Motor Speed +25% Permanen!)', 4.5);
                return '🏍️ FULL HEAL + MOTOR BARU!';

            case 'TAHAJUD':
                this.sengketaTanah = false;
                this.asetDisita = false;
                this.judolActive = false;
                this.pinjolStacks = 0;
                this.kecelakaanActive = false;
                this.noHealTimer = 0;
                this.hpRusak = false;
                this.pandemiActive = false;
                this.resetStars();
                if (gameRef) gameRef.taxChaser.reset();
                this.tahajudTimer = 60.0;
                this.showNotification('🕌 TAKDIR: Berkah Tahajud! (SEMUA DEBUFF & BINTANG DIHAPUS, Rintangan Turun 50% 1 Menit!)', 5.0);
                return '🕌 SEMUA DEBUFF HILANG!';
        }
        return typeConfig.label;
    }

    applyPowerUp(typeConfig, gameRef = null) {
        // Cek Dokumen Spesial Ending LPDP (TOEFL 650 & LoA Ivy League)
        if (typeConfig.category === 'LPDP') {
            playSound('SFX_TAKDIR');
            if (typeConfig.id === 'TOEFL_650') {
                this.hasToefl = true;
                const statusMsg = this.hasLoa ? 'SIAP TERBANG LPDP!' : 'Cari [✉️ LoA Ivy League] di Zona Perkantoran!';
                this.showNotification(`📄 DAPAT SERTIFIKAT TOEFL 650! (${statusMsg})`, 4.0);
                return '📄 TOEFL 650 DIDAPAT!';
            }
            if (typeConfig.id === 'LOA_IVY') {
                this.hasLoa = true;
                const statusMsg = this.hasToefl ? 'SIAP TERBANG LPDP!' : 'Cari [📄 Sertifikat TOEFL 650] di Zona Perkantoran!';
                this.showNotification(`✉️ DAPAT LoA KAMPUS IVY LEAGUE! (${statusMsg})`, 4.0);
                return '✉️ LoA IVY LEAGUE DIDAPAT!';
            }
        }

        if (typeConfig.category === 'TAKDIR') {
            return this.applyTakdir(typeConfig, gameRef);
        }

        if (this.avatar.cannotTakeAmplopLembur && (typeConfig.id === 'AMPLOP' || typeConfig.id === 'LEMBUR')) {
            this.showNotification(`🚒 DEDIKASI DAMKAR: Menolak ${typeConfig.label} Demi Fokus Menolong Warga!`, 2.0);
            return '🚒 FOKUS TUGAS!';
        }

        const cfg = this.getDesilConfig();

        if (typeConfig.id === 'BANSOS') {
            if (this.avatar.bansosDemotesToD1 && !this.privilegeStripped) {
                playSound('SFX_MUSIBAH');
                this.stripAllPrivileges();
                this.currentDesil = 1;
                this.rupiah = 0;
                this.showNotification('🚨 SIDANG KODE ETIK! Polisi Ketahuan Ambil Bansos: Turun ke Desil 1, Semua Kekebalan Hilang, & Gaji Rp 0!', 5.0);
                return '🚨 DIPECAT KE DESIL 1!';
            }

            if (this.avatar.bansosOttKpkLimit && !this.privilegeStripped) {
                this.bansosTakenCount++;
                if (this.bansosTakenCount >= this.avatar.bansosOttKpkLimit) {
                    playSound('SFX_MUSIBAH');
                    this.stripAllPrivileges();
                    this.rupiah = Math.floor(this.rupiah * 0.20);
                    this.currentDesil = 1;
                    this.showNotification('🧥 OTT KPK (ROMPI ORANYE)! Korupsi Bansos 3x: 80% Harta Disita, Anjlok ke Desil 1, Kekebalan Hilang & Gaji Rp 0!', 5.5);
                    return '🧥 OTT KPK! TURUN DESIL 1!';
                }
            }

            playSound('SFX_BANSOS');
            const desilBefore = this.currentDesil;
            const cashMult = this.avatar.bansosTripleCash ? 3 : 1;

            if (this.currentDesil < (this.kipkActive ? 4 : 10)) {
                const targetDesil = this.currentDesil + 1;
                const requiredMoney = CONFIG.DESIL_TABLE[targetDesil].minRupiah;
                const bonusCash = Math.max(2000000, requiredMoney - this.rupiah) * cashMult;
                this.rupiah += bonusCash;
                this.currentDesil = targetDesil;
                this.showNotification(`📦 BANSOS! +${this.formatRupiah(bonusCash)} & NAIK DESIL ${this.currentDesil}!`, 3.5);
            } else {
                const bonusCash = 5000000 * cashMult;
                this.earnRupiah(bonusCash);
                if (this.kipkActive) {
                    this.showNotification(`📦 BANSOS CAIR: +${this.formatRupiah(bonusCash)} (Tertahan di Desil 4 karena KIP-K Aktif!)`, 3.5);
                } else if (this.avatar.bansosOttKpkLimit && !this.privilegeStripped) {
                    this.showNotification(`📦 KORUPSI BANSOS 3X LIPAT (${this.bansosTakenCount}/3 Sebelum OTT KPK): +${this.formatRupiah(bonusCash)}!`, 3.5);
                }
            }

            if ((desilBefore === 8 || desilBefore === 9) && !this.avatar.immuneChasers) {
                const triggerPolice = this.addStar(1, `Korupsi Bansos di Desil ${desilBefore}!`);
                if (triggerPolice && gameRef) gameRef.taxChaser.startChase('POLICE');
                return `📦 BANSOS ILEGAL! (+1 ⭐)`;
            }
            return `BANSOS! +DESIL ${this.currentDesil}`;
        }

        if (typeConfig.hp > 0) {
            let healAmt = typeConfig.hp;
            if (this.avatar.foodHealMult && (typeConfig.id === 'NASI' || typeConfig.id === 'KOPI')) {
                healAmt *= this.avatar.foodHealMult;
            }
            const healed = this.healHP(healAmt);
            if (!healed) {
                this.showNotification('🩼 GAGAL PULIH HP! Efek Luka Kecelakaan Masih Aktif!', 2.0);
                return '🩼 GAGAL HEAL!';
            }
            if (typeConfig.id === 'KOPI' && this.avatar.kopiSpeedBoost) {
                this.kopiRushTimer = 8.0;
                this.showNotification(`☕ KOPI PROYEK: HP +${healAmt} & Speed Lari +30% Selama 8 Detik!`, 2.5);
                return `☕ +${healAmt} HP & SPEED RUSH!`;
            }
        }

        if (typeConfig.hp < 0 && !this.isImmune()) {
            let dmg = Math.abs(typeConfig.hp);
            if (typeConfig.id === 'GORENGAN' && this.avatar.gorenganDamageMult) {
                dmg *= this.avatar.gorenganDamageMult;
            }
            this.hp = Math.max(0, this.hp - dmg);
            this.lastDamageReason = typeConfig.id === 'LEMBUR'
                ? 'Kelelahan Fisik Akibat Kebanyakan Lembur Bagai Kuda'
                : 'Keracunan Kolesterol Gorengan Limbah Plastik';
        }

        if (typeConfig.mental > 0) this.healMental(typeConfig.mental);

        if (typeConfig.mental < 0 && !this.isImmune()) {
            if (typeConfig.id === 'FOMO' && this.avatar.fomoDrop90) {
                const dropAmt = Math.ceil(this.mentalHealth * 0.90);
                this.mentalHealth = Math.max(1, this.mentalHealth - dropAmt);
                this.lastDamageReason = 'Depresi Berat Melihat Teman Seangkatan Sudah Lulus & Nikah (Scroll FOMO)';
                this.showNotification(`📱 SCROLL FOMO SEMESTER 14: Mental Langsung Drop -90% (-${dropAmt} MH)!`, 3.5);
                playSound('SFX_HIT');
                return `📱 MENTAL DROP -90%!`;
            } else {
                this.mentalHealth = Math.max(0, this.mentalHealth + typeConfig.mental);
                this.lastDamageReason = typeConfig.id === 'LEMBUR'
                    ? 'Stres Berat & Burnout Akibat Lembur Berlebihan'
                    : 'Depresi Akut Akibat Keseringan Scroll FOMO di Medsos';
            }
        }

        if (typeConfig.id === 'CUTI' && this.reduceStar(1)) {
            this.showNotification(`🛌 CUTI ACC: Mental +35 & Bintang Polisi Turun Jadi ${this.stars}⭐!`, 2.5);
            return `🛌 +35 MH & -1 ⭐`;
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
        const maxAllowedDesil = this.kipkActive ? 4 : 10;
        for (let d = maxAllowedDesil; d > this.currentDesil; d--) {
            if (this.rupiah >= CONFIG.DESIL_TABLE[d].minRupiah) {
                this.currentDesil = d;
                const capNote = (this.kipkActive && d === 4) ? ' (MENTOK DESIL 4 KARENA BEASISWA KIP-K AKTIF!)' : '!';
                this.showNotification(`⬆️ NAIK KE DESIL ${this.currentDesil}${capNote}`, 3.0);
                playSound('SFX_LEVELUP');
                break;
            }
        }
    }

    triggerMonthlyPayday(currentMonthIndex = 0, currentZoneId = 'ZONA_1', onArisanTriggered = null) {
        if (this.avatar.uktSemesterFee && (currentMonthIndex === 0 || currentMonthIndex === 6)) {
            this.spendRupiah(this.avatar.uktSemesterFee);
            this.showNotification(`🎓 TAGIHAN UKT SEMESTER 14 (1 Jan/Jul): Saldo Terpotong -${this.formatRupiah(this.avatar.uktSemesterFee)}!`, 4.0);
            playSound('SFX_HIT');
        }

        if (this.kipkActive) {
            this.kipkMonthCounter++;
            if (this.kipkMonthCounter >= 6) {
                this.kipkMonthCounter = 0;
                this.rupiah += 5700000;
                this.checkDesilUpgrade();
                this.showNotification('🎓 BEASISWA KIP-K SEMESTER BARU CAIR: +Rp 5.700.000! (Tertahan Maks di Desil 4)', 3.5);
                playSound('SFX_TAKDIR');
            }
        }

        const pinjolCut = this.pinjolStacks * 100000;
        if (pinjolCut > 0) this.spendRupiah(pinjolCut);

        if (this.isUnemployed || this.salaryMultiplier <= 0) {
            // Mekanik Video untuk Pengangguran Santuy: Bertahan > 3 bulan tanpa kerja memicu Arisan Keluarga / Lebaran!
            if (this.avatar.arisanEventEvery3Months) {
                this.unemployedMonthsCounter++;
                if (this.unemployedMonthsCounter >= 3) {
                    this.unemployedMonthsCounter = 0;
                    this.showNotification('🗣️ MUSIBAH ARISAN KELUARGA / LEBARAN! (3 Bulan Menganggur: Siapkan Parry Hadapi Pertanyaan Sanak Saudara!)', 4.5);
                    playSound('SFX_MUSIBAH');
                    if (onArisanTriggered) onArisanTriggered();
                    return false;
                }
            }
            const cutMsg = pinjolCut > 0 ? ` & Dipotong Pinjol -${this.formatRupiah(pinjolCut)}` : '';
            this.showNotification(`📅 TANGGAL 1: Gaji Rp 0 (Belum Kerja / PHK)${cutMsg}!`, 2.8);
            return false;
        }

        if (this.avatar.noRainSalary && currentZoneId === 'ZONA_1') {
            this.showNotification('🌧️ PROYEK LIBUR MUSIM HUJAN/BANJIR: Upah Borongan Kuli Proyek Bulan Ini Rp 0!', 3.5);
            playSound('SFX_HIT');
            return false;
        }

        this.monthsSinceLastPayday++;
        const interval = this.avatar.paydayInterval || 1;
        if (this.monthsSinceLastPayday < interval) {
            this.showNotification(`📅 TANGGAL 1: Gaji Damkar Baru Cair Bulan Depan!`, 2.5);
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
        if (multiplier === 1) {
            const starReduced = this.reduceStar(1);
            const starNote = starReduced ? ` | Uang Damai: Bintang Turun Jadi ${this.stars}⭐!` : '';
            this.showNotification(`👮 BAYAR UPETI PUNGLI: -${this.formatRupiah(fee)}${starNote}`, 2.5);
        } else {
            this.showNotification(`👮 KETANGKEP OKNUM PUNGLI (${multiplier}X): -${this.formatRupiah(fee)}!`, 3.0);
        }
    }

    isImmune() {
        return this.immuneTimer > 0;
    }

    takeDamage(obstacleType, obstacleLabel = '') {
        if (this.isImmune()) return 0;

        const cfg = this.getDesilConfig();
        if (obstacleType === 'GROUND') {
            this.hp = Math.max(0, this.hp - cfg.hpDamage);
            this.mentalHealth = Math.max(0, this.mentalHealth - Math.ceil(cfg.mentalDamage * 0.3));
            this.lastDamageReason = this.hp <= 0
                ? 'Tumbang Setelah Terperosok Lubang Jalanan & Banjir'
                : 'Stres Frustrasi Menghadapi Jalanan Rusak & Banjir';
            playSound('SFX_HIT');
            return cfg.hpDamage;
        } else if (obstacleType === 'LOW_PORTAL') {
            this.hp = Math.max(0, this.hp - cfg.hpDamage);
            this.mentalHealth = Math.max(0, this.mentalHealth - Math.ceil(cfg.mentalDamage * 0.3));
            this.lastDamageReason = 'Tersengat & Terjerat Kabel Semrawut Karena Lupa Menunduk';
            playSound('SFX_HIT');
            return cfg.hpDamage;
        } else if (obstacleType === 'WATER_TRUCK') {
            this.hp = Math.max(0, this.hp - cfg.hpDamage);
            this.mentalHealth = Math.max(0, this.mentalHealth - Math.ceil(cfg.mentalDamage * 0.3));
            this.lastDamageReason = 'Tertabrak Truk Water Cannon Saat Aksi Demo';
            playSound('SFX_HIT');
            return cfg.hpDamage;
        } else if (obstacleType === 'WATER_JET') {
            this.hp = Math.max(0, this.hp - cfg.hpDamage);
            this.mentalHealth = Math.max(0, this.mentalHealth - Math.ceil(cfg.mentalDamage * 0.3));
            this.lastDamageReason = 'Terpental Terkena Tembakan Air Water Cannon Bertekanan Tinggi';
            playSound('SFX_HIT');
            return cfg.hpDamage;
        } else if (obstacleType === 'TEAR_GAS') {
            this.hp = Math.max(0, this.hp - Math.ceil(cfg.hpDamage * 0.7));
            this.mentalHealth = Math.max(0, this.mentalHealth - Math.ceil(cfg.mentalDamage * 0.7));
            this.lastDamageReason = this.hp <= 0
                ? 'Sesak Napas Parah Akibat Kepulan Gas Air Mata'
                : 'Panik & Trauma Berat Terjebak Kepulan Gas Air Mata';
            playSound('SFX_HIT');
            return Math.ceil(cfg.hpDamage * 0.7);
        } else if (obstacleType === 'VERBAL') {
            if (this.avatar.viralCut20Pct && obstacleLabel.includes('Viral di Medsos')) {
                const cut = Math.floor(this.rupiah * 0.20);
                this.spendRupiah(cut);
                this.showNotification(`📱 VIRAL DI MEDSOS! Saldo Dipotong -20% (-${this.formatRupiah(cut)}) untuk Biaya Klarifikasi & Mutasi!`, 3.5);
            }

            let dmg = cfg.mentalDamage;
            if (this.avatar.onlyHurtByKapanLulus) {
                if (obstacleLabel.includes('Kapan lulus')) {
                    dmg = cfg.mentalDamage * 3;
                    this.lastDamageReason = 'Kena Mental Parah Ditanya "Kapan Lulus?" Saat Semester 14 (Damage 3x Lipat!)';
                    this.showNotification(`🗣️ "KAPAN LULUS?!" Damage Mental 3x Lipat (-${dmg} MH)!`, 3.0);
                } else {
                    return 0;
                }
            } else if (this.avatar.verbalDamageMult) {
                dmg = Math.ceil(cfg.mentalDamage * this.avatar.verbalDamageMult);
                this.lastDamageReason = `Kena Mental 2x Lipat Akibat Sindiran ${obstacleLabel} Saat Menganggur`;
            } else {
                this.lastDamageReason = `Kena Mental Akibat Pertanyaan Pedas ${obstacleLabel}`;
            }

            this.mentalHealth = Math.max(0, this.mentalHealth - dmg);
            playSound('SFX_HIT');
            return dmg;
        }
        return 0;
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

    getActiveIconsString() {
        const icons = [];
        if (this.isUnemployed) icons.push('🚫Kerja');
        if (this.hasToefl) icons.push('📄TOEFL');
        if (this.hasLoa) icons.push('✉️LoA');
        if (this.avatar.hasDamkarRescue) icons.push(`🚒(${this.damkarEvacCount}/5)`);
        if (this.kopiRushTimer > 0) icons.push('☕⚡');
        if (this.hasRevive) icons.push('🤲');
        if (this.immuneTimer > 0) icons.push('🛡️');
        if (this.noObstacleTimer > 0 || this.sedekahSubuhDone) icons.push('✨');
        if (this.verbalToMoney) icons.push('🗣️');
        if (this.kipkActive) icons.push('🎓(CapD4)');
        if (this.hasMotor) icons.push('🏍️');
        if (this.tahajudTimer > 0) icons.push('🕌');
        if (this.ayahMeninggal) icons.push('🪦');
        if (this.ibuMeninggal) icons.push('🥀');
        if (this.sengketaTanah) icons.push('📜');
        if (this.asetDisita) icons.push('🏦');
        if (this.judolActive) icons.push('🎰');
        if (this.pinjolStacks > 0) icons.push(`💳x${this.pinjolStacks}`);
        if (this.kecelakaanActive || this.noHealTimer > 0) icons.push('🩼');
        if (this.hpRusak) icons.push('📱');
        if (this.pandemiActive) icons.push('😷');
        if (this.privilegeStripped) icons.push('🧥OTT/Pecat');

        return icons.length > 0 ? icons.join(' ') : 'Normal';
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
        if (this.kopiRushTimer > 0) this.kopiRushTimer = Math.max(0, this.kopiRushTimer - dt);

        // Pelacak waktu bertahan tanpa kerja di Desil 1-3 untuk Ending 2 (Back to Nature)
        if (this.avatar.canBackToNature && !this.hasEverWorked && this.currentDesil <= 3) {
            this.backToNatureTimer += dt;
        }

        // Logika Evakuasi 5 Detik Petugas Damkar (-10 HP & -10 MH tiap detik!)
        if (this.damkarRescueTimer > 0) {
            this.damkarRescueTimer = Math.max(0, this.damkarRescueTimer - dt);
            this.damkarDrainAccum += dt;
            if (this.damkarDrainAccum >= 1.0) {
                this.damkarDrainAccum -= 1.0;
                this.hp = Math.max(0, this.hp - 10);
                this.mentalHealth = Math.max(0, this.mentalHealth - 10);
                this.lastDamageReason = 'Kelelahan Fisik & Mental Saat Evakuasi Non-Kebakaran Warga';
                if (callbacks.onDamkarDrain) callbacks.onDamkarDrain();
                if (callbacks.onTickDamage) callbacks.onTickDamage();
            }
            // Jika berhasil selamat melewati 5 detik evakuasi
            if (this.damkarRescueTimer === 0 && this.hp > 0 && this.mentalHealth > 0) {
                this.damkarEvacCount++;
                if (this.damkarEvacCount >= 5) {
                    this.damkarEvacCount = 0;
                    this.hp = this.maxHp;
                    this.mentalHealth = this.maxMental;
                    const viralBonus = this.earnRupiah(this.getDesilConfig().coinValue * 20);
                    this.showNotification(`✨ VIRAL: "DAMKAR SELALU CEPAT"! (5x Evakuasi Sukses: HP & MH Pulih 100% + Apresiasi Netizen ${this.formatRupiah(viralBonus)}!)`, 4.5);
                    playSound('SFX_TAKDIR');
                } else {
                    this.showNotification(`✅ EVAKUASI SELESAI (${this.damkarEvacCount}/5 Menuju Viral Apresiasi Netizen)! Lanjut Lari!`, 2.5);
                }
            }
        }

        if (this.asetDisita) {
            this.asetDisitaTimer += dt;
            if (this.asetDisitaTimer >= 10.0) {
                this.asetDisitaTimer -= 10.0;
                this.spendRupiah(500000);
                if (callbacks.onAsetDisita) callbacks.onAsetDisita();
            }
        }

        if (this.judolActive) {
            this.judolTimer += dt;
            if (this.judolTimer >= 10.0) {
                this.judolTimer -= 10.0;
                const penalty = this.judolCurrentPenalty;
                this.spendRupiah(penalty);
                this.judolCurrentPenalty *= 2;
                if (callbacks.onJudolTick) callbacks.onJudolTick(penalty);
            }
        }

        if (this.pandemiActive && !this.isImmune()) {
            this.pandemiTickTimer += dt;
            if (this.pandemiTickTimer >= 1.0) {
                this.pandemiTickTimer -= 1.0;
                this.hp = Math.max(0, this.hp - 1);
                this.lastDamageReason = 'Gagal Bertahan Melawan Wabah Pandemi (-1 HP/detik)';
                if (callbacks.onTickDamage) callbacks.onTickDamage();
            }
        }
    }

    formatRupiah(num) {
        return 'Rp ' + num.toLocaleString('id-ID');
    }
}