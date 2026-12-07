// Точка входа. Работает и с Vite (dev/build), и напрямую из GitHub Pages.
import { Game } from './app/Game.js';

const game = new Game(document.getElementById('app'));
game.start();

// Экспозиция для devtools.
let isDev = true;
try {
  isDev = import.meta.env?.DEV !== false;
} catch {
  isDev = true;
}

if (isDev) {
  window.__game = game;
}