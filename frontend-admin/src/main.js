import { Game } from './core/Game.js';

window.addEventListener('load', () => {
    // Initialize UI Loader
    window.game = new Game();

    // Simulate asset loading
    setTimeout(() => {
        window.game.ui.hideLoader();
    }, 1500);
});
