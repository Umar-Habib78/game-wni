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

            if (t.category === 'TAKDIR' && status) {
                // 1. Jika once: true dan sudah pernah diambil, kunci selamanya
                if (t.once && status.triggeredTakdir.has(t.id)) return false;

                // 2. Doa Orang Tua TIDAK BISA MUNCUL jika kedua orang tua sudah meninggal!
                if (t.id === 'DOA_ORTU' && status.ayahMeninggal && status.ibuMeninggal) return false;

                // 3. Keterima Kerja HANYA MUNCUL kalau sedang kena PHK!
                if (t.id === 'KETERIMA_KERJA' && !status.isPHK) return false;

                // 4. Orang Dalam hanya muncul jika sedang dikejar Pajak/Parkir/Pungli
                if (t.id === 'ORANG_DALAM' && !isChaserActive) return false;
            }
            return true;
        }).map(t => {
            if (t.id === 'BANSOS') {
                const dynamicWeight = currentDesil >= 8 ? 0 : Math.max(0.5, 14 - currentDesil * 1.8);
                return { ...t, weight: dynamicWeight };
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