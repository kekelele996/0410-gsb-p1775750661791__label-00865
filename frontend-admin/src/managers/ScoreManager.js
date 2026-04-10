export class ScoreManager {
    constructor(game) {
        this.game = game;
        this.score = 0;
        this.highScore = parseInt(localStorage.getItem('cyber_highscore')) || 0;
        this.level = 1;
        this.totalKills = 0; // 总击毁敌机数

        // 排行榜
        this.leaderboard = JSON.parse(localStorage.getItem('cyber_leaderboard')) || [];

        // Streak System
        this.killHistory = []; // Array of timestamps
        this.streakThreshold = 5;
        this.streakTimeWindow = 10000; // 10s
    }

    addScore(points) {
        this.score += points;

        // Level Up check
        const newLevel = Math.floor(this.score / 5000) + 1;
        if (newLevel > this.level) {
            this.level = newLevel;
            this.game.ui.showLevelUp(this.level);
            // 提升基础射速（最高提升至初始射速的2倍，即150ms）
            if (this.game.player.baseFireRate > 150) {
                this.game.player.baseFireRate *= 0.9;
                // 如果当前不是激光模式，同步更新当前射速
                if (this.game.player.weaponLevel !== 3) {
                    this.game.player.fireRate = this.game.player.baseFireRate;
                }
            }
            // 加快BGM节奏
            this.game.audio.setTempo(this.level);
        }

        this.game.ui.updateScore(this.score);
    }

    registerKill() {
        this.totalKills++; // 增加总击毁数
        const now = Date.now();
        this.killHistory.push(now);

        // Filter old kills (10秒内的击杀)
        this.killHistory = this.killHistory.filter(t => now - t < this.streakTimeWindow);

        // 显示当前连杀进度 (3杀以上开始提示)
        const killCount = this.killHistory.length;
        if (killCount >= 3 && killCount < this.streakThreshold) {
            this.game.ui.showMessage(`连杀 x${killCount}!`);
        }

        // 达到5连杀触发连杀加成
        if (killCount >= this.streakThreshold) {
            this.addScore(500);
            this.game.audio.playSound('powerup');
            this.game.ui.showMessage("🔥 连杀加成! +500 🔥");
            // 只移除最早的击杀记录，保持连杀链
            this.killHistory = this.killHistory.slice(this.streakThreshold - 1);
        }
    }

    saveHighscore() {
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('cyber_highscore', this.highScore);
        }
    }

    // 保存战绩到排行榜
    saveRecord(playerName) {
        const record = {
            name: playerName || '匿名玩家',
            score: this.score,
            level: this.level,
            kills: this.totalKills,
            date: new Date().toLocaleDateString('zh-CN')
        };

        this.leaderboard.push(record);
        // 按分数排序，只保留前10名
        this.leaderboard.sort((a, b) => b.score - a.score);
        this.leaderboard = this.leaderboard.slice(0, 10);

        localStorage.setItem('cyber_leaderboard', JSON.stringify(this.leaderboard));
        
        // 同时更新最高分
        this.saveHighscore();
        
        return this.leaderboard;
    }

    // 获取排行榜
    getLeaderboard() {
        return this.leaderboard;
    }
}
