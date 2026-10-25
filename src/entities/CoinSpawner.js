import { CONFIG } from '../Config.js';
import { Coin } from './Coin.js';

export class CoinSpawner {
    constructor() {
        this.coins = [];
        this.spawnTimer = 1.0;
    }

    update(dt, currentSpeed, coinRateMult = 1.0) {
        this.spawnTimer -= dt;

        if (this.spawnTimer <= 0) {
            this.spawnCoinGroup(currentSpeed);
            const min = CONFIG.COIN.SPAWN_MIN_TIME * coinRateMult;
            const max = CONFIG.COIN.SPAWN_MAX_TIME * coinRateMult;
            this.spawnTimer = Math.random() * (max - min) + min;
        }

        for (let i = this.coins.length - 1; i >= 0; i--) {
            this.coins[i].update(dt, currentSpeed);
            if (this.coins[i].markedForDeletion) {
                this.coins.splice(i, 1);
            }
        }
    }

    spawnCoinGroup(speed) {
        const heights = [CONFIG.GROUND_Y - 55, CONFIG.GROUND_Y - 160, CONFIG.GROUND_Y - 260];
        const chosenY = heights[Math.floor(Math.random() * heights.length)];
        
        const count = Math.random() < 0.5 ? 1 : 3;
        for (let i = 0; i < count; i++) {
            const coin = new Coin(chosenY, speed);
            coin.x += i * 48;
            this.coins.push(coin);
        }
    }

    draw(ctx) {
        for (const coin of this.coins) {
            coin.draw(ctx);
        }
    }

    reset() {
        this.coins = [];
        this.spawnTimer = 1.0;
    }
}