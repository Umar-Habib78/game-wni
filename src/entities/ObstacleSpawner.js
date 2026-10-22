import { CONFIG } from '../Config.js';
import { Obstacle } from './Obstacle.js';

export class ObstacleSpawner {
    constructor() {
        this.obstacles = [];
        this.spawnTimer = 1.5; // Spawn pertama setelah 1.5 detik
        this.currentSpeed = CONFIG.OBSTACLE.BASE_SPEED;
    }

    update(dt) {
        this.spawnTimer -= dt;

        if (this.spawnTimer <= 0) {
            this.spawnObstacle();
            this.spawnTimer = this.getRandomSpawnInterval();
        }

        for (let i = this.obstacles.length - 1; i >= 0; i--) {
            const obs = this.obstacles[i];
            obs.update(dt);

            // Hapus dari array jika sudah keluar layar kiri (anti memory-leak / frame drop)
            if (obs.markedForDeletion) {
                this.obstacles.splice(i, 1);
            }
        }
    }

    spawnObstacle() {
        const type = Math.random() < 0.7 ? 'GROUND' : 'HIGH_CROUCH';
        this.obstacles.push(new Obstacle(type, this.currentSpeed));
    }

    getRandomSpawnInterval() {
        const min = CONFIG.OBSTACLE.SPAWN_MIN_TIME;
        const max = CONFIG.OBSTACLE.SPAWN_MAX_TIME;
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