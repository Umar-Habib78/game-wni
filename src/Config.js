export const CONFIG = {
    CANVAS_WIDTH: 1280,
    CANVAS_HEIGHT: 720,
    GROUND_Y: 620,

    CREDITS: {
        TITLE: 'WNI: FAR FROM SEJAHTERA',
        AUTHOR: 'Created by Septian Eko Prasetyo, S.Pd., M.Eng. | Modified by [Nama Kamu - NIM]'
    },

    SETTINGS: {
        audioEnabled: true,
        showFloatingText: true,
        showHitbox: false
    },

    STAGE: {
        MONTHS_PER_ROTATION: 2
    },

    // KONFIGURASI 3 ENDING SATIR (DARI VIDEO & TEKS)
    ENDINGS: {
        EXODUS_MONEY_REQ: 100000000000, // Rp 100 Miliar untuk Ending 1 (Pindah Warga Negara)
        BACK_TO_NATURE_TIME: 600,       // 600 detik (10 menit) untuk Ending 2 (Back to Nature)
        TYPES: {
            ENDING_1: {
                id: 'ENDING_1',
                title: '🏆 ENDING 1: EKSODUS OLIGARKI (PINDAH WARGA NEGARA)',
                visualDesc: '🚁 Helikopter pribadi mendarat di tengah kemacetan... Paspor Garuda berganti Paspor Merah Singapura di Penthouse Marina Bay Sands.',
                quote: '"Selamat! Anda memenangkan permainan dengan cara berhenti menjadi orang Indonesia. Sumpah setia baru telah diucapkan, pajak Anda tidak lagi membiayai bansos. Selamat tinggal kabel semrawut dan jalan berlubang!"',
                color: '#feca57'
            },
            ENDING_2: {
                id: 'ENDING_2',
                title: '🏕️ ENDING 2: BACK TO NATURE (MELARIKAN DIRI DARI PERADABAN)',
                visualDesc: '📱 Smartphone retak dilempar ke tong sampah... Menanam padi, memancing di sungai jernih, dan tidur di rumah panggung kayu tanpa sinyal internet.',
                quote: '"Anda menyerah mengejar kasta sosial, dan itu adalah keputusan terbaik. Tanpa cicilan pinjol, tanpa tekanan \'kapan lulus\', dan tanpa media sosial. Anda miskin di data BPS, tetapi Anda adalah manusia paling merdeka di bumi."',
                color: '#2ed573'
            },
            ENDING_3: {
                id: 'ENDING_3',
                title: '✈️ ENDING 3: JALUR LPDP ("BRAIN DRAIN")',
                visualDesc: '🛂 Melenggang di Terminal 3 Internasional Soekarno-Hatta... Berfoto di tengah salju Boston/London dengan ijazah Master & kontrak perusahaan global.',
                quote: '"Didanai oleh uang pajak rakyat Indonesia melalui beasiswa negara, namun Anda memilih untuk menetap dan membayar pajak ke pemerintah asing setelah lulus. Selamat atas keberhasilan \'Brain Drain\' Anda!"',
                color: '#54a0ff'
            }
        }
    },

    SURRENDER_QUOTES: [
        '',
        'DESIL 1: Menyerah karena saldo rekening cuma cukup buat beli gorengan.',
        'DESIL 2: Pasrah dengan keadaan, cicilan motor dan kontrakan sudah tak terkejar.',
        'DESIL 3: Memilih rebahan selamanya daripada pusing mikirin harga beras naik.',
        'DESIL 4: Lelah berpura-pura bahagia di balik tumpukan tagihan PayLater.',
        'DESIL 5: Burnout parah! Memilih resign mendadak dari hiruk-pikuk kelas menengah.',
        'DESIL 6: Tak sanggup lagi menahan beban generasi sandwich dan ekspektasi keluarga.',
        'DESIL 7: Pensiun dini! Muak dikejar target dan potongan pajak yang makin mencekik.',
        'DESIL 8: Kena cancel netizen! Memilih tutup akun dan kabur dari keramaian.',
        'DESIL 9: Mundur dari jabatan sebelum dipanggil KPK pakai rompi oranye.',
        'DESIL 10: Bosan terlalu kaya! Memilih pindah warga negara dan menikmati hidup di Swiss.'
    ],

    ZONES: {
        ZONA_1: {
            id: 'ZONA_1',
            name: 'Jalan Berlubang & Banjir Musiman',
            desc: 'Kondisi jalanan basah, berlubang, dan kabel semrawut',
            minDesil: 1,
            speedMult: 1.0,
            spawnRateMult: 1.0,
            coinRateMult: 1.0,
            hpDrainPerTick: 0,
            mentalDrainPerTick: 0,
            hasFog: false,
            noParkir: false,
            noLowPortal: false,
            tollMultiplier: 0,
            skyTop: '#1e272e',
            skyBottom: '#2f3640',
            groundColor: '#353b48',
            roadLineColor: '#00d2d3',
            bgAsset: 'BG_ZONA_1'
        },
        ZONA_2: {
            id: 'ZONA_2',
            name: 'Kemacetan Kawasan Perkantoran Ibu Kota',
            desc: 'Lari melambat 15%, rintangan rapat, stres klakson (-1 MH/2.5dtk), & lokasi spawn dokumen LPDP!',
            minDesil: 2,
            speedMult: 0.85,
            spawnRateMult: 0.78,
            coinRateMult: 1.0,
            hpDrainPerTick: 0,
            mentalDrainPerTick: 1,
            hasFog: false,
            noParkir: false,
            noLowPortal: false,
            tollMultiplier: 0,
            skyTop: '#4a1c40',
            skyBottom: '#c44536',
            groundColor: '#2d3436',
            roadLineColor: '#feca57',
            bgAsset: 'BG_ZONA_2'
        },
        ZONA_3: {
            id: 'ZONA_3',
            name: '🔥 Kebakaran Hutan & Kabut Asap Pekat',
            desc: 'Jarak pandang tertutup asap merah pekat & sesak napas parah (-4 HP & -2 MH tiap 2.5dtk!)',
            minDesil: 3,
            speedMult: 1.0,
            spawnRateMult: 0.95,
            coinRateMult: 1.1,
            hpDrainPerTick: 4,
            mentalDrainPerTick: 2,
            hasFog: true,
            noParkir: false,
            noLowPortal: false,
            tollMultiplier: 0,
            skyTop: '#4a0e0e',
            skyBottom: '#b33939',
            groundColor: '#2c2c2c',
            roadLineColor: '#ff5252',
            bgAsset: 'BG_ZONA_3'
        },
        ZONA_4: {
            id: 'ZONA_4',
            name: 'Jalan Tol Trans-Jawa / Sumatera',
            desc: 'Potong Tarif E-Toll! Kecepatan +25%, Koin Deras, Bebas Kang Parkir & Kabel!',
            minDesil: 4,
            speedMult: 1.25,
            spawnRateMult: 0.9,
            coinRateMult: 0.55,
            hpDrainPerTick: 0,
            mentalDrainPerTick: 0,
            hasFog: false,
            noParkir: true,
            noLowPortal: true,
            tollMultiplier: 5,
            skyTop: '#0c2461',
            skyBottom: '#1e3799',
            groundColor: '#1e272e',
            roadLineColor: '#2ed573',
            bgAsset: 'BG_ZONA_4'
        }
    },

    AVATARS: [
        {
            id: 'AV_PEJUANG',
            desil: 1,
            tier: 'LOW',
            name: 'Pejuang Receh',
            color: '#00d2d3',
            hp: 100,
            mental: 100,
            startsUnemployed: false,
            salaryMult: 1.0,
            incomeMult: 1.0,
            desc: 'Standar murni tanpa efek khusus (HP 100, MH 100, Gaji 100%, Koin 100%). Sudah memiliki pekerjaan tetap sejak awal.'
        },
        {
            id: 'AV_MHS_RANTAU',
            desil: 1,
            tier: 'LOW',
            name: 'Mahasiswa Rantau',
            color: '#54a0ff',
            hp: 80,
            mental: 80,
            startsUnemployed: true,
            isMahasiswa: true,
            canBackToNature: true,
            salaryMult: 0.0,
            incomeMult: 1.0,
            canReceiveKIPK: true,
            foodHealMult: 2.0,
            desc: 'Mulai belum kerja (Gaji Rp 0). Efek Nasi & Kopi 2x lipat. Bisa dapat KIP-K (+Rp 5,7 Juta/6 bln, tertahan di Desil 4 kecuali kena IPK Anjlok). Bisa memicu Ending LPDP (kumpulkan TOEFL 650 & LoA Ivy League di Zona Perkantoran) atau Ending Back to Nature!'
        },
        {
            id: 'AV_PENGANGGURAN',
            desil: 1,
            tier: 'LOW',
            name: 'Pengangguran Santuy',
            color: '#8395a7',
            hp: 100,
            mental: 60,
            startsUnemployed: true,
            canBackToNature: true,
            arisanEventEvery3Months: true,
            salaryMult: 0.0,
            incomeMult: 0.3,
            jobChanceMult: 0.5,
            verbalDamageMult: 2.0,
            parryVerbalCash: true,
            desc: 'Mulai belum kerja (Gaji Rp 0, Koin 30%, peluang Keterima Kerja -50%). Damage Verbal 2x lipat, tapi Parry Verbal dapat uang receh! Konsekuensi Video: Jika 3 bulan berturut-turut belum dapat kerja, otomatis terkena Musibah [🗣️ Arisan Keluarga / Lebaran] (serangan verbal bertubi-tubi)!'
        },
        {
            id: 'AV_KULI',
            desil: 3,
            tier: 'LOW',
            name: 'Kuli Proyek Jawa',
            color: '#ff9f43',
            hp: 700,
            mental: 140,
            startsUnemployed: false,
            canBackToNature: true,
            salaryMult: 1.0,
            incomeMult: 1.0,
            kopiSpeedBoost: true,
            noRainSalary: true,
            gorenganDamageMult: 2.0,
            desc: 'Fisik Badak (HP 700, MH 140)! Minum Kopi Sachet memicu Caffeine Rush (Speed +30% selama 8 detik). Upah tidak cair jika tanggal 1 jatuh di Zona Banjir (Zona 1), dan Gorengan Limbah mengurangi HP 2x lipat (-30 HP)!'
        },
        {
            id: 'AV_MHS_ABADI',
            desil: 6,
            tier: 'MID',
            name: 'Mahasiswa Abadi (Sem. 14)',
            color: '#feca57',
            hp: 140,
            mental: 55,
            startsUnemployed: true,
            isMahasiswa: true,
            salaryMult: 0.0,
            incomeMult: 1.0,
            avatarSpeedMult: 1.35,
            parryMentalReward: 15,
            onlyHurtByKapanLulus: true,
            uktSemesterFee: 8000000,
            fomoDrop90: true,
            desc: 'Speed +35%, mulai belum kerja (Gaji Rp 0). Parry Verbal +15 MH. Kebal semua Verbal kecuali "Kapan lulus?" (damage 3x lipat!). Tiap 1 Jan & 1 Jul bayar UKT Rp 8 Juta, Scroll FOMO drop MH 90%. Bisa memicu Ending LPDP (TOEFL + LoA)!'
        },
        {
            id: 'AV_DAMKAR',
            desil: 6,
            tier: 'MID',
            name: 'Petugas Damkar',
            color: '#ff3f34',
            hp: 150,
            mental: 120,
            startsUnemployed: false,
            salaryMult: 1.0,
            incomeMult: 1.0,
            paydayInterval: 2,
            immuneRegularObstacles: true,
            immuneEnvHazard: true,
            cannotTakeAmplopLembur: true,
            hasDamkarRescue: true,
            desc: 'Kebal rintangan fisik & lingkungan, gaji 2 bulan sekali, tolak Amplop/Lembur. Mekanik Video: Muncul panggilan [🐍 Evakuasi Warga] di jalan (berhenti 5 detik, HP & MH terkuras -10/dtk). Jika berhasil 5x Evakuasi -> Viral [✨ "Damkar Selalu Cepat"] (Full Heal + Bonus Donasi Netizen)!'
        },
        {
            id: 'AV_POLISI',
            desil: 8,
            tier: 'HIGH',
            name: 'Aparat Kepolisian',
            color: '#1e3799',
            hp: 110,
            mental: 100,
            startsUnemployed: false,
            salaryMult: 1.0,
            incomeMult: 1.0,
            immuneChasers: true,
            confiscatePungli: true,
            noTakdir: true,
            viralCut20Pct: true,
            bansosDemotesToD1: true,
            desc: 'Kebal semua pengejaran & penjara! Tabrak Oknum Pungli menyita uang (+5x koin)! Tanpa Takdir. Kena Verbal "Viral di Medsos!" potong saldo -20%. Ambil Bansos di Desil mana pun: langsung dipecat ke Desil 1, semua kekebalan hilang, & gaji Rp 0!'
        },
        {
            id: 'AV_KETUM',
            desil: 10,
            tier: 'HIGH',
            name: 'Ketua Partai Politik',
            color: '#eb2f06',
            hp: 80,
            mental: 200,
            startsUnemployed: false,
            salaryMult: 1.0,
            incomeMult: 1.0,
            immuneChasers: true,
            immuneRegularObstacles: true,
            immuneVerbal: true,
            immuneMoneyMusibah: true,
            ignoreMacet: true,
            bansosTripleCash: true,
            bansosOttKpkLimit: 3,
            noTakdir: true,
            desc: 'Kebal rintangan fisik, verbal, pengejar, musibah uang, & macet! Bansos uang 3x lipat! Tanpa Takdir. Jika nekat ambil Bansos 3x -> OTT KPK (Rompi Oranye): 80% harta disita, anjlok ke Desil 1, kekebalan hilang, & gaji Rp 0!'
        }
    ],
    
    PLAYER: {
        START_X: 220,
        WIDTH: 50,
        NORMAL_HEIGHT: 90,
        CROUCH_HEIGHT: 45,
        JUMP_FORCE: -750,
        GRAVITY: 2000,
        MAX_JUMPS: 2,
        INVULNERABLE_TIME: 1.0,
        COLOR: '#00d2d3',
        CROUCH_COLOR: '#01a3a4',
        PARRY_DURATION: 0.25,
        PARRY_FAIL_COOLDOWN: 1.0,
        PARRY_MENTAL_REWARD: 5
    },

    CHASER: {
        START_DISTANCE: 65,
        SAFE_ESCAPE_DISTANCE: 210,
        TAX_RETREAT_SPEED: 24,
        PARKIR_RETREAT_SPEED: 8,
        PUNGLI_RETREAT_SPEED: 12,
        POLICE_RETREAT_SPEED: 10,
        HIT_PENALTY_GAIN: 55,
        PARRY_PENALTY_GAIN: 45
    },

    VERBAL_TEXTS: [
        '"Kapan lulus?"',
        '"Viral di Medsos!"',
        '"Kapan nikah?"',
        '"Gaji berapa?"',
        '"Kok belum PNS?"',
        '"Anak tetangga udah sukses!"',
        '"Masih ngontrak ya?"'
    ],

    // KALIMAT RENTETAN ARISAN KELUARGA / LEBARAN (KHUSUS PENGANGGURAN)
    ARISAN_VERBAL_TEXTS: [
        '"Kerja di mana sekarang?"',
        '"Kok di rumah terus?"',
        '"Umur segini masih minta ortu?"',
        '"Sepupumu udah beli mobil loh!"'
    ],

    MUSIBAH: {
        CHANCE_ON_SPAWN: 0.20,
        TYPES: {
            AYAH_MENINGGAL: { id: 'AYAH_MENINGGAL', icon: '🪦', label: '🪦 Ayah Meninggal',     color: '#2c2c54', once: true,  downgrade: 1, isMoneyRelated: false },
            IBU_MENINGGAL:  { id: 'IBU_MENINGGAL',  icon: '🥀', label: '🥀 Ibu Meninggal',      color: '#474787', once: true,  downgrade: 1, isMoneyRelated: false },
            SENGKETA_TANAH: { id: 'SENGKETA_TANAH', icon: '📜', label: '📜 Sengketa Tanah',     color: '#b33939', once: true,  downgrade: 1, isMoneyRelated: true  },
            ASET_DISITA:    { id: 'ASET_DISITA',    icon: '🏦', label: '🏦 Aset Disita',        color: '#cd6133', once: true,  downgrade: 1, isMoneyRelated: true  },
            PHK:            { id: 'PHK',            icon: '📦', label: '📦 Kena PHK!',          color: '#c0392b', once: false, downgrade: 1, isMoneyRelated: true  },
            JUDOL:          { id: 'JUDOL',          icon: '🎰', label: '🎰 Kecanduan Judol',    color: '#8e44ad', once: true,  downgrade: 0, isMoneyRelated: true  },
            PINJOL:         { id: 'PINJOL',         icon: '💳', label: '💳 Jeratan Pinjol',     color: '#d35400', once: false, downgrade: 0, isMoneyRelated: true  },
            KECELAKAAN:     { id: 'KECELAKAAN',     icon: '🩼', label: '🩼 Kecelakaan Parah',   color: '#c0392b', once: true,  downgrade: 2, isMoneyRelated: false },
            RUMAH_BANJIR:   { id: 'RUMAH_BANJIR',   icon: '🌊', label: '🌊 Rumah Kebanjiran',   color: '#2980b9', once: true,  downgrade: 3, isMoneyRelated: false },
            HP_RUSAK:       { id: 'HP_RUSAK',       icon: '📱', label: '📱 HP Rusak Parah',     color: '#7f8c8d', once: true,  downgrade: 0, isMoneyRelated: false },
            PANDEMI:        { id: 'PANDEMI',        icon: '😷', label: '😷 Wabah Pandemi',      color: '#27ae60', once: true,  downgrade: 3, isMoneyRelated: false },
            IPK_ANJLOK:     { id: 'IPK_ANJLOK',     icon: '📉', label: '📉 IPK Anjlok (<2.75)', color: '#e84118', once: true,  downgrade: 0, isMoneyRelated: false }
        }
    },

    POWERUPS: {
        SIZE: 42,
        SPAWN_MIN_TIME: 4.0,
        SPAWN_MAX_TIME: 7.5,
        TYPES: {
            NASI:     { id: 'NASI',     category: 'REGULAR', label: '🍱 Nasi Padang',     hp: 25,  mental: 0,   coinMult: 0,  color: '#ff6b6b', asset: 'PU_NASI',    weight: 20 },
            KOPI:     { id: 'KOPI',     category: 'REGULAR', label: '☕ Kopi Sachet',     hp: 15,  mental: 0,   coinMult: 0,  color: '#cd6133', asset: 'PU_KOPI',    weight: 22 },
            HEALING:  { id: 'HEALING',  category: 'REGULAR', label: '🏖️ Healing',         hp: 0,   mental: 20,  coinMult: 0,  color: '#48dbfb', asset: 'PU_HEALING', weight: 16 },
            CUTI:     { id: 'CUTI',     category: 'REGULAR', label: '🛌 Cuti ACC',        hp: 0,   mental: 35,  coinMult: 0,  color: '#1dd1a1', asset: 'PU_CUTI',    weight: 12 },
            BANSOS:   { id: 'BANSOS',   category: 'REGULAR', label: '📦 BANSOS!',         hp: 0,   mental: 0,   coinMult: 0,  color: '#feca57', asset: 'PU_BANSOS',  weight: 8  },
            AMPLOP:   { id: 'AMPLOP',   category: 'REGULAR', label: '✉️ Amplop Cair',     hp: 0,   mental: 0,   coinMult: 10, color: '#2ed573', asset: 'PU_BANSOS',  weight: 15 },
            LEMBUR:   { id: 'LEMBUR',   category: 'REGULAR', label: '💼 Lemburan',        hp: -15, mental: -15, coinMult: 25, color: '#ff9f43', asset: 'PU_KOPI',    weight: 13 },
            GORENGAN: { id: 'GORENGAN', category: 'REGULAR', label: '☠️ Gorengan Limbah', hp: -15, mental: 0,   coinMult: 0,  color: '#576574', asset: 'PU_NASI',    weight: 10 },
            FOMO:     { id: 'FOMO',     category: 'REGULAR', label: '📱 Scroll FOMO',     hp: 0,   mental: -20, coinMult: 0,  color: '#ee5253', asset: 'PU_HEALING', weight: 10 },
            KUOTA:    { id: 'KUOTA',    category: 'REGULAR', label: '🌐 Kuota Habis',     hp: 0,   mental: -5,  coinMult: -8, color: '#8395a7', asset: 'PU_CUTI',    weight: 10 },

            DOA_ORTU:        { id: 'DOA_ORTU',        category: 'TAKDIR', once: true,  label: '🤲 TAKDIR: Doa Orang Tua',   color: '#ffffff', asset: 'PU_TAKDIR', weight: 5 },
            ORANG_DALAM:     { id: 'ORANG_DALAM',     category: 'TAKDIR', once: true,  label: '🤝 TAKDIR: Orang Dalam',     color: '#feca57', asset: 'PU_TAKDIR', weight: 6 },
            SEDEKAH_SUBUH:   { id: 'SEDEKAH_SUBUH',   category: 'TAKDIR', once: true,  label: '✨ TAKDIR: Sedekah Subuh',   color: '#00d2d3', asset: 'PU_TAKDIR', weight: 5 },
            MENANG_LOMBA:    { id: 'MENANG_LOMBA',    category: 'TAKDIR', once: true,  label: '🏆 TAKDIR: Menang Lomba',    color: '#ff9ff3', asset: 'PU_TAKDIR', weight: 5 },
            KETERIMA_KERJA:  { id: 'KETERIMA_KERJA',  category: 'TAKDIR', once: false, label: '👔 TAKDIR: Keterima Kerja',  color: '#1dd1a1', asset: 'PU_TAKDIR', weight: 14 },
            UTANG_LUNAS:     { id: 'UTANG_LUNAS',     category: 'TAKDIR', once: false, label: '💸 TAKDIR: Utang Lunas',     color: '#2ecc71', asset: 'PU_TAKDIR', weight: 12 },
            HP_BARU:         { id: 'HP_BARU',         category: 'TAKDIR', once: false, label: '📲 TAKDIR: HP Baru!',        color: '#3498db', asset: 'PU_TAKDIR', weight: 14 },
            PANDEMI_SELESAI: { id: 'PANDEMI_SELESAI', category: 'TAKDIR', once: true,  label: '💉 TAKDIR: Pandemi Selesai', color: '#1abc9c', asset: 'PU_TAKDIR', weight: 14 },
            KIPK:            { id: 'KIPK',            category: 'TAKDIR', once: true,  label: '🎓 TAKDIR: Beasiswa KIP-K',  color: '#f1c40f', asset: 'PU_TAKDIR', weight: 12 },
            MENANG_GIVEAWAY: { id: 'MENANG_GIVEAWAY', category: 'TAKDIR', once: true,  label: '🏍️ TAKDIR: Menang Giveaway', color: '#e67e22', asset: 'PU_TAKDIR', weight: 6 },
            TAHAJUD:         { id: 'TAHAJUD',         category: 'TAKDIR', once: true,  label: '🕌 TAKDIR: Berkah Tahajud',  color: '#9b59b6', asset: 'PU_TAKDIR', weight: 4 },

            // 2 ITEM SUPER LANGKA KHUSUS ENDING 3 (LPDP BRAIN DRAIN) DI ZONA PERKANTORAN
            TOEFL_650:       { id: 'TOEFL_650',       category: 'LPDP',   once: true,  label: '📄 Sertifikat TOEFL 650',    color: '#00d2d3', asset: 'PU_TAKDIR', weight: 2.5 },
            LOA_IVY:         { id: 'LOA_IVY',         category: 'LPDP',   once: true,  label: '✉️ LoA Kampus Ivy League',   color: '#feca57', asset: 'PU_TAKDIR', weight: 2.5 }
        }
    },

    STATUS: {
        MAX_HP: 100,
        MAX_MENTAL: 100,
        START_RUPIAH: 0
    },

    DESIL_TABLE: [
        null,
        { desil: 1,  minRupiah: 0,         coinValue: 1000,    monthlySalary: 300000,    taxBase: 100000,   hpDamage: 10, mentalDamage: 10, obsSpeed: 260, spawnMin: 1.6,  spawnMax: 2.8 },
        { desil: 2,  minRupiah: 2000000,   coinValue: 5000,    monthlySalary: 600000,    taxBase: 250000,   hpDamage: 13, mentalDamage: 12, obsSpeed: 280, spawnMin: 1.5,  spawnMax: 2.6 },
        { desil: 3,  minRupiah: 4000000,   coinValue: 10000,   monthlySalary: 1200000,   taxBase: 500000,   hpDamage: 16, mentalDamage: 15, obsSpeed: 305, spawnMin: 1.4,  spawnMax: 2.5 },
        { desil: 4,  minRupiah: 8000000,   coinValue: 20000,   monthlySalary: 2400000,   taxBase: 1000000,  hpDamage: 20, mentalDamage: 18, obsSpeed: 330, spawnMin: 1.3,  spawnMax: 2.3 },
        { desil: 5,  minRupiah: 16000000,  coinValue: 40000,   monthlySalary: 4500000,   taxBase: 2000000,  hpDamage: 24, mentalDamage: 22, obsSpeed: 400, spawnMin: 1.15, spawnMax: 2.0 },
        { desil: 6,  minRupiah: 32000000,  coinValue: 80000,   monthlySalary: 9000000,   taxBase: 4000000,  hpDamage: 28, mentalDamage: 26, obsSpeed: 460, spawnMin: 1.05, spawnMax: 1.85 },
        { desil: 7,  minRupiah: 64000000,  coinValue: 160000,  monthlySalary: 18000000,  taxBase: 8000000,  hpDamage: 32, mentalDamage: 30, obsSpeed: 520, spawnMin: 0.95, spawnMax: 1.7 },
        { desil: 8,  minRupiah: 128000000, coinValue: 320000,  monthlySalary: 35000000,  taxBase: 16000000, hpDamage: 36, mentalDamage: 35, obsSpeed: 640, spawnMin: 0.85, spawnMax: 1.5 },
        { desil: 9,  minRupiah: 256000000, coinValue: 640000,  monthlySalary: 70000000,  taxBase: 32000000, hpDamage: 40, mentalDamage: 40, obsSpeed: 730, spawnMin: 0.75, spawnMax: 1.35 },
        { desil: 10, minRupiah: 512000000, coinValue: 1280000, monthlySalary: 140000000, taxBase: 64000000, hpDamage: 45, mentalDamage: 45, obsSpeed: 820, spawnMin: 0.65, spawnMax: 1.2 }
    ],

    COIN: {
        SIZE: 32,
        SPAWN_MIN_TIME: 0.8,
        SPAWN_MAX_TIME: 1.8
    },

    DATE: {
        START_YEAR: 2024,
        START_MONTH: 9,
        START_DAY: 20
    }
};