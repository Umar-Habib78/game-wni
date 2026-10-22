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

            if (obs.markedForDeletion) {
                this.obstacles.splice(i, 1);
            }
        }
    }

    spawnObstacle(speed, isTaxChaserActive) {
        const rand = Math.random();
        let type = 'GROUND';

        // Jika Dirjen Pajak belum mengejar: 45% Ground, 35% Verbal, 20% Dirjen Pajak
        if (!isTaxChaserActive && rand > 0.80) {
            type = 'TAX_OFFICER';
        } else if (rand > 0.45) {
            type = 'VERBAL';
        } else {
            type = 'GROUND';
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