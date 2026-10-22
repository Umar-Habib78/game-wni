import { CONFIG } from '../Config.js';
import { PowerUp } from './PowerUp.js';

export class PowerUpSpawner {
    constructor() {
        this.powerUps = [];
        this.spawnTimer = 4.0;
    }

    update(dt, currentSpeed) {
        this.spawnTimer -= dt;

        if (this.spawnTimer <= 0) {
            this.spawnPowerUp(currentSpeed);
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

    pickWeightedType() {
        const types = Object.values(CONFIG.POWERUPS.TYPES);
        const totalWeight = types.reduce((sum, t) => sum + t.weight, 0);
        let rand = Math.random() * totalWeight;

        for (const t of types) {
            if (rand < t.weight) return t;
            rand -= t.weight;
        }
        return types[0];
    }

    spawnPowerUp(speed) {
        const chosenType = this.pickWeightedType();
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