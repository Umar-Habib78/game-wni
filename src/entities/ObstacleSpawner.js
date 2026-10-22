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
            // Truk Water Cannon menembakkan 3x semprotan air beruntun sebelum maju!
          if (obs.type === 'WATER_TRUCK' && obs.x < 1080 && obs.shotsFired < 3) {
              obs.shotCooldown -= dt;
              if (obs.shotCooldown <= 0) {
                  obs.shotsFired++;
                  obs.shotCooldown = 0.42; // Jeda 0.42 detik antar Parry (Parry -> Parry -> Parry!)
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

    spawnObstacle(speed, isTaxChaserActive) {
      const rand = Math.random();
      let type = 'GROUND';

      if (!isTaxChaserActive && rand > 0.86) {
          type = 'TAX_OFFICER';   // 14% Dirjen Pajak
      } else if (rand > 0.70) {
          type = 'WATER_TRUCK';   // 16% Truk Water Cannon (Nembak 3x Air + Lompat)
      } else if (rand > 0.52) {
          type = 'LOW_PORTAL';    // 18% Kabel Semrawut (WAJIB NUNDUK!)
      } else if (rand > 0.36) {
          type = 'TEAR_GAS';      // 16% Gas Air Mata
      } else if (rand > 0.18) {
          type = 'VERBAL';        // 18% Serangan Verbal
      } else {
          type = 'GROUND';        // 18% Lubang/Banjir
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