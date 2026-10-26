import { CONFIG } from '../Config.js';
import { Obstacle } from './Obstacle.js';

export class ObstacleSpawner {
    constructor() {
        this.obstacles = [];
        this.spawnTimer = 1.5;
    }

    // Rentetan serangan verbal bertubi-tubi saat Pengangguran kena Arisan Keluarga / Lebaran!
    triggerArisanBarrage(baseSpeed) {
        const texts = CONFIG.ARISAN_VERBAL_TEXTS;
        texts.forEach((txt, idx) => {
            const vObs = new Obstacle('VERBAL', baseSpeed, null, txt);
            vObs.x = CONFIG.CANVAS_WIDTH + 60 + idx * 240; // Berbaris rapi untuk di-Parry beruntun!
            this.obstacles.push(vObs);
        });
    }

    update(dt, desilConfig, isChaserActive = false, status = null, zoneConfig = CONFIG.ZONES.ZONA_1) {
        if (status && status.noObstacleTimer > 0) {
            this.obstacles = [];
            return;
        }

        const speedMod = status ? status.getPlayerSpeedMultiplier() : 1.0;
        const zoneSpeedMult = (zoneConfig.id === 'ZONA_2' && status && status.avatar.ignoreMacet) ? 1.0 : zoneConfig.speedMult;
        const effectiveSpeed = desilConfig.obsSpeed * zoneSpeedMult * speedMod;
        this.spawnTimer -= dt;

        if (this.spawnTimer <= 0) {
            this.spawnObstacle(effectiveSpeed, isChaserActive, status, zoneConfig);
            const tahajudMult = (status && status.tahajudTimer > 0) ? 2.0 : 1.0;
            const zoneSpawnMult = (zoneConfig.id === 'ZONA_2' && status && status.avatar.ignoreMacet) ? 1.0 : zoneConfig.spawnRateMult;
            const min = desilConfig.spawnMin * zoneSpawnMult * tahajudMult;
            const max = desilConfig.spawnMax * zoneSpawnMult * tahajudMult;
            this.spawnTimer = this.getRandomSpawnInterval(min, max);
        }

        for (let i = this.obstacles.length - 1; i >= 0; i--) {
            const obs = this.obstacles[i];
            if (!obs.isParried) {
                obs.speed = effectiveSpeed;
            }
            obs.update(dt);

            if (obs.type === 'WATER_TRUCK' && obs.x < 1080 && obs.shotsFired < 3) {
                obs.shotCooldown -= dt;
                if (obs.shotCooldown <= 0) {
                    obs.shotsFired++;
                    obs.shotCooldown = 0.42;
                    const waterJet = new Obstacle('WATER_JET', effectiveSpeed);
                    waterJet.x = obs.x - waterJet.width;
                    this.obstacles.push(waterJet);
                }
            }

            if (obs.markedForDeletion) {
                this.obstacles.splice(i, 1);
            }
        }
    }

    getAvailableMusibah(status) {
        if (!status) return [];
        const allMusibah = Object.values(CONFIG.MUSIBAH.TYPES);

        const activeMusibahIds = new Set(
            this.obstacles.filter(o => o.type === 'MUSIBAH' && o.musibahConfig).map(o => o.musibahConfig.id)
        );

        return allMusibah.filter(m => {
            if (activeMusibahIds.has(m.id)) return false;
            if (m.once && status.triggeredMusibah.has(m.id)) return false;
            if (m.id === 'PHK' && status.isUnemployed) return false;
            if (m.id === 'IPK_ANJLOK' && !status.kipkActive) return false;
            if (status.avatar.immuneMoneyMusibah && m.isMoneyRelated) return false;
            return true;
        });
    }

    spawnObstacle(speed, isChaserActive, status, zoneConfig) {
        // Peluang khusus muncul panggilan Evakuasi Warga untuk Petugas Damkar
        if (status && status.avatar.hasDamkarRescue && Math.random() < 0.22) {
            this.obstacles.push(new Obstacle('DAMKAR_EVAC', speed));
            return;
        }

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
        } else if (!isChaserActive && !zoneConfig.noParkir && rand > 0.78) {
            type = 'PARKIR';
        } else if (!isChaserActive && rand > 0.70) {
            type = 'PUNGLI';
        } else if (rand > 0.55) {
            type = 'WATER_TRUCK';
        } else if (!zoneConfig.noLowPortal && rand > 0.40) {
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