const baseQuestions = [
  { level: 1, emoji: '🍎', text: 'Яблоко относится к полезным продуктам?', answers: ['Да', 'Нет'], correct: 0, info: 'Яблоки содержат витамины и клетчатку.' },
  { level: 1, emoji: '🥕', text: 'Морковь полезна для организма?', answers: ['Да', 'Нет'], correct: 0, info: 'Морковь содержит бета-каротин, который важен для зрения.' },
  { level: 1, emoji: '🥤', text: 'Сладкая газировка полезнее воды?', answers: ['Да', 'Нет'], correct: 1, info: 'В газировке много сахара. Вода полезнее для ежедневного питья.' },
  { level: 1, emoji: '🍟', text: 'Картофель фри лучше есть каждый день?', answers: ['Да', 'Нет'], correct: 1, info: 'Фастфуд содержит много жира и соли, поэтому его лучше ограничивать.' },
  { level: 2, emoji: '🥣', text: 'Что лучше выбрать на завтрак?', answers: ['Каша с фруктами', 'Чипсы'], correct: 0, info: 'Каша даёт энергию и помогает дольше оставаться сытым.' },
  { level: 2, emoji: '💧', text: 'Что лучше пить каждый день?', answers: ['Воду', 'Сладкую газировку'], correct: 0, info: 'Вода помогает организму работать правильно.' },
  { level: 2, emoji: '🍬', text: 'Сладости можно есть без ограничений?', answers: ['Да', 'Нет'], correct: 1, info: 'Сладости лучше есть редко и в небольшом количестве.' },
  { level: 2, emoji: '🥛', text: 'Молочные продукты помогают укреплять кости?', answers: ['Да', 'Нет'], correct: 0, info: 'Молочные продукты содержат кальций.' },
  { level: 3, emoji: '🥗', text: 'Что является более полезным перекусом?', answers: ['Фруктовый салат', 'Сухарики'], correct: 0, info: 'Фруктовый салат содержит витамины и полезную клетчатку.' },
  { level: 3, emoji: '🍔', text: 'Бургер можно считать основой здорового рациона?', answers: ['Да', 'Нет'], correct: 1, info: 'Бургер относится к фастфуду и не должен быть основой питания.' },
  { level: 3, emoji: '🐟', text: 'Рыба может быть частью здорового питания?', answers: ['Да', 'Нет'], correct: 0, info: 'Рыба содержит белок и полезные жиры.' },
  { level: 3, emoji: '🍽️', text: 'Почему важно питаться регулярно?', answers: ['Чтобы организм получал энергию', 'Чтобы чаще есть сладости'], correct: 0, info: 'Регулярное питание помогает сохранять силы и внимание.' }
];

let current = 0;
let gameQuestions = [];
let firebaseTasks = [];
let selectedLevel = 'all';
let isTeacherLoggedIn = false;
const TEACHER_PASSWORD = 'teacher123'; // для демо; в реальном проекте пароль хранится только на сервере
let score = 0;
let correctCount = 0;
let locked = false;
let audioContext = null;
let musicTimer = null;
let musicOn = false;
let clickSoundOn = true;

const alphabetArticles = [
  {
    letter: 'А',
    title: 'Аппетит и активность',
    icon: '🏃‍♀️',
    text: 'Аппетит помогает понять, что организму нужна энергия. Но важно отличать настоящий голод от желания съесть сладость просто от скуки. После подвижных игр, прогулки и зарядки организм тратит больше энергии, поэтому полезный обед или перекус помогает восстановить силы.',
    facts: ['Полезная привычка: есть спокойно и не спешить.', 'Активность помогает организму лучше использовать энергию из пищи.', 'Лучший перекус после прогулки: фрукт, йогурт, орехи или бутерброд с сыром.']
  },
  {
    letter: 'Б',
    title: 'Белки — материал для роста',
    icon: '🥚',
    text: 'Белки нужны детям для роста, крепких мышц и восстановления организма. Они есть в яйцах, рыбе, мясе, твороге, фасоли, горохе и чечевице. Если в рационе мало белка, ребёнок быстрее устаёт и хуже восстанавливает силы.',
    facts: ['Белок помогает мышцам расти.', 'Творог, яйца и рыба — хорошие источники белка.', 'Бобовые тоже содержат растительный белок.']
  },
  {
    letter: 'В',
    title: 'Витамины в еде',
    icon: '🍊',
    text: 'Витамины помогают организму работать правильно. Витамин C поддерживает иммунитет, витамин A важен для зрения, витамины группы B помогают получать энергию из пищи, а витамин D нужен костям. Лучше получать витамины из разнообразной еды: овощей, фруктов, молочных продуктов, рыбы, круп и зелени.',
    facts: ['Морковь содержит вещества, полезные для зрения.', 'Цитрусовые, ягоды и капуста богаты витамином C.', 'Разнообразная тарелка обычно полезнее однообразного питания.']
  },
  {
    letter: 'Г',
    title: 'Газировка и лишний сахар',
    icon: '🥤',
    text: 'Сладкая газировка часто содержит много сахара и почти не даёт полезных веществ. Если пить её часто, организм получает лишние калории, а зубы могут страдать от кислоты и сахара. Для ежедневного питья лучше выбирать воду, несладкий компот или чай без большого количества сахара.',
    facts: ['Газировку лучше оставлять для редких случаев.', 'Вода — лучший напиток на каждый день.', 'Сладкие напитки не заменяют полноценную еду.']
  },
  {
    letter: 'Д',
    title: 'Дневной режим питания',
    icon: '🍽️',
    text: 'Режим питания помогает организму получать энергию равномерно. Если пропустить завтрак или обед, может появиться усталость, раздражительность и желание съесть много сладкого. Полезно есть 3–4 раза в день и выбирать нормальные перекусы.',
    facts: ['Завтрак помогает быть внимательнее на уроках.', 'Перекус может быть полезным: фрукт, йогурт, сыр, орехи.', 'Переедать перед сном нежелательно.']
  },
  {
    letter: 'Ж',
    title: 'Жиры: полезные и лишние',
    icon: '🥑',
    text: 'Жиры тоже нужны организму, но они бывают разными. Полезные жиры есть в рыбе, орехах, авокадо и растительных маслах. А вот избыток жареной еды, чипсов и фастфуда может вредить здоровью, потому что там часто много соли и лишнего жира.',
    facts: ['Жиры помогают усваивать некоторые витамины.', 'Рыба и орехи содержат полезные жиры.', 'Чипсы и картофель фри лучше есть редко.']
  },
  {
    letter: 'З',
    title: 'Завтрак — начало дня',
    icon: '🥣',
    text: 'Завтрак помогает проснуться, получить энергию и лучше думать на уроках. Хороший завтрак может включать кашу, яйцо, творог, фрукт, бутерброд с сыром или йогурт. Сладости вместо завтрака дают быструю энергию, но она быстро заканчивается.',
    facts: ['Каша с фруктами — хороший вариант завтрака.', 'Завтрак не должен состоять только из конфет.', 'После завтрака легче сосредоточиться.']
  },
  {
    letter: 'К',
    title: 'Кальций для костей и зубов',
    icon: '🥛',
    text: 'Кальций нужен для крепких костей и зубов. Он содержится в молоке, твороге, сыре, йогурте, некоторых видах рыбы и зелени. Чтобы кости были крепкими, важны не только продукты, но и движение: прогулки, игры, зарядка.',
    facts: ['Молочные продукты — известный источник кальция.', 'Кальций особенно важен в период роста.', 'Движение помогает укреплять организм.']
  },
  {
    letter: 'О',
    title: 'Овощи и фрукты каждый день',
    icon: '🥦',
    text: 'Овощи и фрукты содержат витамины, минералы и клетчатку. Клетчатка помогает пищеварению и даёт чувство сытости. Чем разнообразнее цвета овощей и фруктов на тарелке, тем больше разных полезных веществ получает организм.',
    facts: ['Зелёные овощи, морковь, ягоды и фрукты полезны по-разному.', 'Овощи можно добавлять к обеду и ужину.', 'Фрукты лучше сладостей для частого перекуса.']
  },
  {
    letter: 'П',
    title: 'Пищевые привычки',
    icon: '🌱',
    text: 'Пищевые привычки формируются постепенно. Если часто выбирать воду вместо газировки, фрукты вместо конфет и нормальный завтрак вместо булочки на бегу, организм привыкает к более полезному режиму. Маленькие решения каждый день дают большой результат.',
    facts: ['Привычки меняются постепенно.', 'Полезно не есть перед экраном слишком часто.', 'Лучше пробовать новые продукты маленькими порциями.']
  },
  {
    letter: 'С',
    title: 'Сахар и сладости',
    icon: '🍬',
    text: 'Сладости не запрещены полностью, но их важно ограничивать. Если есть много сахара каждый день, может появиться лишняя усталость, ухудшиться состояние зубов и снизиться желание есть обычную полезную еду. Сладкое лучше оставлять как редкое угощение.',
    facts: ['Конфеты не заменяют обед.', 'После сладкого полезно прополоскать рот водой.', 'Фрукты — более полезный сладкий перекус.']
  },
  {
    letter: 'Ф',
    title: 'Фастфуд: почему осторожно?',
    icon: '🍔',
    text: 'Фастфуд часто содержит много соли, жира и калорий. Иногда съесть бургер не страшно, но если делать это часто, рацион становится несбалансированным. Лучше, чтобы основой питания были домашние блюда, овощи, крупы, белковые продукты и вода.',
    facts: ['Фастфуд не должен быть ежедневной едой.', 'Картофель фри часто содержит много соли и жира.', 'Полезный обед даёт силы надолго.']
  }
];
let currentArticleIndex = null;


function getProgress() {
  return JSON.parse(localStorage.getItem('healthyFoodProgress')) || {
    bestScore: 0,
    gamesPlayed: 0,
    totalCorrect: 0,
    lastScore: 0,
    achievements: []
  };
}

function saveProgress(progress) {
  localStorage.setItem('healthyFoodProgress', JSON.stringify(progress));
}

function savePlayerName() {
  playTone(740, 0.1, 'triangle');
  const name = document.getElementById('playerNameInput').value.trim();
  if (name) {
    localStorage.setItem('healthyFoodPlayerName', name);
    updatePlayerName();
    alert('Имя сохранено!');
  }
}

function updatePlayerName() {
  const name = localStorage.getItem('healthyFoodPlayerName') || 'Гость';
  document.getElementById('playerNameLabel').textContent = name;
  document.getElementById('playerNameInput').value = name === 'Гость' ? '' : name;
}


function playTone(frequency = 520, duration = 0.08, type = 'sine', volume = 0.05) {
  if (!clickSoundOn) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.value = volume;
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start();
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  oscillator.stop(ctx.currentTime + duration);
}

function getAudioContext() {
  try {
    if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === 'suspended') audioContext.resume();
    return audioContext;
  } catch (e) {
    return null;
  }
}

function toggleMusic() {
  if (musicOn) {
    stopMusic();
  } else {
    startMusic();
  }
}

function startMusic() {
  const ctx = getAudioContext();
  if (!ctx) return;
  musicOn = true;
  document.getElementById('musicButton').textContent = '🎵 Музыка: вкл.';

  // Весёлая короткая мелодия в стиле детской аркады.
  // Не требует mp3-файлов: звук создаётся браузером через Web Audio API.
  const melody = [659, 784, 880, 988, 880, 784, 659, 587, 659, 784, 1047, 988, 880, 784, 659, 0];
  const bass = [196, 196, 262, 262, 220, 220, 247, 247];
  let step = 0;
  clearInterval(musicTimer);

  musicTimer = setInterval(() => {
    if (!musicOn) return;
    const now = ctx.currentTime;
    const note = melody[step % melody.length];
    const bassNote = bass[Math.floor(step / 2) % bass.length];

    if (note > 0) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = note;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.035, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    }

    if (step % 2 === 0) {
      const bassOsc = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bassOsc.type = 'triangle';
      bassOsc.frequency.value = bassNote;
      bassGain.gain.setValueAtTime(0.0001, now);
      bassGain.gain.exponentialRampToValueAtTime(0.022, now + 0.015);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      bassOsc.connect(bassGain);
      bassGain.connect(ctx.destination);
      bassOsc.start(now);
      bassOsc.stop(now + 0.24);
    }

    // Лёгкий «щелчок» как ритм, чтобы музыка звучала бодрее.
    if (step % 4 === 0) {
      const click = ctx.createOscillator();
      const clickGain = ctx.createGain();
      click.type = 'sine';
      click.frequency.value = 1200;
      clickGain.gain.setValueAtTime(0.018, now);
      clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      click.connect(clickGain);
      clickGain.connect(ctx.destination);
      click.start(now);
      click.stop(now + 0.05);
    }

    step++;
  }, 190);
}
function stopMusic() {
  musicOn = false;
  clearInterval(musicTimer);
  musicTimer = null;
  document.getElementById('musicButton').textContent = '🎵 Музыка: выкл.';
}

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(screen => screen.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  if (id === 'screenProgress') renderProgress();
  if (id === 'screenTeacher') renderTeacherPanel();
  if (id === 'screenAlphabet') renderAlphabetNav();
}

function getTeacherTasks() {
  return JSON.parse(localStorage.getItem('healthyFoodTeacherTasks')) || [];
}

function saveTeacherTasks(tasks) {
  localStorage.setItem('healthyFoodTeacherTasks', JSON.stringify(tasks));
}

function getAllQuestions() {
  return [...baseQuestions, ...getTeacherTasks()];
}

async function startGame(level = 'all') {
  playTone(660, 0.12, 'triangle');
  selectedLevel = level;
  const levelMap = {
  1: "easy",
  2: "medium",
  3: "hard",
  all: "easy"
};

const firebaseLevel = levelMap[level] || "easy";

const firebaseTasks = await loadTasksFromFirebase(firebaseLevel);

gameQuestions = firebaseTasks;
  if (!gameQuestions.length) {
    alert('Для этого уровня пока нет заданий. Учитель может добавить их в панели учителя.');
    return;
  }
  current = 0;
  score = 0;
  correctCount = 0;
  locked = false;
  showScreen('screenGame');
  renderQuestion();
}

function renderQuestion() {
  locked = false;

  const q = gameQuestions[current];

  document.getElementById('levelText').textContent = q.level;

  document.getElementById('levelBadge').textContent =
    Number(q.level) === 1 ? 'Уровень 1: Новичок' :
    Number(q.level) === 2 ? 'Уровень 2: Знаток' :
    'Уровень 3: Эксперт';

  document.getElementById('scoreText').textContent = score;
  document.getElementById('questionNumberText').textContent = `${current + 1}/${gameQuestions.length}`;

  document.getElementById('emojiBox').textContent = q.emoji || '🥗';
  document.getElementById('questionText').textContent = q.text;
  document.getElementById('hintText').textContent = 'Выбери правильный ответ.';
  document.getElementById('resultText').textContent = '';

  const box = document.getElementById('answerButtons');
  box.innerHTML = '';

  q.answers.forEach((answer, index) => {
    const btn = document.createElement('button');
    btn.className = 'answer-btn';
    btn.textContent = answer;
    btn.onclick = () => checkAnswer(index, btn);
    box.appendChild(btn);
  });
}


function checkAnswer(index, clickedButton) {
  if (locked) return;
  locked = true;

  const q = gameQuestions[current];
  const buttons = document.querySelectorAll('#answerButtons button');

  buttons.forEach((btn, i) => {
    btn.disabled = true;

    if (i === Number(q.correct)) {
      btn.classList.add('correct');
    }

    if (i === index && i !== Number(q.correct)) {
      btn.classList.add('wrong');
    }
  });

  if (index === Number(q.correct)) {
    score++;
    correctCount++;
    document.getElementById('resultText').textContent = '✅ Правильно!';
    document.getElementById('resultText').className = 'result correct-text';
  } else {
    document.getElementById('resultText').textContent = q.info || '❌ Неправильно. Попробуй ещё раз!';
    document.getElementById('resultText').className = 'result wrong-text';
  }

  document.getElementById('scoreText').textContent = score;

  setTimeout(() => {
    nextQuestion();
  }, 1200);
}




function finishGame() {
  const progress = getProgress();
  progress.gamesPlayed++;
  progress.lastScore = score;
  progress.totalCorrect += correctCount;
  if (score > progress.bestScore) progress.bestScore = score;

  const newAchievements = [];
  if (score >= 60 && !progress.achievements.includes('Знаток питания')) newAchievements.push('Знаток питания');
  if (score >= 100 && !progress.achievements.includes('Супер-эксперт')) newAchievements.push('Супер-эксперт');
  if (correctCount === gameQuestions.length && !progress.achievements.includes('Идеальный результат')) newAchievements.push('Идеальный результат');
  if (progress.gamesPlayed >= 3 && !progress.achievements.includes('Настойчивый игрок')) newAchievements.push('Настойчивый игрок');

  progress.achievements.push(...newAchievements);
  saveProgress(progress);
  saveTeacherResult();

  document.getElementById('finishText').textContent = `Ты набрал(а) ${score} баллов из ${gameQuestions.length * 10}. Правильных ответов: ${correctCount}.`;
  document.getElementById('achievementText').textContent = newAchievements.length
    ? `Новое достижение: ${newAchievements.join(', ')}!`
    : 'Продолжай тренироваться, чтобы открыть новые достижения!';

  showScreen('screenFinish');
}

function renderProgress() {
  const progress = getProgress();
  document.getElementById('bestScoreLabel').textContent = progress.bestScore;
  document.getElementById('gamesPlayedLabel').textContent = progress.gamesPlayed;
  document.getElementById('totalCorrectLabel').textContent = progress.totalCorrect;
  document.getElementById('lastScoreLabel').textContent = progress.lastScore;

  const list = document.getElementById('achievementsList');
  list.innerHTML = '';

  if (progress.achievements.length === 0) {
    list.innerHTML = '<li>Пока достижений нет. Сыграй и заработай первые звёзды!</li>';
  } else {
    progress.achievements.forEach(a => {
      const li = document.createElement('li');
      li.textContent = '🏅 ' + a;
      list.appendChild(li);
    });
  }
}

function resetProgress() {
  playTone(330, 0.12, 'square', 0.04);
  if (confirm('Точно сбросить прогресс?')) {
    localStorage.removeItem('healthyFoodProgress');
    renderProgress();
  }
}

updatePlayerName();

function animateAnswer(isCorrect) {
  const card = document.getElementById('questionCard');
  const overlay = document.getElementById('feedbackOverlay');
  const burst = document.getElementById('starsBurst');
  const result = document.getElementById('resultText');
  if (!card || !overlay || !burst) return;

  card.classList.remove('correct-card', 'wrong-card');
  overlay.classList.remove('correct-feedback', 'wrong-feedback');
  result.classList.remove('good-result', 'bad-result');
  burst.innerHTML = '';

  void card.offsetWidth;

  if (isCorrect) {
    overlay.textContent = 'Молодец!';
    card.classList.add('correct-card');
    overlay.classList.add('correct-feedback');
    result.classList.add('good-result');
    createStarBurst();
  } else {
    overlay.textContent = 'Попробуй ещё!';
    card.classList.add('wrong-card');
    overlay.classList.add('wrong-feedback');
    result.classList.add('bad-result');
  }

  setTimeout(() => {
    card.classList.remove('correct-card', 'wrong-card');
    overlay.classList.remove('correct-feedback', 'wrong-feedback');
    result.classList.remove('good-result', 'bad-result');
    burst.innerHTML = '';
  }, 1050);
}

function createStarBurst() {
  const burst = document.getElementById('starsBurst');
  const symbols = ['⭐', '✨', '🌟', '🍎', '🥕'];
  for (let i = 0; i < 18; i++) {
    const particle = document.createElement('span');
    particle.className = 'star-particle';
    particle.textContent = symbols[i % symbols.length];
    const angle = (Math.PI * 2 * i) / 18;
    const distance = 90 + Math.random() * 130;
    particle.style.setProperty('--x', `${Math.cos(angle) * distance}px`);
    particle.style.setProperty('--y', `${Math.sin(angle) * distance}px`);
    particle.style.animationDelay = `${Math.random() * 0.12}s`;
    burst.appendChild(particle);
  }
}


function renderAlphabetNav() {
  const nav = document.getElementById('alphabetNav');
  if (!nav || nav.dataset.ready === 'yes') return;
  alphabetArticles.forEach((article, index) => {
    const btn = document.createElement('button');
    btn.className = 'letter-btn';
    btn.textContent = article.letter;
    btn.title = article.title;
    btn.onclick = () => openArticle(index);
    nav.appendChild(btn);
  });
  nav.dataset.ready = 'yes';
}

function openArticle(index) {
  currentArticleIndex = index;
  const article = alphabetArticles[index];
  const read = getReadArticles().includes(article.letter);
  document.getElementById('articleBox').innerHTML = `
    <article class="article-card-open">
      <div class="article-title-row">
        <div class="article-icon">${article.icon}</div>
        <div>
          <div class="article-letter">Буква ${article.letter}</div>
          <h3>${article.title}</h3>
        </div>
        <div class="read-badge">${read ? '✅ Прочитано' : '📌 Новая статья'}</div>
      </div>
      <p>${article.text}</p>
      <h4>Запомни:</h4>
      <ul>${article.facts.map(f => `<li>${f}</li>`).join('')}</ul>
    </article>
  `;
  playTone(620, 0.08, 'triangle', 0.035);
}

function getReadArticles() {
  return JSON.parse(localStorage.getItem('healthyFoodReadArticles')) || [];
}

function saveReadArticles(items) {
  localStorage.setItem('healthyFoodReadArticles', JSON.stringify(items));
}

function markArticleRead() {
  if (currentArticleIndex === null) {
    alert('Сначала выбери статью по букве.');
    return;
  }
  const article = alphabetArticles[currentArticleIndex];
  const read = getReadArticles();
  if (!read.includes(article.letter)) {
    read.push(article.letter);
    saveReadArticles(read);
    playTone(880, 0.1, 'triangle', 0.06);
  }
  openArticle(currentArticleIndex);
  alert('Статья отмечена как прочитанная!');
}

function showReadArticles() {
  const read = getReadArticles();
  if (!read.length) {
    alert('Пока нет прочитанных статей.');
    return;
  }
  alert('Прочитанные статьи: ' + read.join(', '));
}

function getTeacherResults() {
  return JSON.parse(localStorage.getItem('healthyFoodTeacherResults')) || [];
}

function saveTeacherResult() {
  const name = localStorage.getItem('healthyFoodPlayerName') || 'Гость';
  const results = getTeacherResults();
  results.push({
    name,
    score,
    correct: correctCount,
    total: gameQuestions.length,
    percent: Math.round((correctCount / gameQuestions.length) * 100),
    date: new Date().toLocaleString('ru-RU')
  });
  localStorage.setItem('healthyFoodTeacherResults', JSON.stringify(results));
}

function openTeacherPanel() {
  showScreen('screenTeacher');
  updateTeacherAccessView();
  if (isTeacherLoggedIn) renderTeacherPanel();
}

function loginTeacher() {
  const input = document.getElementById('teacherPasswordInput');
  if (input.value === TEACHER_PASSWORD) {
    isTeacherLoggedIn = true;
    input.value = '';
    updateTeacherAccessView();
    renderTeacherPanel();
  } else {
    alert('Неверный пароль учителя.');
  }
}

function updateTeacherAccessView() {
  const login = document.getElementById('teacherLoginBox');
  const content = document.getElementById('teacherContent');
  if (!login || !content) return;
  login.classList.toggle('hidden', isTeacherLoggedIn);
  content.classList.toggle('hidden', !isTeacherLoggedIn);
}

async function addTeacherTask() {
  if (!isTeacherLoggedIn) {
    alert("Сначала войдите как учитель.");
    return;
  }

  const task = {
    level: document.getElementById("taskLevel").value,
    emoji: document.getElementById("taskEmoji").value.trim() || "🥗",
    text: document.getElementById("taskText").value.trim(),
    answers: [
      document.getElementById("taskAnswer1").value.trim(),
      document.getElementById("taskAnswer2").value.trim()
    ],
    correct: Number(document.getElementById("taskCorrect").value),
    info: document.getElementById("taskInfo").value.trim() || "Повтори материал и попробуй ещё раз."
  };

  if (!task.text || !task.answers[0] || !task.answers[1]) {
    alert("Заполните вопрос и два варианта ответа.");
    return;
  }

  await window.firebaseApp.addDoc(
    window.firebaseApp.collection(window.firebaseApp.db, "tasks"),
    task
  );

  alert("Задание сохранено в Firebase!");

  document.getElementById("taskText").value = "";
  document.getElementById("taskAnswer1").value = "";
  document.getElementById("taskAnswer2").value = "";
  document.getElementById("taskInfo").value = "";

  renderTeacherPanel();
}







alert("Задание добавлено в Firebase!");
  document.getElementById('taskText').value = '';
  document.getElementById('taskAnswer1').value = '';
  document.getElementById('taskAnswer2').value = '';
  document.getElementById('taskInfo').value = '';
  alert('Задание добавлено! Оно появится в выбранном уровне.');
}

function renderTeacherPanel() {
  if (!isTeacherLoggedIn) { updateTeacherAccessView(); return; }
  const results = getTeacherResults();
  const body = document.getElementById('teacherResultsBody');
  const totalGames = document.getElementById('teacherTotalGames');
  const bestScore = document.getElementById('teacherBestScore');
  const avgScore = document.getElementById('teacherAvgScore');
  if (!body) return;
  body.innerHTML = '';

  totalGames.textContent = results.length;
  bestScore.textContent = results.length ? Math.max(...results.map(r => r.score)) : 0;
  avgScore.textContent = results.length ? Math.round(results.reduce((sum, r) => sum + r.score, 0) / results.length) : 0;

  if (results.length === 0) {
    body.innerHTML = '<tr><td class="empty-table" colspan="6">Пока нет результатов. Сначала пройдите игру хотя бы один раз.</td></tr>';
    return;
  }

  results.slice().reverse().forEach((r, index) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${escapeHtml(r.name)}</td>
      <td>${r.score}</td>
      <td>${r.correct}/${r.total}</td>
      <td>${r.percent}%</td>
      <td>${r.date}</td>
    `;
    body.appendChild(tr);
  });
}

function exportTeacherCSV() {
  const results = getTeacherResults();
  if (!results.length) {
    alert('Нет данных для скачивания.');
    return;
  }
  const rows = [['Ученик', 'Баллы', 'Правильных ответов', 'Всего вопросов', 'Процент', 'Дата']];
  results.forEach(r => rows.push([r.name, r.score, r.correct, r.total, r.percent + '%', r.date]));
  const csv = rows.map(row => row.map(cell => '"' + String(cell).replaceAll('"', '""') + '"').join(';')).join('\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'progress_students.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function clearTeacherResults() {
  if (confirm('Очистить таблицу результатов учеников?')) {
    localStorage.removeItem('healthyFoodTeacherResults');
    renderTeacherPanel();
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}
async function loadTasksFromFirebase(level) {
  const q = window.firebaseApp.query(
    window.firebaseApp.collection(window.firebaseApp.db, "tasks"),
    window.firebaseApp.where("level", "==", level)
  );

  const snapshot = await window.firebaseApp.getDocs(q);

  const tasks = snapshot.docs.map(doc => {
    const data = doc.data();

    return {
      id: doc.id,

      level: data.level || level,

      emoji: data.emoji || "🥗",

      text: data.text || data.question || "Без текста вопроса",

      answers: Array.isArray(data.answers)
        ? data.answers
        : [
            data.answer || "Да",
            data.wrongAnswer || "Нет"
          ],

      correct: typeof data.correct === "number"
        ? data.correct
        : 0,

      info: data.info || "Повтори материал и попробуй ещё раз."
    };
  });

  console.log("Задания из Firebase:", tasks);

  return tasks;
}

window.addEventListener("load", async () => {
  firebaseTasks = await loadTasksFromFirebase("easy");

console.log("Задания готовы для игры:", firebaseTasks);
});
window.startGame = startGame;
window.showScreen = showScreen;
window.checkAnswer = checkAnswer;
window.loginTeacher = loginTeacher;
window.addTeacherTask = addTeacherTask;

window.openTeacherPanel = () => {
  showScreen('screenTeacher');
};