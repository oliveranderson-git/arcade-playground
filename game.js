'use strict';

const gameArea = document.querySelector('#game-area');
const cards = document.querySelectorAll('.game-card');
let stopCurrentGame = () => {};

function showGame(game) {
  stopCurrentGame();
  cards.forEach((card) => card.setAttribute('aria-pressed', String(card.dataset.game === game)));
  if (game === 'snake') startSnake();
  if (game === 'memory') startMemory();
  if (game === 'tic-tac-toe') startTicTacToe();
  if (game === 'reaction') startReaction();
}

function setGamePanel(title, content) {
  gameArea.innerHTML = `<div class="game-panel"><div class="game-heading"><h2>${title}</h2><button class="action" type="button" data-home>Back to games</button></div>${content}</div>`;
  gameArea.querySelector('[data-home]').addEventListener('click', () => {
    stopCurrentGame();
    stopCurrentGame = () => {};
    cards.forEach((card) => card.setAttribute('aria-pressed', 'false'));
    gameArea.innerHTML = '<div class="empty-state"><span aria-hidden="true">🎮</span><p>Choose a game above to jump in.</p></div>';
  });
}

cards.forEach((card) => {
  card.setAttribute('aria-pressed', 'false');
  card.addEventListener('click', () => showGame(card.dataset.game));
});

function startTicTacToe() {
  setGamePanel('Tic-Tac-Toe', '<p class="status" data-status>Player X\'s turn</p><div class="tic-board" role="group" aria-label="Tic-Tac-Toe board"></div><button class="action" type="button" data-reset style="margin-top:14px">New round</button>');
  const boardElement = gameArea.querySelector('.tic-board');
  const status = gameArea.querySelector('[data-status]');
  const squares = Array(9).fill('');
  let turn = 'X';
  let finished = false;
  const wins = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

  function draw() {
    boardElement.replaceChildren();
    squares.forEach((value, index) => {
      const button = document.createElement('button');
      button.className = 'cell';
      button.type = 'button';
      button.textContent = value;
      button.setAttribute('aria-label', `Square ${index + 1}${value ? `, ${value}` : ', empty'}`);
      button.disabled = Boolean(value) || finished;
      button.addEventListener('click', () => {
        if (finished || squares[index]) return;
        squares[index] = turn;
        const winner = wins.find((line) => line.every((square) => squares[square] === turn));
        if (winner) {
          finished = true;
          status.textContent = `Player ${turn} wins!`;
        } else if (squares.every(Boolean)) {
          finished = true;
          status.textContent = 'It\'s a draw!';
        } else {
          turn = turn === 'X' ? 'O' : 'X';
          status.textContent = `Player ${turn}\'s turn`;
        }
        draw();
      });
      boardElement.append(button);
    });
  }
  gameArea.querySelector('[data-reset]').addEventListener('click', () => {
    squares.fill(''); turn = 'X'; finished = false; status.textContent = "Player X's turn"; draw();
  });
  draw();
}

function startMemory() {
  setGamePanel('Memory Match', '<p class="status" data-status>Moves: 0 · Pairs: 0 / 8</p><div class="memory-board" aria-label="Memory cards"></div>');
  const board = gameArea.querySelector('.memory-board');
  const status = gameArea.querySelector('[data-status]');
  const symbols = ['🍋', '🍉', '🍇', '🍒', '🍍', '🥝', '🍊', '🍓'];
  const deck = [...symbols, ...symbols].sort(() => Math.random() - 0.5);
  let open = [];
  let matched = 0;
  let moves = 0;
  let locked = false;
  let flipTimer;

  deck.forEach((symbol, index) => {
    const button = document.createElement('button');
    button.className = 'memory-card';
    button.type = 'button';
    button.textContent = '?';
    button.setAttribute('aria-label', `Card ${index + 1}, hidden`);
    button.addEventListener('click', () => {
      if (locked || button.disabled || open.includes(button)) return;
      button.textContent = symbol;
      button.classList.add('is-open');
      button.setAttribute('aria-label', `Card ${index + 1}: ${symbol}`);
      open.push(button);
      if (open.length < 2) return;
      moves += 1;
      locked = true;
      if (open[0].textContent === open[1].textContent) {
        open.forEach((card) => { card.disabled = true; card.classList.add('is-matched'); });
        matched += 1;
        open = [];
        locked = false;
        status.textContent = matched === 8 ? `You found every pair in ${moves} moves!` : `Moves: ${moves} · Pairs: ${matched} / 8`;
      } else {
        status.textContent = `Moves: ${moves} · Pairs: ${matched} / 8`;
        flipTimer = window.setTimeout(() => {
          open.forEach((card) => {
            card.textContent = '?';
            card.classList.remove('is-open');
            card.setAttribute('aria-label', `Card ${card.dataset.index}, hidden`);
          });
          open = [];
          locked = false;
        }, 700);
      }
    });
    button.dataset.index = String(index + 1);
    board.append(button);
  });
  stopCurrentGame = () => window.clearTimeout(flipTimer);
}

function startReaction() {
  setGamePanel('Reaction Rush', '<p class="status" data-status>Wait for green, then click as fast as you can.</p><button class="reaction-button" type="button" data-react>Start round</button>');
  const button = gameArea.querySelector('[data-react]');
  const status = gameArea.querySelector('[data-status]');
  let phase = 'idle';
  let readyAt = 0;
  let timer;
  button.addEventListener('click', () => {
    if (phase === 'idle' || phase === 'done') {
      phase = 'waiting';
      button.className = 'reaction-button is-waiting';
      button.textContent = 'Wait for green…';
      status.textContent = 'Get ready…';
      timer = window.setTimeout(() => {
        phase = 'ready';
        readyAt = performance.now();
        button.className = 'reaction-button is-ready';
        button.textContent = 'CLICK NOW!';
        status.textContent = 'Go!';
      }, 1200 + Math.random() * 2200);
    } else if (phase === 'waiting') {
      window.clearTimeout(timer);
      phase = 'done';
      button.className = 'reaction-button';
      button.textContent = 'Try again';
      status.textContent = 'Too soon! Wait for green next time.';
    } else if (phase === 'ready') {
      const elapsed = Math.round(performance.now() - readyAt);
      phase = 'done';
      button.className = 'reaction-button';
      button.textContent = 'Play again';
      status.textContent = `Your reaction time: ${elapsed} ms`;
    }
  });
  stopCurrentGame = () => window.clearTimeout(timer);
}

function startSnake() {
  setGamePanel('Snake', '<p class="status" data-status>Score: 0 · Press Start, then use arrow keys or WASD.</p><div class="snake-wrap"><canvas class="snake-canvas" width="400" height="400" aria-label="Snake game board"></canvas></div><div class="snake-controls"><button class="action" type="button" data-start>Start / Restart</button></div>');
  const canvas = gameArea.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const status = gameArea.querySelector('[data-status]');
  let snake;
  let food;
  let direction;
  let score;
  let loop;
  let active = false;

  function placeFood() {
    do { food = { x: Math.floor(Math.random() * 20), y: Math.floor(Math.random() * 20) }; }
    while (snake.some((part) => part.x === food.x && part.y === food.y));
  }
  function paint() {
    ctx.fillStyle = '#111722'; ctx.fillRect(0, 0, 400, 400);
    ctx.fillStyle = '#ff91bb'; ctx.fillRect(food.x * 20 + 4, food.y * 20 + 4, 12, 12);
    snake.forEach((part, index) => {
      ctx.fillStyle = index === 0 ? '#66e4d2' : '#3aa99c';
      ctx.fillRect(part.x * 20 + 2, part.y * 20 + 2, 16, 16);
    });
  }
  function finish(message) {
    active = false;
    window.clearInterval(loop);
    status.textContent = `${message} Final score: ${score}`;
  }
  function tick() {
    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
    const eating = head.x === food.x && head.y === food.y;
    const body = eating ? snake : snake.slice(0, -1);
    if (head.x < 0 || head.x >= 20 || head.y < 0 || head.y >= 20 || body.some((part) => part.x === head.x && part.y === head.y)) {
      finish('Game over.'); return;
    }
    snake.unshift(head);
    if (eating) { score += 10; status.textContent = `Score: ${score} · Keep going!`; placeFood(); }
    else snake.pop();
    paint();
  }
  function start() {
    window.clearInterval(loop);
    snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    direction = { x: 1, y: 0 }; score = 0; active = true;
    placeFood(); paint();
    status.textContent = 'Score: 0 · Use arrow keys or WASD.';
    loop = window.setInterval(tick, 125);
  }
  function onKey(event) {
    if (!active) return;
    const keys = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] };
    const next = keys[event.key] || keys[event.key.toLowerCase()];
    if (!next) return;
    event.preventDefault();
    if (next[0] !== -direction.x || next[1] !== -direction.y) direction = { x: next[0], y: next[1] };
  }
  document.addEventListener('keydown', onKey);
  gameArea.querySelector('[data-start]').addEventListener('click', start);
  stopCurrentGame = () => { active = false; window.clearInterval(loop); document.removeEventListener('keydown', onKey); };
  snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
  direction = { x: 1, y: 0 }; score = 0; placeFood(); paint();
}
