// Точка входа. Минимум: создаём Game, стартуем.
import { Game } from './app/Game.js';

const game = new Game(document.getElementById('app'));
game.start();

// Экспозиция для devtools — удобно в M0.
if (import.meta.env.DEV) {
  window.__game = game;
}