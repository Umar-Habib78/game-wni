import { CONFIG } from '../Config.js';

export class MenuManager {
    constructor(game) {
        this.game = game;
        this.overlay = document.getElementById('ui-overlay');
        this.mainMenu = document.getElementById('main-menu');
        this.avatarGrid = document.getElementById('avatar-grid');
        this.avatarBanner = document.getElementById('current-avatar-info');

        this.selectedAvatar = CONFIG.AVATARS[0];
        this.currentFilter = 'ALL';

        this.initEvents();
        this.renderAvatars();
    }

    initEvents() {
        // Tombol Mulai Game
        document.getElementById('btn-start')?.addEventListener('click', () => {
            this.hideMenu();
            this.game.startNewRun(this.selectedAvatar);
        });

        // Buka Modal
        document.getElementById('btn-avatar')?.addEventListener('click', () => this.openModal('modal-avatar'));
        document.getElementById('btn-tutorial')?.addEventListener('click', () => this.openModal('modal-tutorial'));
        document.getElementById('btn-setting')?.addEventListener('click', () => this.openModal('modal-setting'));

        // Tutup Modal & Kembali ke Main Menu
        document.querySelectorAll('[data-close]').forEach(btn => {
            btn.addEventListener('click', () => {
                const targetId = btn.getAttribute('data-close');
                document.getElementById(targetId)?.classList.remove('active');
                this.mainMenu.classList.add('active');
            });
        });

        // Filter Avatar Berdasarkan Kasta Desil
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentFilter = btn.getAttribute('data-filter');
                this.renderAvatars();
            });
        });

        // Navigasi 4 Tab Ensiklopedia
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
                btn.classList.add('active');
                const tabId = btn.getAttribute('data-tab');
                document.getElementById(tabId)?.classList.add('active');
            });
        });

        // Checkbox Pengaturan (Setting)
        document.getElementById('toggle-audio')?.addEventListener('change', (e) => {
            CONFIG.SETTINGS.audioEnabled = e.target.checked;
        });
        document.getElementById('toggle-floating-text')?.addEventListener('change', (e) => {
            CONFIG.SETTINGS.showFloatingText = e.target.checked;
        });
        document.getElementById('toggle-hitbox')?.addEventListener('change', (e) => {
            CONFIG.SETTINGS.showHitbox = e.target.checked;
        });
    }

    openModal(modalId) {
        this.mainMenu.classList.remove('active');
        document.getElementById(modalId)?.classList.add('active');
    }

    renderAvatars() {
        if (!this.avatarGrid) return;
        this.avatarGrid.innerHTML = '';

        const filtered = CONFIG.AVATARS.filter(av => {
            if (this.currentFilter === 'ALL') return true;
            return av.tier === this.currentFilter;
        });

        filtered.forEach(av => {
            const card = document.createElement('div');
            card.className = `avatar-card ${this.selectedAvatar.id === av.id ? 'selected' : ''}`;
            card.innerHTML = `
                <span class="desil-badge">Mulai: DESIL ${av.desil}</span>
                <h4 style="color: ${av.color}">■ ${av.name}</h4>
                <p>❤️ HP: ${av.hp} | 🧠 MH: ${av.mental}</p>
                <p>💰 Gaji: ${av.salaryMult}x | Cuan: ${av.incomeMult}x</p>
                <p style="margin-top:6px; color:#a4b0be;">${av.desc}</p>
            `;
            card.addEventListener('click', () => {
                this.selectedAvatar = av;
                this.avatarBanner.innerHTML = `Avatar Aktif: <strong style="color:${av.color}">${av.name} (Mulai di Desil ${av.desil})</strong>`;
                this.renderAvatars();
            });
            this.avatarGrid.appendChild(card);
        });
    }

    showMenu() {
        this.overlay?.classList.remove('hidden');
        document.querySelectorAll('.menu-panel').forEach(p => p.classList.remove('active'));
        this.mainMenu?.classList.add('active');
        this.game.isPausedInMenu = true;
    }

    hideMenu() {
        this.overlay?.classList.add('hidden');
        this.game.isPausedInMenu = false;
    }
}