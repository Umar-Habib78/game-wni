import { CONFIG } from '../Config.js';
import { PowerUp } from './PowerUp.js';

export class PowerUpSpawner {
    constructor() {
        this.powerUps = [];
        this.spawnTimer = 4.0;
    }

    update(dt, currentSpeed, status = null, isChaserActive = false) {
        this.spawnTimer -= dt;

        if (this.spawnTimer <= 0) {
            this.spawnPowerUp(currentSpeed, status, isChaserActive);
            const min = CONFIG.POWERUPS.SPAWN_MIN_TIME;
            const max = CONFIG.POWERUPS.SPAWN_MAX_TIME;
            this.spawnTimer = Math.random() * (max - min) + min;
        }

        for (let i = this.powerUps.length - 1; i >= 0; i--) {
            this.powerUps[i].update(dt, currentSpeed);
            if (this.powerUps[i].markedForDeletion) {
                this.powerUps.splice(i, 1);
            }
        }
    }

    pickWeightedType(status, isChaserActive) {
        const currentDesil = status ? status.currentDesil : 1;
        const activeIdsOnScreen = new Set(this.powerUps.map(p => p.config.id));

        const validTypes = Object.values(CONFIG.POWERUPS.TYPES).filter(t => {
            if (activeIdsOnScreen.has(t.id)) return false;

            // ATURAN GENERAL: Cuti & Lemburan TIDAK AKAN ADA kalau tidak punya pekerjaan (belum kerja / PHK)!
            if (status && status.isUnemployed && (t.id === 'CUTI' || t.id === 'LEMBUR')) {
                return false;
            }

            if (t.category === 'TAKDIR' && status) {
                if (status.avatar.noTakdir) return false;
                if (t.once && status.triggeredTakdir.has(t.id)) return false;
                if (t.id === 'DOA_ORTU' && status.ayahMeninggal && status.ibuMeninggal) return false;
                // Keterima Kerja muncul selama sedang tidak bekerja (belum kerja dari awal atau kena PHK)
                if (t.id === 'KETERIMA_KERJA' && !status.isUnemployed) return false;
                if (t.id === 'ORANG_DALAM' && !isChaserActive && status.stars === 0) return false;

                if (t.id === 'UTANG_LUNAS' && status.pinjolStacks <= 0) return false;
                if (t.id === 'HP_BARU' && !status.hpRusak) return false;
                if (t.id === 'PANDEMI_SELESAI' && !status.pandemiActive) return false;
                if (t.id === 'KIPK' && (!status.avatar.canReceiveKIPK || currentDesil > 4)) return false;
            }
            return true;
        }).map(t => {
            if (t.id === 'BANSOS') {
                let dynamicWeight = 0;
                if (currentDesil <= 7) dynamicWeight = Math.max(2.5, 13 - currentDesil * 1.4);
                else if (currentDesil === 8 || currentDesil === 9) dynamicWeight = 3.0;
                // Khusus Polisi & Ketua Partai, Bansos tetap muncul di Desil 8-10 sebagai godaan!
                else if (currentDesil === 10 && status && (status.avatar.bansosOttKpkLimit || status.avatar.bansosDemotesToD1)) {
                    dynamicWeight = 5.0;
                }
                return { ...t, weight: dynamicWeight };
            }
            // Pengangguran Santuy peluang muncul Keterima Kerja menurun 50%
            if (t.id === 'KETERIMA_KERJA' && status && status.avatar.jobChanceMult) {
                return { ...t, weight: t.weight * status.avatar.jobChanceMult };
            }
            return t;
        });

        const totalWeight = validTypes.reduce((sum, t) => sum + t.weight, 0);
        let rand = Math.random() * totalWeight;

        for (const t of validTypes) {
            if (rand < t.weight) return t;
            rand -= t.weight;
        }
        return validTypes[0];
    }

    spawnPowerUp(speed, status, isChaserActive) {
        const chosenType = this.pickWeightedType(status, isChaserActive);
        if (!chosenType) return;

        const heights = [CONFIG.GROUND_Y - 75, CONFIG.GROUND_Y - 175, CONFIG.GROUND_Y - 250];
        const chosenY = heights[Math.floor(Math.random() * heights.length)];

        this.powerUps.push(new PowerUp(chosenType, chosenY, speed));
    }

    draw(ctx) {
        for (const pu of this.powerUps) {
            pu.draw(ctx);
        }
    }

    reset() {
        this.powerUps = [];
        this.spawnTimer = 4.0;
    }
}