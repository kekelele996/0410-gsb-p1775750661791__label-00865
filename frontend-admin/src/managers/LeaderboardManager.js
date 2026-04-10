export class LeaderboardManager {
    constructor() {
        this.storageKey = 'cyber_leaderboard';
        this.maxEntries = 10;
        this.leaderboard = this.loadLeaderboard();
    }

    loadLeaderboard() {
        try {
            const data = localStorage.getItem(this.storageKey);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.error('Failed to load leaderboard:', e);
            return [];
        }
    }

    saveLeaderboard() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.leaderboard));
        } catch (e) {
            console.error('Failed to save leaderboard:', e);
        }
    }

    addEntry(name, score, level, kills) {
        const entry = {
            name: name.trim() || '匿名玩家',
            score: score,
            level: level,
            kills: kills,
            date: new Date().toISOString()
        };

        this.leaderboard.push(entry);
        this.leaderboard.sort((a, b) => b.score - a.score);
        this.leaderboard = this.leaderboard.slice(0, this.maxEntries);
        this.saveLeaderboard();

        return this.getRank(entry.score);
    }

    getRank(score) {
        return this.leaderboard.findIndex(entry => entry.score === score) + 1;
    }

    getTopEntries(count = 10) {
        return this.leaderboard.slice(0, Math.min(count, this.maxEntries));
    }

    isHighScore(score) {
        if (this.leaderboard.length < this.maxEntries) {
            return true;
        }
        return score > this.leaderboard[this.leaderboard.length - 1].score;
    }

    clearLeaderboard() {
        this.leaderboard = [];
        localStorage.removeItem(this.storageKey);
    }
}
