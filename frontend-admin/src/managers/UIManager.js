export class UIManager {
    constructor() {
        this.livesContainer = document.getElementById('hud-lives');
        this.scoreEl = document.getElementById('score-display');
        this.levelEl = document.getElementById('level-display');
        this.msgArea = document.getElementById('message-area');
        this.bossHud = document.getElementById('boss-hud');
        this.bossHpBar = document.getElementById('boss-hp-bar');
        this.bossName = document.getElementById('boss-name');

        // Modals
        this.modalStart = document.getElementById('modal-start');
        this.modalPause = document.getElementById('modal-pause');
        this.modalGameOver = document.getElementById('modal-gameover');

        // Game Over elements
        this.highScoreEl = document.getElementById('high-score');
        this.finalScoreEl = document.getElementById('final-score');
        this.finalLevelEl = document.getElementById('final-level');
        this.finalKillsEl = document.getElementById('final-kills');
        this.nameInputContainer = document.getElementById('name-input-container');
        this.playerNameInput = document.getElementById('player-name-input');
        this.saveRecordBtn = document.getElementById('btn-save-record');
        this.leaderboardList = document.getElementById('leaderboard-list');

        // Loading
        this.loader = document.getElementById('loader');
        this.progressBar = document.getElementById('progress-bar');

        // 游戏引用
        this.game = null;
        this.recordSaved = false; // 是否已保存记录

        // 检测设备类型并更新控制提示
        this.updateControlsHint();
    }

    updateControlsHint() {
        const hint = document.getElementById('controls-hint');
        const startHint = document.getElementById('start-controls-hint');
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
                        || ('ontouchstart' in window);
        const text = isMobile ? '📱 左右滑动控制' : '⌨️ ← → 方向键控制';
        if (hint) hint.textContent = text;
        if (startHint) startHint.textContent = text;
    }

    hideLoader() {
        this.progressBar.style.width = '100%';
        setTimeout(() => {
            this.loader.style.opacity = 0;
            setTimeout(() => {
                this.loader.style.display = 'none';
            }, 500);
        }, 500);
    }

    updateLives(lives) {
        this.livesContainer.innerHTML = '';
        for (let i = 0; i < lives; i++) {
            const heart = document.createElement('div');
            heart.className = 'life-icon';
            heart.innerHTML = '❤'; // Simple char or SVG
            this.livesContainer.appendChild(heart);
        }
    }

    updateScore(score) {
        this.scoreEl.innerText = score;
    }

    showLevelUp(level) {
        this.levelEl.innerText = `LEVEL ${level}`;
        this.levelEl.classList.add('glow');
        setTimeout(() => this.levelEl.classList.remove('glow'), 1000);

        // 全屏霓虹LEVEL UP特效
        const overlay = document.createElement('div');
        overlay.className = 'levelup-overlay';
        overlay.innerHTML = `
            <div class="levelup-text">
                <span class="levelup-main">LEVEL UP!</span>
                <span class="levelup-level">LEVEL ${level}</span>
            </div>
        `;
        document.getElementById('game-container').appendChild(overlay);

        // 2秒后移除
        setTimeout(() => overlay.remove(), 2000);
    }

    showMessage(text) {
        const msg = document.createElement('div');
        msg.className = 'game-msg';
        msg.innerText = text;
        this.msgArea.appendChild(msg);
        setTimeout(() => msg.remove(), 1600);
    }

    showBossHealth(show, bossType = '') {
        if (show) {
            this.bossHud.classList.remove('hidden');
            // 根据BOSS类型显示不同文字
            if (bossType === 'BOSS_ELITE') {
                this.bossName.innerText = '警告：精英BOSS来袭！';
            } else if (bossType === 'BOSS_ULTIMATE') {
                this.bossName.innerText = '警告：终极BOSS来袭！';
            } else {
                this.bossName.innerText = '警告：检测到BOSS';
            }
            this.bossHpBar.style.width = '100%';
        } else {
            this.bossHud.classList.add('hidden');
        }
    }

    updateBossHealth(current, max) {
        const pct = (current / max) * 100;
        this.bossHpBar.style.width = `${pct}%`;
    }

    togglePause(isPaused) {
        if (isPaused) {
            this.modalPause.classList.remove('hidden');
        } else {
            this.modalPause.classList.add('hidden');
        }
    }

    showGameOver(score, highscore, level, kills, leaderboard) {
        // 兼容旧版调用方式：如果第二个参数不是数字，则重新映射
        if (typeof highscore !== 'number') {
            leaderboard = kills;
            kills = level;
            level = highscore;
            highscore = this.game ? this.game.scoreManager.highScore : score;
        }
        // 显示战绩
        this.highScoreEl.innerText = Math.max(score, highscore).toLocaleString();
        this.finalScoreEl.innerText = score;
        this.finalLevelEl.innerText = level;
        this.finalKillsEl.innerText = kills;

        // 重置状态
        this.recordSaved = false;
        this.nameInputContainer.classList.remove('hidden');
        this.playerNameInput.value = '';

        // 绑定保存按钮事件
        this.saveRecordBtn.onclick = () => {
            if (!this.recordSaved && this.game) {
                const playerName = this.playerNameInput.value.trim();
                const updatedLeaderboard = this.game.scoreManager.saveRecord(playerName);
                this.recordSaved = true;
                this.nameInputContainer.classList.add('hidden');
                this.renderLeaderboard(updatedLeaderboard);
            }
        };

        // 回车键也可以保存
        this.playerNameInput.onkeydown = (e) => {
            if (e.key === 'Enter') {
                this.saveRecordBtn.click();
            }
        };

        // 渲染排行榜
        this.renderLeaderboard(leaderboard);

        this.modalGameOver.classList.remove('hidden');
    }

    renderLeaderboard(leaderboard) {
        this.leaderboardList.innerHTML = '';

        if (leaderboard.length === 0) {
            this.leaderboardList.innerHTML = '<div class="no-records">暂无战绩记录</div>';
            return;
        }

        leaderboard.forEach((record, index) => {
            const item = document.createElement('div');
            item.className = 'leaderboard-item';

            // 排名图标
            let rankIcon = '';
            if (index === 0) rankIcon = '🥇';
            else if (index === 1) rankIcon = '🥈';
            else if (index === 2) rankIcon = '🥉';
            else rankIcon = `#${index + 1}`;

            item.innerHTML = `
                <span class="leaderboard-rank">${rankIcon}</span>
                <span class="leaderboard-name">${record.name}</span>
                <span class="leaderboard-score">${record.score.toLocaleString()}</span>
                <span class="leaderboard-stats">Lv.${record.level} | ${record.kills}击</span>
            `;

            this.leaderboardList.appendChild(item);
        });
    }

    hideStart() {
        this.modalStart.style.display = 'none';
    }
}
