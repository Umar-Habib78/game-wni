import { CONFIG } from '../Config.js';
import { PowerUp } from './PowerUp.js';

export class PowerUpSpawner {
    constructor() {
        this.powerUps = [];
        this.spawnTimer = 4.0;
    }

    update(dt, currentSpeed, currentDesil = 1) {
        this.spawnTimer -= dt;

        if (this.spawnTimer <= 0) {
            this.spawnPowerUp(currentSpeed, currentDesil);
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

    pickWeightedType(currentDesil = 1) {
        const types = Object.values(CONFIG.POWERUPS.TYPES).map(t => {
            if (t.id === 'BANSOS') {
                // Desil 1 = bobot 12, makin tinggi desil makin tipis, Desil 8-10 = 0 (Mustahil dapat Bansos)
                const dynamicWeight = currentDesil >= 8 ? 0 : Math.max(0.5, 14 - currentDesil * 1.8);
                return { ...t, weight: dynamicWeight };
            }
            return t;
        });

        const totalWeight = types.reduce((sum, t) => sum + t.weight, 0);
        let rand = Math.random() * totalWeight;

        for (const t of types) {
            if (rand < t.weight) return t;
            rand -= t.weight;
        }
        return types[0];
    }

    spawnPowerUp(speed, currentDesil = 1) {
        const chosenType = this.pickWeightedType(currentDesil);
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