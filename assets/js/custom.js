// Custom JS for handling the contact form submission and UI interactions
document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('#contactForm');
  const resultBox = document.querySelector('#contactResult');
  const avgBox = document.querySelector('#averageResult');
  const popup = document.querySelector('#formSuccess');

  function getRatingValue(slider) {
      return Number(slider.value || 0);
  }

  function showPopup(text) {
    if (!popup) return;
    popup.textContent = text;
    popup.classList.add('show');
    popup.setAttribute('aria-hidden', 'false');
    setTimeout(() => {
      popup.classList.remove('show');
      popup.setAttribute('aria-hidden', 'true');
    }, 3500);
  }

    function showError(message) {
      // show error using the same popup but with different background class
      if (!popup) return;
      popup.textContent = message;
      popup.classList.add('show');
      popup.setAttribute('aria-hidden', 'false');
      popup.classList.add('error');
      setTimeout(() => {
        popup.classList.remove('show');
        popup.setAttribute('aria-hidden', 'true');
        popup.classList.remove('error');
      }, 4200);
    }

  if (form) {
    // live updates for sliders
    form.querySelectorAll('.rating-slider').forEach(slider => {
      const output = document.getElementById(slider.dataset.output);
      if (output) {
        output.textContent = slider.value;
        slider.addEventListener('input', () => output.textContent = slider.value);
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = {
        name: form.elements['name'].value.trim(),
        surname: form.elements['surname'].value.trim(),
        email: form.elements['email'].value.trim(),
        phone: form.elements['phone'].value.trim(),
        address: form.elements['address'].value.trim(),
        rating1: getRatingValue(form.elements['rating1']),
        rating2: getRatingValue(form.elements['rating2']),
        rating3: getRatingValue(form.elements['rating3'])
      };

      // Print in console
      console.log('Contact form data:', data);

      // Update result box
      if (resultBox) {
        resultBox.innerHTML = '';
        Object.keys(data).forEach(key => {
          const div = document.createElement('div');
          const label = key.replace(/(\d+)/g, ' $1').replace(/^./, str => str.toUpperCase());
          div.textContent = `${label}: ${data[key]}`;
          resultBox.appendChild(div);
        });
      }

      // Compute average and color code
      const avg = (data.rating1 + data.rating2 + data.rating3) / 3;
      if (avgBox) {
        avgBox.textContent = `${data.name} ${data.surname}: ${avg.toFixed(1)}`;
        avgBox.classList.remove('avg-low', 'avg-mid', 'avg-high');
        if (avg <= 4) avgBox.classList.add('avg-low');
        else if (avg < 7) avgBox.classList.add('avg-mid');
        else avgBox.classList.add('avg-high');
      }

      // accessibility: move focus to results
      if (resultBox) resultBox.focus();

        // Basic validation: ensure required fields are present
        if (!data.name || !data.surname || !data.email) {
          showError('Please provide your Name, Surname and Email.');
          return;
        }

        // Enforce Gmail address requirement: user must enter an address containing "@gmail.com"
        const emailLower = (data.email || '').toLowerCase();
        if (!emailLower.includes('@gmail.com')) {
          showError('Please enter a Gmail address (must include "@gmail.com").');
          return;
        }

        // Show confirmation popup
        showPopup('Form submitted successfully!');
      // option: clear the form
      form.reset();
      // update related outputs that show slider values
      form.querySelectorAll('.rating-slider').forEach(slider => {
        const output = document.getElementById(slider.dataset.output);
        if (output) output.textContent = slider.value;
      });
    });
  }
});

/* Add a small helper for showing popup dismiss (in case the user focuses it and presses ESC) */
document.addEventListener('keydown', e => {
  const popup = document.querySelector('#formSuccess');
  if (!popup) return;
  if (e.key === 'Escape' && popup.classList.contains('show')) {
    popup.classList.remove('show');
    popup.setAttribute('aria-hidden', 'true');
  }
});

/* Memory Game JS: */
document.addEventListener('DOMContentLoaded', () => {
  const difficultySelector = document.getElementById('memoryDifficulty');
  const startBtn = document.getElementById('startGameBtn');
  const restartBtn = document.getElementById('restartGameBtn');
  const board = document.getElementById('gameBoard');
  const movesCount = document.getElementById('movesCount');
  const matchesCount = document.getElementById('matchesCount');
  const winMessage = document.getElementById('winMessage');
  const finalScore = document.getElementById('finalScore');

  if (!board) return; // no game board exists

  // emoji/data for cards
  const DATA = ["🍎","🍌","🍇","🍓","🍑","🍍","🥝","🍉","🍒","🥥","🍋","🍊"];

  // Game state
  let gameState = {
    difficulty: 'easy',
    pairs: 6,
    totalCards: 12,
    moves: 0,
    matches: 0,
    flippedCards: [], // store elements
    lockBoard: false,
    started: false
  };

  function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  function createCard(value, id) {
    const button = document.createElement('button');
    button.className = 'memory-card';
    button.type = 'button';
    button.setAttribute('data-value', value);
    button.setAttribute('data-id', id);
    button.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-label', 'Memory card');

    const inner = document.createElement('div');
    inner.className = 'card-inner';

    const front = document.createElement('div');
    front.className = 'card-face card-front';
    front.textContent = '?';

    const back = document.createElement('div');
    back.className = 'card-face card-back';
    back.textContent = value;

    inner.appendChild(front);
    inner.appendChild(back);
    button.appendChild(inner);

    // Click behavior
    button.addEventListener('click', () => handleCardClick(button));
    button.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleCardClick(button);
      }
    });
    return button;
  }

  function setDifficulty(diff) {
    gameState.difficulty = diff;
    if (diff === 'easy') {
      gameState.pairs = 6;
      gameState.totalCards = 12;
      board.classList.remove('grid-hard');
      board.classList.add('grid-easy');
    } else {
      gameState.pairs = 12;
      gameState.totalCards = 24;
      board.classList.remove('grid-easy');
      board.classList.add('grid-hard');
    }
  }

  function initBoard() {
    // reset stats and board
    gameState.moves = 0;
    gameState.matches = 0;
    gameState.flippedCards = [];
    gameState.lockBoard = false;
    updateStats();
    board.innerHTML = '';
    winMessage.style.display = 'none';

    // make shuffled list of pairs based on difficulty
    const pairCount = gameState.pairs;
    // take a shallow clone of DATA then shuffle and take first pairCount
    const clone = shuffle(DATA.slice());
    const selected = clone.slice(0, pairCount);
    // build pairs array
    const items = shuffle(selected.concat(selected));

    items.forEach((val, i) => {
      const card = createCard(val, i);
      board.appendChild(card);
    });
    // mark started
    gameState.started = true;
  }

  function updateStats() {
    if (movesCount) movesCount.textContent = String(gameState.moves);
    if (matchesCount) matchesCount.textContent = String(gameState.matches);
  }

  function handleCardClick(card) {
    if (!gameState.started || gameState.lockBoard) return;
    if (card.classList.contains('flipped') || card.classList.contains('matched')) return;

    card.classList.add('flipped');
    card.setAttribute('aria-pressed', 'true');
    gameState.flippedCards.push(card);

    // If two selected, evaluate
    if (gameState.flippedCards.length === 2) {
      gameState.moves += 1;
      updateStats();
      const [a, b] = gameState.flippedCards;
      if (a.dataset.value === b.dataset.value) {
        // matched
        a.classList.add('matched');
        b.classList.add('matched');
        a.setAttribute('aria-disabled', 'true');
        b.setAttribute('aria-disabled', 'true');
        gameState.matches += 1;
        gameState.flippedCards = [];
        updateStats();
        // check win
        if (gameState.matches >= gameState.pairs) {
          finalizeWin();
        }
      } else {
        // not matched, flip back after delay
        gameState.lockBoard = true;
        setTimeout(() => {
          a.classList.remove('flipped');
          b.classList.remove('flipped');
          a.setAttribute('aria-pressed', 'false');
          b.setAttribute('aria-pressed', 'false');
          gameState.flippedCards = [];
          gameState.lockBoard = false;
        }, 1000);
      }
    }
  }

  function finalizeWin() {
    winMessage.style.display = 'block';
    finalScore.textContent = `You matched all pairs! Moves: ${gameState.moves}`;
    // optional: add celebrate animation to winMessage
  }

  // Setup initial difficulty
  setDifficulty(difficultySelector?.value || 'easy');

  // Controls
  difficultySelector.addEventListener('change', (e) => {
    setDifficulty(e.target.value);
    // reset board when difficulty changes
    initBoard();
  });

  startBtn.addEventListener('click', () => {
    setDifficulty(difficultySelector.value);
    initBoard();
  });

  restartBtn.addEventListener('click', () => {
    // restart game in current difficulty
    initBoard();
  });

  // Initialize with easy by default
  initBoard();
});

