import { CONFIG } from '../Config.js';

export class ScoreManager {
    constructor() {
        this.currentDate = new Date(
            CONFIG.DATE.START_YEAR,
            CONFIG.DATE.START_MONTH,
            CONFIG.DATE.START_DAY
        );
        this.timeAccumulator = 0;
        this.daysPassed = 0;
    }

    getSecondsPerDay(desil = 1) {
        let seconds = 1 / 3; // Desil 1: 1 detik = 3 hari (0.333 detik per 1 hari)
        for (let d = 2; d <= desil; d++) {
            if (d <= 7) {
                seconds *= 3;  // Desil 2-7 melambat 3x lipat tiap naik desil
            } else {
                seconds *= 10; // Desil 8-10 melambat 10x lipat tiap naik desil
            }
        }
        return seconds;
    }

    update(dt, currentDesil = 1, onNewMonthCallback = null) {
        const secondsPerDay = this.getSecondsPerDay(currentDesil);
        this.timeAccumulator += dt;

        while (this.timeAccumulator >= secondsPerDay) {
            this.timeAccumulator -= secondsPerDay;
            this.addOneDay(onNewMonthCallback);
        }
    }

    addOneDay(onNewMonthCallback) {
        const prevMonth = this.currentDate.getMonth();
        this.currentDate.setDate(this.currentDate.getDate() + 1);
        this.daysPassed++;

        if (this.currentDate.getMonth() !== prevMonth && onNewMonthCallback) {
            onNewMonthCallback();
        }
    }

    getFormattedDate() {
        return this.currentDate.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    }
}