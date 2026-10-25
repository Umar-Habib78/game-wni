import { CONFIG } from '../Config.js';
import { Obstacle } from './Obstacle.js';

export class ObstacleSpawner {
    constructor() {
        this.obstacles = [];
        this.spawnTimer = 1.5;
    }

    update(dt, desilConfig, isChaserActive = false, status = null) {
        // Jika efek Sedekah Subuh (30 detik bebas obstacle) sedang aktif, kosongkan rintangan!
        if (status && status.noObstacleTimer > 0) {
            this.obstacles = [];
            return;
        }

        this.spawnTimer -= dt;

        if (this.spawnTimer <= 0) {
            this.spawnObstacle(desilConfig.obsSpeed, isChaserActive, status);
            this.spawnTimer = this.getRandomSpawnInterval(desilConfig.spawnMin, desilConfig.spawnMax);
        }

        for (let i = this.obstacles.length - 1; i >= 0; i--) {
            const obs = this.obstacles[i];
            if (!obs.isParried) {
                obs.speed = desilConfig.obsSpeed;
            }
            obs.update(dt);

            if (obs.type === 'WATER_TRUCK' && obs.x < 1080 && obs.shotsFired < 3) {
                obs.shotCooldown -= dt;
                if (obs.shotCooldown <= 0) {
                    obs.shotsFired++;
                    obs.shotCooldown = 0.42;
                    const waterJet = new Obstacle('WATER_JET', desilConfig.obsSpeed);
                    waterJet.x = obs.x - waterJet.width;
                    this.obstacles.push(waterJet);
                }
            }

            if (obs.markedForDeletion) {
                this.obstacles.splice(i, 1);
            }
        }
    }

    // Mengambil daftar Musibah yang masih valid (belum pernah kena & sesuai status PHK)
    getAvailableMusibah(status) {
        if (!status) return [];
        const allMusibah = Object.values(CONFIG.MUSIBAH.TYPES);

        // Jangan duplikasi Musibah yang sedang melayang di layar
        const activeMusibahIds = new Set(
            this.obstacles.filter(o => o.type === 'MUSIBAH' && o.musibahConfig).map(o => o.musibahConfig.id)
        );

        return allMusibah.filter(m => {
            if (activeMusibahIds.has(m.id)) return false;
            if (m.once && status.triggeredMusibah.has(m.id)) return false;
            if (m.id === 'PHK' && status.isPHK) return false; // Kalau sudah PHK, jangan di-PHK lagi
            return true;
        });
    }

    spawnObstacle(speed, isChaserActive, status) {
        // Cek peluang munculnya Musibah
        const availableMusibah = this.getAvailableMusibah(status);
        if (availableMusibah.length > 0 && Math.random() < CONFIG.MUSIBAH.CHANCE_ON_SPAWN) {
            const chosenMusibah = availableMusibah[Math.floor(Math.random() * availableMusibah.length)];
            this.obstacles.push(new Obstacle('MUSIBAH', speed, chosenMusibah));
            return;
        }

        const rand = Math.random();
        let type = 'GROUND';

        if (!isChaserActive && rand > 0.88) {
            type = 'TAX_OFFICER';
        } else if (!isChaserActive && rand > 0.78) {
            type = 'PARKIR';
        } else if (!isChaserActive && rand > 0.70) {
            type = 'PUNGLI';
        } else if (rand > 0.55) {
            type = 'WATER_TRUCK';
        } else if (rand > 0.40) {
            type = 'LOW_PORTAL';
        } else if (rand > 0.26) {
            type = 'TEAR_GAS';
        } else if (rand > 0.13) {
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