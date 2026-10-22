import { Obstacle } from './Obstacle.js';

export class ObstacleSpawner {
    constructor() {
        this.obstacles = [];
        this.spawnTimer = 1.5;
    }

    update(dt, desilConfig, isTaxChaserActive = false) {
        this.spawnTimer -= dt;

        if (this.spawnTimer <= 0) {
            this.spawnObstacle(desilConfig.obsSpeed, isTaxChaserActive);
            this.spawnTimer = this.getRandomSpawnInterval(desilConfig.spawnMin, desilConfig.spawnMax);
        }

        for (let i = this.obstacles.length - 1; i >= 0; i--) {
            const obs = this.obstacles[i];
            if (!obs.isParried) {
                obs.speed = desilConfig.obsSpeed;
            }
            obs.update(dt);
            obs.update(dt);

            // Jika Truk Water Cannon masuk layar, tembakkan Semprotan Air (WATER_JET)!
            if (obs.type === 'WATER_TRUCK' && !obs.hasFiredWater && obs.x < 1150) {
                obs.hasFiredWater = true;
                const waterJet = new Obstacle('WATER_JET', desilConfig.obsSpeed);
                waterJet.x = obs.x - waterJet.width;
                this.obstacles.push(waterJet);
            }

            if (obs.markedForDeletion) {
                this.obstacles.splice(i, 1);
            }
        }
    }

    spawnObstacle(speed, isTaxChaserActive) {
        const rand = Math.random();
        let type = 'GROUND';

        if (!isTaxChaserActive && rand > 0.84) {
            type = 'TAX_OFFICER';   // 16% Dirjen Pajak
        } else if (rand > 0.66) {
            type = 'WATER_TRUCK';   // 18% Truk Water Cannon (+ Semprotan Air)
        } else if (rand > 0.48) {
            type = 'TEAR_GAS';      // 18% Gas Air Mata
        } else if (rand > 0.24) {
            type = 'VERBAL';        // 24% Serangan Verbal
        } else {
            type = 'GROUND';        // 24% Lubang/Banjir
        }

        this.obstacles.push(new Obstacle(type, speed));
    }

    getRandomSpawnInterval(min, max) {
        return Math.random() * (max - min) + min;
    }

    draw(ctx) {
        for (const obs of this.obstacles) {
            obs.draw(ctx);
        }
    }

    reset() {
        this.obstacles = [];
        this.spawnTimer = 1.5;
    }
}