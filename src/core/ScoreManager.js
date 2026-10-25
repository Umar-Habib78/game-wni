import { CONFIG } from '../Config.js';

export class ScoreManager {
    constructor() {
        this.currentDate = new Date(
            CONFIG.DATE.START_YEAR,
            CONFIG.DATE.START_MONTH,
            CONFIG.DATE.START_DAY
        );
        this.slowdownThresholdDate = new Date(2026, 9, 20); // 20 Oktober 2026
        this.timeAccumulator = 0;
        this.daysPassed = 0;
    }

    getSecondsPerDay(desil = 1) {
        let seconds = 0.1; // POIN 1: Desil 1 = 1 detik 10 hari (0.1 detik per hari)
        for (let d = 2; d <= desil; d++) {
            if (d <= 7) {
                seconds *= 2.2; // Melambat setiap naik Desil
            } else {
                seconds *= 6.0; // Desil 8-10 melambat tajam
            }
        }

        // Jika sudah mencapai atau melewati 20 Oktober 2026, kecepatan hari turun drastis!
        if (this.currentDate >= this.slowdownThresholdDate) {
            seconds *= 8.0;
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