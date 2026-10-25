import { CONFIG } from '../Config.js';

export class MenuManager {
    constructor(game) {
        this.game = game;
        this.overlay = document.getElementById('ui-overlay');
        this.mainMenu = document.getElementById('main-menu');
        this.avatarGrid = document.getElementById('avatar-grid');
        this.avatarBanner = document.getElementById('current-avatar-info');
        this.encyclopediaAvatarList = document.getElementById('encyclopedia-avatar-list');

        this.selectedAvatar = CONFIG.AVATARS[0];
        this.currentFilter = 'ALL';

        this.initEvents();
        this.renderAvatars();
        this.renderEncyclopediaAvatars();
    }

    initEvents() {
        document.getElementById('btn-start')?.addEventListener('click', () => {
            this.hideMenu();
            this.game.startNewRun(this.selectedAvatar);
        });

        document.getElementById('btn-avatar')?.addEventListener('click', () => this.openModal('modal-avatar'));
        document.getElementById('btn-tutorial')?.addEventListener('click', () => this.openModal('modal-tutorial'));
        document.getElementById('btn-setting')?.addEventListener('click', () => this.openModal('modal-setting'));

        document.querySelectorAll('[data-close]').forEach(btn => {
            btn.addEventListener('click', () => {
                const targetId = btn.getAttribute('data-close');
                document.getElementById(targetId)?.classList.remove('active');
                this.mainMenu.classList.add('active');
            });
        });

        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentFilter = btn.getAttribute('data-filter');
                this.renderAvatars();
            });
        });

        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
                btn.classList.add('active');
                const tabId = btn.getAttribute('data-tab');
                document.getElementById(tabId)?.classList.add('active');
            });
        });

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

    // Kartu Pilih Avatar: HANYA TAMPIL STATUS ANGKA RINGKAS
    renderAvatars() {
        if (!this.avatarGrid) return;
        this.avatarGrid.innerHTML = '';

        const filtered = CONFIG.AVATARS.filter(av => {
            if (this.currentFilter === 'ALL') return true;
            return av.tier === this.currentFilter;
        });

        filtered.forEach(av => {
            const speedPct = Math.round((av.avatarSpeedMult || 1.0) * 100);
            const card = document.createElement('div');
            card.className = `avatar-card ${this.selectedAvatar.id === av.id ? 'selected' : ''}`;
            card.innerHTML = `
                <span class="desil-badge">DESIL ${av.desil}</span>
                <h4 style="color: ${av.color}">■ ${av.name}</h4>
                <p>❤️ HP: <strong>${av.hp}</strong> | 🧠 MH: <strong>${av.mental}</strong></p>
                <p>💰 Gaji: <strong>${Math.round(av.salaryMult * 100)}%</strong> | 🪙 Koin: <strong>${Math.round(av.incomeMult * 100)}%</strong></p>
                <p>👟 Speed: <strong>${speedPct}%</strong> | ✨ Takdir: <strong>${av.noTakdir ? 'OFF' : 'ON'}</strong></p>
            `;
            card.addEventListener('click', () => {
                this.selectedAvatar = av;
                this.avatarBanner.innerHTML = `Avatar Aktif: <strong style="color:${av.color}">${av.name} (Mulai di Desil ${av.desil})</strong>`;
                this.renderAvatars();
            });
            this.avatarGrid.appendChild(card);
        });
    }

    // Mengisi Tab 5 Ensiklopedia dengan penjelasan detail 18 Avatar secara otomatis dari Config.js
    renderEncyclopediaAvatars() {
        if (!this.encyclopediaAvatarList) return;
        this.encyclopediaAvatarList.innerHTML = '';

        CONFIG.AVATARS.forEach(av => {
            const li = document.createElement('li');
            li.innerHTML = `<strong style="color:${av.color}">[Desil ${av.desil}] ${av.name}</strong> (❤️${av.hp} | 🧠${av.mental}): ${av.desc}`;
            this.encyclopediaAvatarList.appendChild(li);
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