'use strict';
/**
 * Programming Game Arena - browser views.
 *
 * This is the solo and local pass-and-play experience. It is deliberately
 * separate from arena.js, which remains the online room-code Arena. All
 * selection, scoring, turn order and answer validation happen on the server;
 * this file only renders state and sends intent.
 */
(function gameModule() {
  const game = {
    viewToken: 0,
    sessionId: null,
    state: null,
    meta: null,
    stats: null,
    setup: {
      mode: 'solo',
      players: 2,
      names: ['', 'Player 2', 'Player 3', 'Player 4'],
      category: 'mixed',
      language: 'java',
      difficulty: 1,
    },
    selected: null,
    drafts: {},
    editor: null,
    editorQuestionKey: null,
    runResult: null,
    submitting: false,
    running: false,
    timer: null,
    clockOffset: 0,
    showFinalFeedback: false,
    lastQuestionKey: null,
    resultsAudioKey: null,
    daily: {
      active: false,
      date: null,
      state: null,
      preview: null,
      questionKey: null,
      resultAudioKey: null,
      audioTimer: null,
      timer: null,
    },
  };

  const MONACO_LANGUAGE = { java: 'java', python: 'python', c: 'cpp', cpp: 'cpp' };
  const CATEGORY_ICONS = { mixed: '✦', mcq: '◉', program: '</>', debug: '⌁', logic: '◇' };
  const LETTERS = ['A', 'B', 'C', 'D'];

  /* ------------------------------ lifecycle ------------------------------ */

  function cleanup() {
    stopClock();
    stopDailyClock();
    if (game.daily.audioTimer) {
      clearTimeout(game.daily.audioTimer);
      game.daily.audioTimer = null;
    }
    if (window.PLT_Audio) window.PLT_Audio.stopAll();
    if (game.editor) {
      try { game.editor.dispose(); } catch (_) { /* already disposed */ }
    }
    game.editor = null;
    game.editorQuestionKey = null;
    game.sessionId = null;
    game.state = null;
    game.selected = null;
    game.runResult = null;
    game.submitting = false;
    game.running = false;
    game.showFinalFeedback = false;
    game.clockOffset = 0;
    game.lastQuestionKey = null;
    game.resultsAudioKey = null;
    game.daily = {
      active: false,
      date: null,
      state: null,
      preview: null,
      questionKey: null,
      resultAudioKey: null,
      audioTimer: null,
      timer: null,
    };
  }

  function stopClock() {
    if (game.timer) {
      clearInterval(game.timer);
      game.timer = null;
    }
  }

  function startClock() {
    stopClock();
    updateClock();
    game.timer = setInterval(updateClock, 1000);
  }

  function serverNow() {
    return Date.now() + Number(game.clockOffset || 0);
  }

  function elapsedTurnMs() {
    const session = game.state?.session;
    if (!session) return 0;
    if (session.phase !== 'answering' || session.status !== 'active') {
      return Number(game.state?.lastAnswer?.durationMs) || 0;
    }
    return Math.max(0, serverNow() - Number(session.turnStartedAt || serverNow()));
  }

  function updateClock() {
    const node = document.getElementById('game-clock');
    if (!node) return;
    node.textContent = formatDuration(elapsedTurnMs());
  }

  function playAudio(name) {
    try { window.PLT_Audio?.play(name); } catch (_) { /* audio is optional */ }
  }

  function currentQuestion() {
    return game.daily.active ? game.daily.state?.question : game.state?.question;
  }

  function stopDailyClock() {
    if (game.daily.timer) {
      clearInterval(game.daily.timer);
      game.daily.timer = null;
    }
  }

  function dailyElapsedMs() {
    const data = game.daily.state;
    const participation = data?.participation;
    if (!participation) return 0;
    if (data.completed) return Number(data.result?.durationMs) || 0;
    if (participation.phase === 'feedback') return Number(data.lastAnswer?.durationMs) || 0;
    return Math.max(0, serverNow() - Number(participation.questionStartedAt || serverNow()));
  }

  function updateDailyClock() {
    const node = document.getElementById('daily-clock');
    if (!node) return;
    node.textContent = formatDuration(dailyElapsedMs());
  }

  function startDailyClock() {
    stopDailyClock();
    updateDailyClock();
    game.daily.timer = setInterval(updateDailyClock, 1000);
  }

  /* ------------------------------- helpers ------------------------------- */

  function gameApi(path, options = {}) {
    return api(`/game${path}`, options);
  }

  function formatDuration(ms) {
    const total = Math.max(0, Math.round(Number(ms) / 1000));
    const minutes = Math.floor(total / 60);
    const seconds = total % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  function formatMs(ms) {
    const value = Number(ms) || 0;
    if (value < 60000) return `${Math.max(1, Math.round(value / 1000))}s`;
    return `${Math.floor(value / 60000)}m ${Math.round((value % 60000) / 1000)}s`;
  }

  function languageName(id) {
    return ({ java: 'Java', python: 'Python', c: 'C', cpp: 'C++', mixed: 'Mixed' })[id] || id;
  }

  function levelName(level) {
    return ({ 1: 'Level 1', 2: 'Level 2', 3: 'Level 3' })[Number(level)] || `Level ${level}`;
  }

  function modeName(mode) {
    return mode === 'local' ? 'Local pass-and-play' : 'Solo';
  }

  function categoryName(id) {
    return ({ mixed: 'Mixed Game', mcq: 'MCQ Game', program: 'Program Solving', debug: 'Debugging', logic: 'Logic Building' })[id] || id;
  }

  function categoryIcon(id) {
    return CATEGORY_ICONS[id] || '◆';
  }

  function initials(name) {
    return String(name || '?').trim().slice(0, 2).toUpperCase();
  }

  function audioControls(extraClass = '') {
    return window.PLT_Audio ? window.PLT_Audio.controlsHtml(extraClass) : '';
  }

  function safeToast(err) {
    toast(err?.message || 'Something went wrong.', 'err');
  }

  function statusLabel(status) {
    return ({
      correct: 'Correct',
      accepted: 'Accepted',
      incorrect: 'Incorrect',
      wrong_answer: 'Wrong answer',
      failed: 'Failed',
      compile_error: 'Compilation error',
      runtime_error: 'Runtime error',
      time_limit_exceeded: 'Time limit exceeded',
      memory_limit_exceeded: 'Memory limit exceeded',
      output_limit_exceeded: 'Output limit exceeded',
      error: 'Evaluator error',
    })[status] || status || 'Result';
  }

  function playerName(slot) {
    const player = (game.state?.players || []).find((row) => Number(row.slot) === Number(slot));
    return player?.name || `Player ${slot}`;
  }

  function captureNames() {
    game.setup.names = game.setup.names.map((value, index) => {
      const input = document.getElementById(`game-player-name-${index + 1}`);
      return input ? input.value : value;
    });
  }

  function loadDefaults() {
    if (!game.setup.names[0]) game.setup.names[0] = state.user?.username || 'Player 1';
    for (let i = 1; i < 4; i += 1) {
      if (!game.setup.names[i]) game.setup.names[i] = `Player ${i + 1}`;
    }
  }

  /* ------------------------------- entry view ---------------------------- */

  async function view(token) {
    if (!requireAuth()) return;
    title('Programming Game Arena');
    game.viewToken = token;
    app.innerHTML = `<div class="view game-view"><div class="game-loading"><span class="spinner"></span> Loading the Game Arena...</div></div>`;
    let meta;
    let stats;
    let dailyPreview = null;
    try {
      [meta, stats] = await Promise.all([gameApi('/meta'), gameApi('/stats')]);
      try { dailyPreview = await api('/daily/today'); } catch (_) { dailyPreview = null; }
    } catch (err) {
      if (token !== state.routeToken) return;
      renderPageError(err);
      return;
    }
    if (token !== state.routeToken) return;
    game.meta = meta;
    game.stats = stats;
    game.daily.preview = dailyPreview;
    loadDefaults();

    const params = new URLSearchParams(location.search);
    if (['solo', 'local'].includes(params.get('mode'))) game.setup.mode = params.get('mode');
    if (['2', '3', '4'].includes(params.get('players'))) game.setup.players = Number(params.get('players'));
    if (['mixed', 'mcq', 'program', 'debug', 'logic'].includes(params.get('category'))) game.setup.category = params.get('category');
    if (['java', 'python', 'c', 'cpp', 'mixed'].includes(params.get('language'))) game.setup.language = params.get('language');
    if (['1', '2', '3'].includes(params.get('difficulty'))) game.setup.difficulty = Number(params.get('difficulty'));

    renderSetup();
  }

  function renderPageError(err) {
    title('Game Arena unavailable');
    app.innerHTML = `<div class="view game-view"><section class="panel game-error-panel">
      <span class="eyebrow">Game Arena</span>
      <h1>Could not load the Arena</h1>
      <p class="sub">${esc(err?.message || 'The server did not respond.')}</p>
      <div class="row"><a class="btn btn-primary" href="/arena" data-link>Try again</a><a class="btn btn-ghost" href="/dashboard" data-link>Dashboard</a></div>
    </section></div>`;
  }

  function renderSetup() {
    const meta = game.meta;
    const stats = game.stats || {};
    const setup = game.setup;
    const totals = new Map((meta.categoryTotals || []).map((row) => [row.id, row.total]));
    const categories = meta.categories || [];
    const languages = [...(meta.languages || []), { id: 'mixed', name: 'Mixed' }];
    const active = meta.activeSession;
    const best = stats.bestScore || 0;
    const maxScore = meta.maxScore || 100;
    const earned = (stats.achievements || []).filter((item) => item.earned).length;
    const totalAchievements = (stats.achievements || []).length;

    const categoryCards = categories.map((category) => {
      const total = totals.get(category.id);
      const count = category.id === 'mixed' ? meta.catalogue : total;
      return `<button type="button" class="game-category-card ${setup.category === category.id ? 'selected' : ''}" data-game-category="${esc(category.id)}" aria-pressed="${setup.category === category.id}">
        <span class="game-category-icon">${esc(categoryIcon(category.id))}</span>
        <span class="game-category-copy"><strong>${esc(category.name)}</strong><span>${esc(category.description)}</span></span>
        <span class="game-category-count">${count == null ? 'All' : Number(count).toLocaleString()} Qs</span>
      </button>`;
    }).join('');

    const playerInputs = setup.mode === 'local'
      ? Array.from({ length: setup.players }, (_, index) => `<label class="game-player-input">
          <span>Player ${index + 1}${index === 0 ? ' (you)' : ''}</span>
          <input class="input" id="game-player-name-${index + 1}" maxlength="24" value="${esc(setup.names[index] || `Player ${index + 1}`)}" autocomplete="off">
        </label>`).join('')
      : `<div class="game-solo-note"><span class="game-solo-avatar">${esc(initials(state.user?.username || 'You'))}</span><div><strong>Playing as ${esc(state.user?.username || 'you')}</strong><span>One player, five questions, saved to your account.</span></div></div>`;

    app.innerHTML = `<div class="view game-view">
      <div class="game-topline">
        <div class="crumb"><a href="/" data-link>Home</a><span>/</span><span>Game Arena</span></div>
        <div class="game-topline-actions">
          ${audioControls()}
          <a class="btn btn-ghost btn-sm" href="/arena?online=1" data-link>Online room Arena</a>
        </div>
      </div>

      <section class="game-hero">
        <div class="game-hero-copy">
          <span class="eyebrow"><span class="dot"></span> Solo and local pass-and-play</span>
          <h1>Programming Game Arena</h1>
          <p class="lead">Five short rounds built from verified questions. Choose one category or mix all four, pick a language and level, and play alone or pass the device between two to four friends. The mix is a bridge from programming fundamentals to beginner DSA, not a competitive-programming ladder.</p>
          <div class="game-hero-facts">
            <div><strong>${Number(meta.catalogue || 0).toLocaleString()}</strong><span>verified questions</span></div>
            <div><strong>5</strong><span>rounds per game</span></div>
            <div><strong>${meta.pointsPerQuestion || 20}</strong><span>points per question</span></div>
            <div><strong>4</strong><span>languages</span></div>
          </div>
          ${active ? `<a class="game-resume" href="/arena/game/${encodeURIComponent(active.id)}" data-link>
            <span class="game-resume-dot"></span>
            <span><strong>Resume your game</strong><span>${esc(categoryName(active.category))} · ${esc(languageName(active.language))} · started ${timeAgo(active.created_at)}</span></span>
            <span class="arrow">→</span>
          </a>` : ''}
        </div>
        <aside class="panel game-record">
          <div class="game-record-head"><span class="eyebrow">Your record</span><span class="badge badge-green">${earned}/${totalAchievements} achievements</span></div>
          <div class="game-record-main"><strong>${Number(best).toLocaleString()}</strong><span>best score / ${maxScore}</span></div>
          <div class="game-record-grid">
            <div><strong>${Number(stats.games || 0)}</strong><span>games completed</span></div>
            <div><strong>${Number(stats.accuracy || 0)}%</strong><span>accuracy</span></div>
            <div><strong>${Number(stats.questionsPlayed || 0)}</strong><span>questions played</span></div>
            <div><strong>${Number(stats.currentStreak || 0)}</strong><span>game streak</span></div>
          </div>
          <p class="game-record-note">Only finished games are counted. Abandoned games are not saved as results.</p>
        </aside>
      </section>

      ${dailyPreviewHtml(game.daily.preview)}

      <div class="game-layout">
        <section class="panel game-setup">
          <div class="game-section-head">
            <div><h2>Start a game</h2><p class="panel-sub">Every game is saved to your account and uses your own question rotation.</p></div>
            <span class="badge badge-green">${setup.mode === 'local' ? `${setup.players} players` : 'Solo'}</span>
          </div>

          <div class="game-field">
            <span class="game-field-label">Mode</span>
            <div class="game-seg" role="group" aria-label="Game mode">
              <button type="button" class="${setup.mode === 'solo' ? 'active' : ''}" data-game-mode="solo">Solo</button>
              <button type="button" class="${setup.mode === 'local' ? 'active' : ''}" data-game-mode="local">Local multiplayer</button>
            </div>
            <p class="game-field-note">${setup.mode === 'local' ? 'Pass-and-play on this device. This is not online multiplayer.' : 'One player on this account.'}</p>
          </div>

          <div class="game-field" id="game-players-config">
            ${setup.mode === 'local' ? `<div class="game-field-row"><span class="game-field-label">Players</span><div class="game-seg game-seg-small" role="group" aria-label="Number of players">
              ${[2, 3, 4].map((count) => `<button type="button" class="${setup.players === count ? 'active' : ''}" data-game-count="${count}">${count}</button>`).join('')}
            </div></div>` : ''}
            <div class="game-player-inputs ${setup.mode === 'local' ? '' : 'single'}">${playerInputs}</div>
          </div>

          <div class="game-field">
            <span class="game-field-label">Category</span>
            <div class="game-category-grid">${categoryCards}</div>
            <p class="game-field-note">A category game uses only that category. Mixed uses one question from each category, then one extra.</p>
          </div>

          <div class="game-field game-two-col">
            <div>
              <span class="game-field-label">Language</span>
              <div class="game-chip-row">
                ${languages.map((language) => `<button type="button" class="game-chip ${setup.language === language.id ? 'active' : ''}" data-game-language="${esc(language.id)}">${esc(language.name)}</button>`).join('')}
              </div>
            </div>
            <div>
              <span class="game-field-label">Difficulty</span>
              <div class="game-chip-row">
                ${(meta.levels || []).map((level) => `<button type="button" class="game-chip ${setup.difficulty === Number(level.id) ? 'active' : ''}" data-game-difficulty="${level.id}" title="${esc(level.hint || '')}">${esc(level.label)}</button>`).join('')}
              </div>
            </div>
          </div>

          <div class="game-start-row">
            <button class="btn btn-primary btn-lg" id="game-start">Start game</button>
            <span class="game-field-note" id="game-start-note">${esc(modeName(setup.mode))} · ${esc(categoryName(setup.category))} · ${esc(languageName(setup.language))} · ${esc(levelName(setup.difficulty))}</span>
          </div>
        </section>

        <aside class="game-side">
          <section class="panel">
            <h2>How a game works</h2>
            <ol class="game-steps">
              <li><span>1</span><div><strong>Answer in turn</strong><p>In local games, every player answers the same question before the next round.</p></div></li>
              <li><span>2</span><div><strong>Server checks it</strong><p>Choice answers and code tests are graded on the server. Code can earn partial credit.</p></div></li>
              <li><span>3</span><div><strong>See the ranking</strong><p>Final scores, accuracy, category performance and explanations are saved.</p></div></li>
            </ol>
            <div class="game-note-box"><strong>Rotation</strong><span>Unseen questions come first. When a filtered pool is exhausted, the least-recently-played verified questions return and the game says so.</span></div>
          </section>
          <section class="panel game-online-card">
            <span class="game-online-icon">◎</span>
            <h2>Want online rooms?</h2>
            <p>The original shared-timer Arena still runs in separate online rooms with a room code. It is a different experience from local pass-and-play.</p>
            <div class="game-online-stats"><span>${Number(stats.online?.games || 0)} online games</span><span>Best ${Number(stats.online?.bestScore || 0)}</span></div>
            <a class="btn btn-ghost btn-block" href="/arena?online=1" data-link>Open online Arena</a>
          </section>
        </aside>
      </div>

      ${renderStatsSection(stats, meta)}
    </div>`;

    wireSetup();
    if (window.PLT_Audio) {
      window.PLT_Audio.wireControls(app);
      window.PLT_Audio.startMusic();
    }
  }

  function dailyPreviewHtml(data) {
    if (!data || !data.challenge) return '';
    const challenge = data.challenge;
    const done = Boolean(data.completed);
    const inProgress = Boolean(data.started && !data.completed);
    const streak = Number(data.streak || 0);
    const top = (data.leaderboard || []).slice(0, 3);
    const action = done ? 'View your result' : inProgress ? 'Continue challenge' : "Play today's challenge";
    const label = inProgress
      ? `${Number(data.progress?.answered || 0)} of ${Number(challenge.totalQuestions || 5)} answered`
      : done
        ? `${Number(data.result?.score || data.participation?.score || 0)} / ${Number(challenge.maxScore || 100)} points`
        : 'Five questions · 100 points · one attempt';
    const board = top.length
      ? `<div class="daily-preview-board">${top.map((row) => `<div class="daily-preview-board-row ${row.you ? 'you' : ''}">
          <span class="daily-preview-rank">${row.rank}</span>
          <span>${esc(row.username)}</span>
          <strong>${Number(row.score)}</strong>
        </div>`).join('')}</div>`
      : `<div class="daily-preview-board-empty">Be the first on today's board.</div>`;

    return `<section class="panel daily-preview">
      <div class="daily-preview-main">
        <span class="daily-badge"><span class="dot"></span> Daily</span>
        <div class="daily-preview-copy">
          <h2>${done ? "Today's challenge is complete" : inProgress ? "Continue today's Daily Challenge" : "Today's Daily Challenge"}</h2>
          <p>${esc(challenge.label || data.date)} · ${esc(label)}${streak ? ` · ${streak}-day streak` : ''}</p>
        </div>
        <div class="daily-preview-actions">
          <a class="btn ${done ? 'btn-ghost' : 'btn-primary'}" href="/arena/daily" data-link>${action}</a>
          <a class="btn btn-ghost btn-sm" href="/arena/daily/history" data-link>History</a>
        </div>
      </div>
      ${board}
    </section>`;
  }

  function renderStatsSection(stats, meta) {
    const achievements = stats.achievements || [];
    const recent = stats.recent || [];
    const byCategory = stats.byCategory || [];
    const byLanguage = stats.byLanguage || [];
    const hasGames = Number(stats.games || 0) > 0;

    const achievementHtml = achievements.length
      ? achievements.map((item) => `<div class="game-achievement ${item.earned ? 'earned' : 'locked'}">
          <span class="game-achievement-icon">${esc(item.icon || '◆')}</span>
          <div><strong>${esc(item.title)}</strong><span>${esc(item.description)}</span>
            <div class="game-achievement-progress"><div class="progress-track"><div class="progress-fill" style="width:${Math.min(100, Math.round((Number(item.progress) / Math.max(1, Number(item.target))) * 100))}%"></div></div><em>${Number(item.progress)}/${Number(item.target)}</em></div>
          </div>
        </div>`).join('')
      : `<div class="empty">Achievements appear after your first finished game.</div>`;

    const recentHtml = recent.length
      ? recent.map((row) => `<a class="game-recent-row" href="/arena/game/${encodeURIComponent(row.sessionId)}" data-link>
          <span class="game-recent-icon ${row.winner ? 'winner' : ''}">${row.winner ? '★' : '▸'}</span>
          <span class="game-recent-main"><strong>${esc(row.categoryName)}</strong><span>${esc(modeName(row.mode))} · ${esc(row.languageName)} · ${esc(row.difficultyLabel)} · ${row.players} player${row.players === 1 ? '' : 's'}</span></span>
          <span class="game-recent-score"><strong>${Number(row.score)}</strong><span>${row.percent}% · ${row.accuracy}% accuracy</span></span>
          <span class="game-recent-date">${timeAgo(row.finishedAt || row.createdAt)}</span>
        </a>`).join('')
      : `<div class="empty">No finished games yet. Start one above; your results will appear here.</div>`;

    const categoryHtml = byCategory.length
      ? byCategory.map((row) => `<div class="game-performance-row">
          <div class="game-performance-label"><strong>${esc(row.categoryName)}</strong><span>${row.correct}/${row.answered} correct · ${row.games} game${row.games === 1 ? '' : 's'}</span></div>
          <div class="progress-track"><div class="progress-fill" style="width:${row.accuracy}%"></div></div>
          <span class="game-performance-pct">${row.accuracy}%</span>
        </div>`).join('')
      : `<div class="empty">Category accuracy is calculated from finished games only.</div>`;

    const languageHtml = byLanguage.length
      ? byLanguage.map((row) => `<span class="game-language-pill">${esc(row.languageName)} <strong>${row.accuracy}%</strong><span>${row.games}g</span></span>`).join('')
      : '';

    return `<section class="game-stats">
      <div class="game-section-head">
        <div><h2>Your Arena statistics</h2><p class="panel-sub">Calculated from saved, finished games on this account.</p></div>
        ${hasGames ? `<span class="badge badge-green">${Number(stats.games)} finished</span>` : `<span class="badge badge-neutral">No games yet</span>`}
      </div>
      <div class="game-stat-grid">
        <div class="game-stat-card"><span>Best score</span><strong>${Number(stats.bestScore || 0)}</strong><em>of ${meta.maxScore || 100}</em></div>
        <div class="game-stat-card"><span>Average score</span><strong>${Number(stats.averageScore || 0)}</strong><em>per game</em></div>
        <div class="game-stat-card"><span>Accuracy</span><strong>${Number(stats.accuracy || 0)}%</strong><em>${Number(stats.correctAnswers || 0)} correct</em></div>
        <div class="game-stat-card"><span>Questions played</span><strong>${Number(stats.questionsPlayed || 0)}</strong><em>${Number(stats.answeredQuestions || 0)} answered</em></div>
      </div>
      <div class="game-stats-grid">
        <section class="panel">
          <div class="between"><h3>Achievements</h3><span class="tiny muted">${achievements.filter((item) => item.earned).length}/${achievements.length} earned</span></div>
          <div class="game-achievement-grid">${achievementHtml}</div>
        </section>
        <section class="panel">
          <div class="between"><h3>Category performance</h3><span class="tiny muted">Your slot only</span></div>
          <div class="game-performance">${categoryHtml}</div>
          ${languageHtml ? `<div class="game-language-row">${languageHtml}</div>` : ''}
        </section>
      </div>
      <section class="panel">
        <div class="between"><h3>Recent games</h3><span class="tiny muted">${recent.length ? `${recent.length} most recent` : 'Nothing saved yet'}</span></div>
        <div class="game-recent-list">${recentHtml}</div>
      </section>
    </section>`;
  }

  function wireSetup() {
    const saveAndRender = () => {
      captureNames();
      renderSetup();
    };

    app.querySelectorAll('[data-game-mode]').forEach((button) => {
      button.addEventListener('click', () => {
        game.setup.mode = button.dataset.gameMode;
        saveAndRender();
      });
    });
    app.querySelectorAll('[data-game-count]').forEach((button) => {
      button.addEventListener('click', () => {
        game.setup.players = Number(button.dataset.gameCount);
        saveAndRender();
      });
    });
    app.querySelectorAll('[data-game-category]').forEach((button) => {
      button.addEventListener('click', () => {
        game.setup.category = button.dataset.gameCategory;
        saveAndRender();
      });
    });
    app.querySelectorAll('[data-game-language]').forEach((button) => {
      button.addEventListener('click', () => {
        game.setup.language = button.dataset.gameLanguage;
        saveAndRender();
      });
    });
    app.querySelectorAll('[data-game-difficulty]').forEach((button) => {
      button.addEventListener('click', () => {
        game.setup.difficulty = Number(button.dataset.gameDifficulty);
        saveAndRender();
      });
    });
    const start = document.getElementById('game-start');
    if (start) start.addEventListener('click', startGame);
  }

  async function startGame() {
    captureNames();
    playAudio('start');
    const setup = game.setup;
    const body = {
      mode: setup.mode,
      category: setup.category,
      language: setup.language,
      difficulty: setup.difficulty,
    };
    if (setup.mode === 'local') {
      const count = Number(setup.players);
      const names = setup.names.slice(0, count).map((value, index) => String(value || '').trim() || `Player ${index + 1}`);
      if (new Set(names.map((value) => value.toLowerCase())).size !== names.length) {
        toast('Give every player a different name.', 'err');
        return;
      }
      body.players = names;
    }
    const button = document.getElementById('game-start');
    if (button) {
      button.disabled = true;
      button.textContent = 'Preparing questions...';
    }
    try {
      const created = await gameApi('/sessions', { method: 'POST', body });
      navigate(`/arena/game/${encodeURIComponent(created.sessionId)}`);
    } catch (err) {
      safeToast(err);
      if (button) {
        button.disabled = false;
        button.textContent = 'Start game';
      }
    }
  }

  /* ------------------------------- game view ----------------------------- */

  async function gameView(sessionId, token) {
    if (!requireAuth()) return;
    title('Programming Game Arena');
    game.viewToken = token;
    game.sessionId = sessionId;
    game.state = null;
    game.selected = null;
    game.runResult = null;
    game.drafts = {};
    game.showFinalFeedback = false;
    app.innerHTML = `<div class="view game-view"><div class="game-loading"><span class="spinner"></span> Loading your game...</div></div>`;
    await loadState(token);
  }

  async function loadState(token) {
    try {
      const data = await gameApi(`/sessions/${encodeURIComponent(game.sessionId)}`);
      if (token !== state.routeToken) return;
      applyState(data);
      renderGame();
    } catch (err) {
      if (token !== state.routeToken) return;
      renderGameError(err);
    }
  }

  function applyState(data) {
    game.state = data;
    game.clockOffset = Number(data.session?.serverNow || Date.now()) - Date.now();
  }

  function renderGameError(err) {
    title('Game not available');
    app.innerHTML = `<div class="view game-view"><section class="panel game-error-panel">
      <span class="eyebrow">Game Arena</span>
      <h1>Could not open this game</h1>
      <p class="sub">${esc(err?.message || 'The game may have been removed or belongs to another account.')}</p>
      <div class="row"><a class="btn btn-primary" href="/arena" data-link>Back to the Arena</a><a class="btn btn-ghost" href="/dashboard" data-link>Dashboard</a></div>
    </section></div>`;
  }

  function renderGame() {
    const data = game.state;
    if (!data) return;
    if (data.session.status === 'abandoned') {
      stopClock();
      renderAbandoned();
      return;
    }
    if (data.session.status === 'finished' && !(game.showFinalFeedback && data.lastAnswer)) {
      stopClock();
      renderResults();
      return;
    }
    app.innerHTML = playHtml(data);
    wirePlay(data);
    if (data.question?.key && data.question.key !== game.lastQuestionKey) {
      game.lastQuestionKey = data.question.key;
      playAudio('question');
    }
    if (window.PLT_Audio) window.PLT_Audio.startMusic();
    if (data.session.status === 'active' && data.session.phase === 'answering') {
      startClock();
      if (data.question?.type === 'code') mountEditor(data.question);
    } else {
      stopClock();
    }
  }

  function playHtml(data) {
    const session = data.session;
    const question = data.question;
    const feedback = data.lastAnswer;
    const answered = session.phase === 'feedback';
    const isLocal = session.mode === 'local';
    const round = data.progress?.round || session.currentRound;
    const totalQuestions = data.progress?.totalQuestions || session.totalQuestions;
    const turn = data.turn;
    const feedbackOk = feedback ? ['correct', 'accepted'].includes(feedback.status) : false;
    const isLast = Number(round) >= Number(totalQuestions);

    const players = (data.players || []).map((player) => `<div class="game-player-card ${player.current ? 'current' : ''} ${Number(player.slot) === 1 && !isLocal ? 'you' : ''}">
      <span class="game-player-avatar">${esc(initials(player.name))}</span>
      <div class="game-player-copy"><strong>${esc(player.name)}${Number(player.slot) === 1 && !isLocal ? ' <em>you</em>' : ''}</strong><span>${player.correctCount}/${player.answeredCount} correct</span></div>
      <div class="game-player-score"><strong>${Number(player.score)}</strong><span>pts</span></div>
      ${player.current ? '<span class="game-turn-marker">playing</span>' : ''}
    </div>`).join('');

    return `<div class="view view-wide game-view game-play-view">
      <div class="game-topline">
        <div class="crumb"><a href="/arena" data-link>Game Arena</a><span>/</span><span>${esc(categoryName(session.category))}</span></div>
        <div class="game-topline-actions">
          ${audioControls()}
          <button class="btn btn-ghost btn-sm" id="game-exit">${session.status === 'active' ? 'Leave game' : 'Back to Arena'}</button>
        </div>
      </div>

      <header class="game-play-head">
        <div>
          <h1>Programming Game Arena</h1>
          <div class="game-play-meta">
            <span class="badge badge-green">${esc(session.categoryName)}</span>
            <span class="badge badge-neutral">${esc(session.languageName)}</span>
            <span class="badge badge-neutral">${esc(session.difficultyLabel)}</span>
            <span class="badge badge-neutral">${esc(modeName(session.mode))}</span>
            <span class="badge badge-neutral">${data.players.length} player${data.players.length === 1 ? '' : 's'}</span>
          </div>
        </div>
        <div class="game-head-stats">
          <div class="game-clock-box"><span>Turn time</span><strong id="game-clock">${formatDuration(elapsedTurnMs())}</strong></div>
          <div class="game-clock-box"><span>Round</span><strong>${round} / ${totalQuestions}</strong></div>
        </div>
      </header>

      <div class="game-player-strip">${players}</div>

      <div class="game-turn-banner ${isLocal ? 'local' : ''}">
        <div class="game-turn-left"><span class="game-turn-dot"></span><div><strong>${esc(turn?.name || 'Player')}${isLocal ? ' has the device' : ', your turn'}</strong><span>${isLocal ? 'Answer, submit, then pass the device to the next player.' : 'Take your time. The clock is a stopwatch, not a countdown.'}</span></div></div>
        <div class="game-turn-right"><span>Turn ${data.turn?.number || 1} of ${data.turn?.totalTurns || totalQuestions}</span><div class="progress-track"><div class="progress-fill" style="width:${data.progress?.percent || 0}%"></div></div></div>
      </div>

      <div class="game-play-grid">
        <main class="game-main">
          ${answered && feedback ? feedbackHtml(feedback, question, isLast, isLocal) : questionHtml(question, session)}
        </main>
        <aside class="game-play-side">
          <section class="panel game-side-panel">
            <h3>Progress</h3>
            <div class="game-side-stat"><span>Round</span><strong>${round} / ${totalQuestions}</strong></div>
            <div class="game-side-stat"><span>Answers saved</span><strong>${data.progress?.answeredTurns || 0} / ${data.progress?.totalTurns || totalQuestions}</strong></div>
            <div class="game-side-stat"><span>Max score</span><strong>${Number(session.maxScore || 0)}</strong></div>
            <div class="game-side-stat"><span>Scoring</span><strong>20 pts each</strong></div>
            <p class="game-side-note">Code questions can earn partial credit based on how many server-side tests pass.</p>
          </section>
          <section class="panel game-side-panel">
            <h3>Turn order</h3>
            <ol class="game-turn-order">${(data.players || []).map((player) => `<li class="${player.current ? 'current' : ''}"><span>${esc(initials(player.name))}</span><strong>${esc(player.name)}</strong><em>${Number(player.score)} pts</em></li>`).join('')}</ol>
            <p class="game-side-note">${isLocal ? 'Same-device pass-and-play. No account is needed for friends; only this device signs in.' : 'Your answers and score are saved to this account.'}</p>
          </section>
          ${session.rotationNote ? `<section class="panel game-side-panel game-rotation"><h3>Question rotation</h3><p>${esc(session.rotationNote)}</p></section>` : ''}
        </aside>
      </div>
    </div>`;
  }

  function questionHtml(question, session) {
    if (!question) {
      return `<section class="panel game-question"><h2>Question unavailable</h2><p class="sub">The server could not load this round. Exit and start a new game.</p></section>`;
    }
    const choice = question.type === 'choice';
    return `<section class="panel game-question">
      <div class="game-question-head">
        <div class="game-question-badges">
          <span class="badge badge-green">${esc(question.categoryName)}</span>
          <span class="badge badge-neutral">${esc(question.levelLabel)}</span>
          <span class="badge badge-neutral">${choice ? 'Multiple choice' : 'Write code'}</span>
          <span class="badge badge-neutral">${Number(question.points)} pts</span>
        </div>
        <span class="game-round-label">Round ${Number(session.currentRound)}</span>
      </div>
      <h2 class="game-question-title">${esc(question.title)}</h2>
      <p class="game-question-prompt">${esc(question.prompt)}</p>
      ${question.code ? `<pre class="game-code-block"><code>${esc(question.code)}</code></pre>` : ''}
      ${choice ? choiceHtml(question) : codeHtml(question)}
    </section>`;
  }

  function looksLikeCode(text) {
    return /[;{}()=<>]|^\s{2,}\S/m.test(String(text || ''));
  }

  function choiceHtml(question) {
    return `<div class="game-options" role="group" aria-label="Answer options">
      ${(question.options || []).map((option, index) => `<button type="button" class="game-option ${looksLikeCode(option) ? 'mono' : ''}" data-game-choice="${index}">
        <span class="game-option-key">${LETTERS[index] || index + 1}</span>
        <span class="game-option-text">${esc(option)}</span>
        <span class="game-option-mark" aria-hidden="true"></span>
      </button>`).join('')}
    </div>
    <div class="game-submit-row">
      <span class="game-field-note" id="game-choice-note">Choose one option to submit.</span>
      <button class="btn btn-primary" id="game-submit-choice" disabled>Submit answer</button>
    </div>`;
  }

  function codeHtml(question) {
    const examples = (question.examples || []).map((example, index) => `<div class="game-example">
      <span>Example ${index + 1}</span>
      <div><strong>Input</strong><pre>${esc(example.input || '(none)')}</pre></div>
      <div><strong>Output</strong><pre>${esc(example.output || '(none)')}</pre></div>
    </div>`).join('');
    const publicTests = (question.publicTests || []).map((test, index) => `<div class="game-test-row"><span>Sample ${index + 1}</span><code>${esc(test.input || '(none)')}</code><em>→ ${esc(test.expected || '')}</em></div>`).join('');
    return `<div class="game-code-brief">
      ${question.statement ? `<p>${esc(question.statement)}</p>` : ''}
      <div class="game-spec-grid">
        ${question.inputFormat ? `<div><strong>Input</strong><span>${esc(question.inputFormat)}</span></div>` : ''}
        ${question.outputFormat ? `<div><strong>Output</strong><span>${esc(question.outputFormat)}</span></div>` : ''}
      </div>
      ${examples ? `<div class="game-examples">${examples}</div>` : ''}
      ${publicTests ? `<div class="game-public-tests"><strong>Public sample tests</strong>${publicTests}</div>` : ''}
    </div>
    <div class="game-editor-head"><span>Your solution</span><span>${esc(question.languageName)}</span></div>
    <div id="game-editor" class="game-editor" aria-label="Code editor"></div>
    <div class="game-code-actions">
      <button class="btn btn-ghost" id="game-run">Run samples</button>
      <button class="btn btn-primary" id="game-submit-code">Submit for scoring</button>
      <span class="game-field-note" id="game-code-status">Ctrl+Enter runs samples. Ctrl+Shift+Enter submits.</span>
    </div>
    <div id="game-run-output" class="game-run-output" hidden></div>`;
  }

  function feedbackHtml(feedback, question, isLast, isLocal) {
    const ok = ['correct', 'accepted'].includes(feedback.status);
    const points = Number(feedback.points) || 0;
    const maxPoints = Number(question?.points) || 20;
    const correctIndex = feedback.correctIndex;
    const selected = feedback.selected;
    const cases = feedback.cases || [];
    const caseHtml = cases.length ? `<div class="game-case-list">
      ${cases.map((item, index) => `<div class="game-case ${item.pass ? 'pass' : 'fail'}">
        <span class="game-case-mark">${item.pass ? '✓' : '✕'}</span>
        <div><strong>${item.hidden ? 'Hidden test' : `Sample ${index + 1}`}</strong>
          ${item.hidden ? `<span>Input and expected output stay hidden.</span>` : `<span><code>${esc(item.input || '(none)')}</code> → <code>${esc(item.expected || '')}</code></span>`}
        </div>
        <em>${esc(statusLabel(item.status))}</em>
      </div>`).join('')}
    </div>` : '';

    return `<section class="panel game-question game-feedback-panel">
      <div class="game-question-head">
        <div class="game-question-badges">
          <span class="badge badge-green">${esc(question?.categoryName || 'Round')}</span>
          <span class="badge badge-neutral">${esc(question?.levelLabel || '')}</span>
        </div>
        <span class="game-round-label">${isLast ? 'Final round' : 'Answer saved'}</span>
      </div>
      <div class="game-feedback ${ok ? 'ok' : 'bad'}">
        <div class="game-feedback-head">
          <span class="game-feedback-icon">${ok ? '✓' : '✕'}</span>
          <div><strong>${ok ? (feedback.status === 'accepted' ? 'All tests passed' : 'Correct') : 'Not quite'}</strong><span>${esc(feedback.playerName || '')} · ${points} / ${maxPoints} points</span></div>
          <span class="game-feedback-points">+${points}</span>
        </div>
        ${!ok && question?.type === 'choice' && correctIndex != null ? `<div class="game-feedback-answer"><strong>Correct answer:</strong> <span>${esc(question.options?.[correctIndex] || feedback.correctOption || '')}</span></div>` : ''}
        ${feedback.explanation ? `<p class="game-feedback-explanation">${esc(feedback.explanation)}</p>` : ''}
        ${feedback.misconception ? `<p class="game-feedback-trap"><strong>Common trap:</strong> ${esc(feedback.misconception)}</p>` : ''}
        ${feedback.summary ? `<p class="game-feedback-trap"><strong>Evaluator:</strong> ${esc(feedback.summary)}</p>` : ''}
        ${feedback.stderr ? `<pre class="game-feedback-error">${esc(feedback.stderr)}</pre>` : ''}
        ${caseHtml}
        <div class="game-feedback-actions">
          <span class="game-field-note">${isLocal ? 'Pass the device when the next turn starts.' : 'Your answer is saved on the server.'}</span>
          <button class="btn btn-primary" id="game-next">${isLast && game.state?.session.status === 'finished' ? 'View final results' : 'Next turn'}</button>
        </div>
      </div>
    </section>`;
  }

  function wirePlay(data) {
    app.querySelectorAll('[data-game-choice]').forEach((button) => {
      button.addEventListener('click', () => {
        if (data.session.phase !== 'answering') return;
        game.selected = Number(button.dataset.gameChoice);
        app.querySelectorAll('[data-game-choice]').forEach((row) => {
          row.classList.toggle('selected', Number(row.dataset.gameChoice) === game.selected);
        });
        const submit = document.getElementById('game-submit-choice');
        const note = document.getElementById('game-choice-note');
        if (submit) submit.disabled = false;
        if (note) note.textContent = `${LETTERS[game.selected] || game.selected + 1} selected.`;
      });
    });
    const choiceSubmit = document.getElementById('game-submit-choice');
    if (choiceSubmit) {
      choiceSubmit.addEventListener('click', () => {
        if (game.selected == null) return;
        submitAnswer({ answerIndex: game.selected });
      });
    }
    const run = document.getElementById('game-run');
    if (run) run.addEventListener('click', runCode);
    const codeSubmit = document.getElementById('game-submit-code');
    if (codeSubmit) {
      codeSubmit.addEventListener('click', () => {
        const code = getCode();
        if (!code.trim()) {
          toast('Write some code before submitting.', 'err');
          return;
        }
        submitAnswer({ code });
      });
    }
    const next = document.getElementById('game-next');
    if (next) next.addEventListener('click', nextTurn);
    const exit = document.getElementById('game-exit');
    if (exit) exit.addEventListener('click', exitGame);
  }

  async function submitAnswer(payload) {
    if (game.daily.active) return submitDailyAnswer(payload);
    if (game.submitting) return;
    game.submitting = true;
    const choiceButton = document.getElementById('game-submit-choice');
    const codeButton = document.getElementById('game-submit-code');
    const activeButton = payload.answerIndex != null ? choiceButton : codeButton;
    if (activeButton) {
      activeButton.disabled = true;
      activeButton.textContent = 'Checking on the server...';
    }
    if (payload.code != null) game.drafts[game.state?.question?.key] = payload.code;
    try {
      const result = await gameApi(`/sessions/${encodeURIComponent(game.sessionId)}/answer`, {
        method: 'POST',
        body: payload,
      });
      applyState(result.state);
      game.selected = null;
      game.runResult = null;
      game.showFinalFeedback = result.state.session.status === 'finished';
      game.submitting = false;
      renderGame();
      if (result.answer) playAudio(['correct', 'accepted'].includes(result.answer.status) ? 'correct' : 'incorrect');
      if (result.state.session.status === 'finished') toast('Game complete. Final results are ready.');
      else toast(result.answer && ['correct', 'accepted'].includes(result.answer.status) ? 'Correct — points added.' : 'Answer saved.');
    } catch (err) {
      game.submitting = false;
      safeToast(err);
      if (activeButton) {
        activeButton.disabled = false;
        activeButton.textContent = payload.answerIndex != null ? 'Submit answer' : 'Submit for scoring';
      }
    }
  }

  async function nextTurn() {
    if (game.submitting) return;
    // The final answer already finished the session on the server. The button
    // then means "show the results", not "advance another turn".
    if (game.state?.session?.status === 'finished') {
      game.showFinalFeedback = false;
      renderGame();
      return;
    }
    game.submitting = true;
    const button = document.getElementById('game-next');
    if (button) {
      button.disabled = true;
      button.textContent = 'Loading next turn...';
    }
    game.showFinalFeedback = false;
    try {
      const result = await gameApi(`/sessions/${encodeURIComponent(game.sessionId)}/next`, { method: 'POST' });
      applyState(result.state);
      game.selected = null;
      game.runResult = null;
      game.submitting = false;
      renderGame();
    } catch (err) {
      game.submitting = false;
      safeToast(err);
      if (button) {
        button.disabled = false;
        button.textContent = 'Next turn';
      }
    }
  }

  async function exitGame() {
    const session = game.state?.session;
    if (session?.status === 'active') {
      if (!window.confirm('Leave this game? It will be marked abandoned and will not count as a finished result.')) return;
      try {
        await gameApi(`/sessions/${encodeURIComponent(game.sessionId)}/abandon`, { method: 'POST' });
      } catch (err) {
        safeToast(err);
        return;
      }
    }
    navigate('/arena');
  }

  /* ------------------------------- editor -------------------------------- */

  function getCode() {
    if (game.editor) return game.editor.getValue();
    const fallback = document.getElementById('game-code-fallback');
    if (fallback) return fallback.value;
    const question = currentQuestion();
    return question ? (game.drafts[question.key] ?? question.starterCode ?? '') : '';
  }

  async function mountEditor(question) {
    const host = document.getElementById('game-editor');
    if (!host) return;
    const token = game.viewToken;
    try {
      await ensureMonaco();
    } catch (_) {
      mountFallbackEditor(host, question);
      return;
    }
    if (token !== state.routeToken || !document.body.contains(host)) return;
    defineIdeTheme(window.monaco);
    if (game.editor) {
      try { game.editor.dispose(); } catch (_) { /* already gone */ }
    }
    game.editor = window.monaco.editor.create(host, {
      value: game.drafts[question.key] ?? question.starterCode ?? '',
      language: MONACO_LANGUAGE[question.language] || 'plaintext',
      theme: 'plt-dark',
      automaticLayout: true,
      minimap: { enabled: false },
      fontFamily: '"JetBrains Mono", "Cascadia Code", Consolas, monospace',
      fontSize: 14,
      lineHeight: 22,
      tabSize: 4,
      insertSpaces: true,
      scrollBeyondLastLine: false,
      renderLineHighlight: 'line',
      padding: { top: 12, bottom: 12 },
      wordWrap: 'on',
      ariaLabel: 'Code editor for this round',
    });
    game.editorQuestionKey = question.key;
    game.editor.onDidChangeModelContent(() => {
      game.drafts[question.key] = game.editor.getValue();
    });
    game.editor.addCommand(window.monaco.KeyMod.CtrlCmd | window.monaco.KeyCode.Enter, () => runCode());
    game.editor.addCommand(window.monaco.KeyMod.CtrlCmd | window.monaco.KeyMod.Shift | window.monaco.KeyCode.Enter, () => {
      const code = getCode();
      if (code.trim()) submitAnswer({ code });
    });
    game.editor.focus();
  }

  function mountFallbackEditor(host, question) {
    host.innerHTML = `<textarea id="game-code-fallback" class="game-code-fallback" spellcheck="false" aria-label="Code editor">${esc(game.drafts[question.key] ?? question.starterCode ?? '')}</textarea>`;
    const textarea = document.getElementById('game-code-fallback');
    if (textarea) {
      textarea.addEventListener('input', () => { game.drafts[question.key] = textarea.value; });
      textarea.addEventListener('keydown', (event) => {
        if (event.ctrlKey && event.key === 'Enter') {
          event.preventDefault();
          if (event.shiftKey) {
            const code = textarea.value;
            if (code.trim()) submitAnswer({ code });
          } else {
            runCode();
          }
        }
      });
      textarea.focus();
    }
  }

  async function runCode() {
    if (game.running || game.submitting) return;
    const code = getCode();
    if (!code.trim()) {
      toast('Write some code before running samples.', 'err');
      return;
    }
    game.running = true;
    const question = currentQuestion();
    if (question) game.drafts[question.key] = code;
    const button = document.getElementById('game-run');
    const status = document.getElementById('game-code-status');
    if (button) {
      button.disabled = true;
      button.textContent = 'Running samples...';
    }
    if (status) status.textContent = 'Running public sample tests on the server...';
    try {
      const result = game.daily.active
        ? await api('/daily/run', { method: 'POST', body: { code } })
        : await gameApi(`/sessions/${encodeURIComponent(game.sessionId)}/run`, {
          method: 'POST',
          body: { code },
        });
      game.running = false;
      if (button) {
        button.disabled = false;
        button.textContent = 'Run samples';
      }
      if (status) status.textContent = 'Samples run. Submit when you are ready for full scoring.';
      renderRunOutput(result);
    } catch (err) {
      game.running = false;
      safeToast(err);
      if (button) {
        button.disabled = false;
        button.textContent = 'Run samples';
      }
      if (status) status.textContent = 'Sample run failed. Nothing was submitted.';
    }
  }

  function renderRunOutput(result) {
    const box = document.getElementById('game-run-output');
    if (!box) return;
    const cases = result.cases || [];
    box.hidden = false;
    box.innerHTML = `<div class="game-run-head"><strong>${result.passed} / ${result.total} sample tests passed</strong><span>${formatMs(result.durationMs)} · ${esc(statusLabel(result.status))}</span></div>
      ${result.summary ? `<p class="game-field-note">${esc(result.summary)}</p>` : ''}
      ${result.stderr ? `<pre class="game-feedback-error">${esc(result.stderr)}</pre>` : ''}
      <div class="game-case-list">${cases.map((item, index) => `<div class="game-case ${item.pass ? 'pass' : 'fail'}">
        <span class="game-case-mark">${item.pass ? '✓' : '✕'}</span>
        <div><strong>Sample ${index + 1}</strong><span><code>${esc(item.input || '(none)')}</code> → <code>${esc(item.expected || '')}</code></span></div>
        <em>${esc(statusLabel(item.status))}</em>
      </div>`).join('')}</div>`;
  }

  /* ------------------------------- results ------------------------------- */

  function renderResults() {
    const data = game.state;
    const result = data.result;
    if (!result) {
      renderGameError(new Error('The result for this game is not available.'));
      return;
    }
    const session = data.session;
    const solo = session.mode === 'solo';
    const winners = result.winners || [];
    const top = result.leaderboard?.[0];
    const youWon = Boolean(top?.you);
    const duration = formatDuration(result.durationMs);
    const accuracy = result.leaderboard?.length
      ? Math.round(result.leaderboard.reduce((sum, row) => sum + Number(row.accuracy || 0), 0) / result.leaderboard.length)
      : 0;

    const board = (result.leaderboard || []).map((row) => `<div class="game-rank-row ${row.you ? 'you' : ''} ${row.winner ? 'winner' : ''}">
      <span class="game-rank">${row.rank}</span>
      <span class="game-rank-avatar">${esc(initials(row.name))}</span>
      <div class="game-rank-name"><strong>${esc(row.name)}${row.you ? ' <em>you</em>' : ''}</strong><span>${row.correctCount}/${row.answeredCount} correct · ${row.accuracy}% accuracy · ${formatMs(row.timeMs)}</span></div>
      <strong class="game-rank-score">${Number(row.score)}<em>/${result.maxScore}</em></strong>
      ${row.winner ? '<span class="game-rank-crown">★</span>' : ''}
    </div>`).join('');

    const categoryBars = (result.byCategory || []).map((row) => `<div class="game-performance-row">
      <div class="game-performance-label"><strong>${esc(row.categoryName)}</strong><span>${row.correct}/${row.answered} correct</span></div>
      <div class="progress-track"><div class="progress-fill" style="width:${row.accuracy}%"></div></div>
      <span class="game-performance-pct">${row.accuracy}%</span>
    </div>`).join('');

    const playerBreakdown = !solo && (result.playerBreakdown || []).length
      ? `<section class="panel game-result-breakdown"><h3>Player breakdown</h3><div class="game-breakdown-grid">${result.playerBreakdown.map((player) => `<div class="game-breakdown-card">
          <div class="between"><strong>${esc(player.name)}</strong><span>${Number(player.score)} pts</span></div>
          ${player.byCategory.map((row) => `<div class="game-breakdown-row"><span>${esc(row.categoryName)}</span><div class="progress-track"><div class="progress-fill" style="width:${row.accuracy}%"></div></div><em>${row.accuracy}%</em></div>`).join('') || '<p class="game-field-note">No answers saved.</p>'}
        </div>`).join('')}</div></section>`
      : '';

    const reviews = (result.reviews || []).map((review) => `<details class="game-review">
      <summary>
        <span class="game-review-round">R${review.round}</span>
        <span class="game-review-title"><strong>${esc(review.question?.title || `Round ${review.round}`)}</strong><span>${esc(review.categoryName)} · ${esc(review.languageName)} · ${esc(levelName(review.level))}</span></span>
        <span class="game-review-points">${review.players.reduce((sum, player) => sum + Number(player.points || 0), 0)} pts</span>
      </summary>
      <div class="game-review-body">
        <p>${esc(review.question?.prompt || '')}</p>
        ${review.correctOption ? `<div class="game-feedback-answer"><strong>Correct answer:</strong> <span>${esc(review.correctOption)}</span></div>` : ''}
        ${review.explanation ? `<p class="game-feedback-explanation">${esc(review.explanation)}</p>` : ''}
        ${review.reference ? `<div class="game-review-reference"><strong>Reference solution</strong><pre><code>${esc(review.reference)}</code></pre></div>` : ''}
        ${review.publicTests?.length ? `<div class="game-public-tests"><strong>Public sample tests</strong>${review.publicTests.map((test, index) => `<div class="game-test-row"><span>Sample ${index + 1}</span><code>${esc(test.input || '(none)')}</code><em>→ ${esc(test.expected || '')}</em></div>`).join('')}</div>` : ''}
        <div class="game-review-players">${(review.players || []).map((player) => `<div class="game-review-player ${['correct', 'accepted'].includes(player.status) ? 'ok' : 'bad'}">
          <span>${esc(initials(player.name))}</span><strong>${esc(player.name)}</strong><em>${esc(statusLabel(player.status))}</em><b>${Number(player.points)} pts</b>
          ${player.total != null ? `<small>${player.passed}/${player.total} tests</small>` : ''}
        </div>`).join('')}</div>
      </div>
    </details>`).join('');

    const practise = (result.practise || []).filter((item) => item.href);
    const practiseHtml = practise.length
      ? `<section class="panel game-practise"><div><h3>Practice the misses</h3><p class="panel-sub">Questions from this game that at least one player missed. Open the trainer version to work through it again.</p></div><div class="game-practise-list">${practise.map((item) => `<a class="game-practise-row" href="${esc(item.href)}" data-link><span>${esc(categoryIcon(item.category))}</span><div><strong>${esc(item.title)}</strong><span>${esc(item.categoryName)} · ${esc(levelName(item.level))}</span></div><span class="arrow">→</span></a>`).join('')}</div></section>`
      : '';

    const winnerText = solo
      ? (result.leaderboard?.[0]?.accuracy >= 80 ? 'Strong run.' : 'Run complete.')
      : (result.tie ? 'It is a tie.' : `${winners.join(' & ')} ${winners.length > 1 ? 'share' : 'takes'} the win.`);

    app.innerHTML = `<div class="view game-view game-results-view">
      <div class="game-topline">
        <div class="crumb"><a href="/arena" data-link>Game Arena</a><span>/</span><span>Results</span></div>
        <div class="game-topline-actions">
          ${audioControls()}
          <a class="btn btn-ghost btn-sm" href="/arena" data-link>Back to Arena</a>
        </div>
      </div>

      <section class="game-winner-card ${youWon ? 'you-won' : ''}">
        <span class="game-winner-eyebrow">${solo ? 'Game complete' : 'Final ranking'}</span>
        <h1>${solo ? 'Your result' : esc(winnerText)}</h1>
        <p>${esc(session.categoryName)} · ${esc(session.languageName)} · ${esc(session.difficultyLabel)} · ${esc(modeName(session.mode))}</p>
        <div class="game-winner-stats">
          <div><strong>${Number(top?.score || 0)}</strong><span>of ${Number(result.maxScore || 0)} points</span></div>
          <div><strong>${accuracy}%</strong><span>accuracy</span></div>
          <div><strong>${duration}</strong><span>total time</span></div>
          <div><strong>${Number(data.players?.length || 1)}</strong><span>player${Number(data.players?.length || 1) === 1 ? '' : 's'}</span></div>
        </div>
        <div class="game-result-actions">
          <button class="btn btn-primary" id="game-play-again">Play again with fresh questions</button>
          <a class="btn btn-ghost" href="/arena" data-link>Choose another game</a>
        </div>
      </section>

      <div class="game-results-grid">
        <section class="panel">
          <div class="between"><h2>${solo ? 'Score breakdown' : 'Leaderboard'}</h2><span class="badge badge-green">${result.tie ? 'Tie' : (solo ? 'Solo' : 'Winner')}</span></div>
          <div class="game-rank-list">${board}</div>
        </section>
        <section class="panel">
          <div class="between"><h2>Category performance</h2><span class="tiny muted">All players</span></div>
          <div class="game-performance">${categoryBars || '<div class="empty">No category data.</div>'}</div>
          ${session.rotationNote ? `<div class="game-note-box mt-3"><strong>Question rotation</strong><span>${esc(session.rotationNote)}</span></div>` : ''}
        </section>
      </div>

      ${playerBreakdown}
      ${practiseHtml}

      <section class="panel game-review-section">
        <div class="between"><div><h2>Round review</h2><p class="panel-sub">Answers, explanations and reference solutions from this game.</p></div><span class="badge badge-neutral">${(result.reviews || []).length} rounds</span></div>
        <div class="game-review-list">${reviews || '<div class="empty">No review data.</div>'}</div>
      </section>

      <div class="game-result-footer">
        <button class="btn btn-primary" id="game-play-again-bottom">Play again</button>
        <a class="btn btn-ghost" href="/progress" data-link>View all progress</a>
        <a class="btn btn-ghost" href="/arena" data-link>Back to Game Arena</a>
      </div>
    </div>`;

    const again = document.getElementById('game-play-again');
    if (again) again.addEventListener('click', playAgain);
    const againBottom = document.getElementById('game-play-again-bottom');
    if (againBottom) againBottom.addEventListener('click', playAgain);
    if (window.PLT_Audio) window.PLT_Audio.wireControls(app);
    if (game.resultsAudioKey !== session.id) {
      game.resultsAudioKey = session.id;
      playAudio(youWon ? 'winner' : 'result');
    }
  }

  async function playAgain() {
    if (game.submitting) return;
    const session = game.state?.session;
    if (!session) return;
    game.submitting = true;
    const buttons = [document.getElementById('game-play-again'), document.getElementById('game-play-again-bottom')].filter(Boolean);
    buttons.forEach((button) => {
      button.disabled = true;
      button.textContent = 'Preparing fresh questions...';
    });
    const body = {
      mode: session.mode,
      category: session.category,
      language: session.language,
      difficulty: session.difficulty,
    };
    if (session.mode === 'local') body.players = (game.state.players || []).map((player) => player.name);
    try {
      const created = await gameApi('/sessions', { method: 'POST', body });
      game.submitting = false;
      navigate(`/arena/game/${encodeURIComponent(created.sessionId)}`);
    } catch (err) {
      game.submitting = false;
      safeToast(err);
      buttons.forEach((button) => {
        button.disabled = false;
        button.textContent = button.id === 'game-play-again-bottom' ? 'Play again' : 'Play again with fresh questions';
      });
    }
  }

  function renderAbandoned() {
    app.innerHTML = `<div class="view game-view"><section class="panel game-error-panel">
      <span class="eyebrow">Game Arena</span>
      <h1>This game was left unfinished</h1>
      <p class="sub">Abandoned games do not appear in your statistics. Start a fresh game whenever you are ready.</p>
      <div class="row"><a class="btn btn-primary" href="/arena" data-link>Start a new game</a><a class="btn btn-ghost" href="/dashboard" data-link>Dashboard</a></div>
    </section></div>`;
  }

  /* --------------------------- daily challenge --------------------------- */

  function dailyApi(path, options = {}) {
    return api(`/daily${path}`, options);
  }

  async function dailyView(date, token) {
    if (!requireAuth()) return;
    title('Daily Challenge');
    game.viewToken = token;
    game.daily.active = true;
    game.daily.date = date || null;
    game.daily.state = null;
    game.selected = null;
    game.runResult = null;
    app.innerHTML = `<div class="view game-view"><div class="game-loading"><span class="spinner"></span> Loading the Daily Challenge...</div></div>`;
    try {
      const data = date
        ? await dailyApi(`/history/${encodeURIComponent(date)}`)
        : await dailyApi('/today');
      if (token !== state.routeToken) return;
      game.daily.state = data;
      game.daily.date = data.date;
      game.clockOffset = Number(data.serverNow || Date.now()) - Date.now();
      renderDaily();
    } catch (err) {
      if (token !== state.routeToken) return;
      renderDailyError(err, date);
    }
  }

  function renderDailyError(err, date) {
    title('Daily Challenge unavailable');
    const back = date
      ? `<a class="btn btn-primary" href="/arena/daily" data-link>Today's challenge</a>`
      : `<a class="btn btn-primary" href="/arena" data-link>Back to Arena</a>`;
    app.innerHTML = `<div class="view game-view"><section class="panel game-error-panel">
      <span class="eyebrow">Daily Challenge</span>
      <h1>Could not load this challenge</h1>
      <p class="sub">${esc(err?.message || 'The server did not respond.')}</p>
      <div class="row">${back}<a class="btn btn-ghost" href="/arena/daily/history" data-link>Daily history</a></div>
    </section></div>`;
  }

  function renderDaily() {
    const data = game.daily.state;
    if (!data) return;
    if (data.completed) {
      stopDailyClock();
      renderDailyResult();
      return;
    }
    if (!data.started) {
      stopDailyClock();
      renderDailyIntro();
      return;
    }
    if (!data.question) {
      stopDailyClock();
      renderDailyClosed();
      return;
    }
    app.innerHTML = dailyPlayHtml(data);
    wireDailyPlay(data);
    startDailyClock();
    if (data.question?.type === 'code') mountEditor(data.question);
    if (data.question?.key && data.question.key !== game.daily.questionKey) {
      game.daily.questionKey = data.question.key;
      playAudio('question');
    }
    if (window.PLT_Audio) window.PLT_Audio.startMusic();
  }

  function dailyMixHtml(mix) {
    return (mix || []).map((slot) => `<li>
      <span class="daily-slot-index">${Number(slot.position)}</span>
      <div><strong>${esc(slot.categoryName)}</strong><span>${esc(slot.languageName)} · ${esc(levelName(slot.level))}</span></div>
      <em>${slot.type === 'code' ? 'Code' : 'Choice'}</em>
    </li>`).join('');
  }

  function dailyDotsHtml(data) {
    const mix = data.mix || [];
    const participation = data.participation || {};
    const answered = Number(participation.answeredCount || 0);
    const current = Number(participation.currentPosition || 1);
    return `<div class="daily-dots">${mix.map((slot) => {
      const done = Number(slot.position) <= answered;
      const isCurrent = Number(slot.position) === current && !done;
      return `<div class="daily-dot ${done ? 'done' : ''} ${isCurrent ? 'current' : ''}" title="${esc(slot.categoryName)} · ${esc(slot.languageName)} · ${esc(levelName(slot.level))}">
        <span>${done ? '✓' : Number(slot.position)}</span>
        <em>${esc(slot.categoryName)}</em>
      </div>`;
    }).join('')}</div>`;
  }

  function renderDailyIntro() {
    const data = game.daily.state;
    const challenge = data.challenge || {};
    const board = data.leaderboard || [];
    const history = data.history || [];
    const streak = Number(data.streak || 0);
    app.innerHTML = `<div class="view game-view daily-view daily-intro-view">
      <div class="game-topline">
        <div class="crumb"><a href="/arena" data-link>Game Arena</a><span>/</span><span>Daily Challenge</span></div>
        <div class="game-topline-actions">
          ${audioControls()}
          <a class="btn btn-ghost btn-sm" href="/arena/daily/history" data-link>History</a>
        </div>
      </div>

      <section class="daily-intro-hero">
        <div class="daily-intro-copy">
          <span class="eyebrow"><span class="dot"></span> Daily Challenge · ${esc(challenge.label || data.date)}</span>
          <h1>Five questions.<br><span class="grad">One shared set.</span></h1>
          <p class="lead">Everyone receives the same five questions on the same Indian date. One attempt, server-checked answers, and a fresh set at midnight IST. Each mix balances fundamentals with beginner DSA thinking: tracing, debugging, frequency counting and one small program.</p>
          <div class="daily-intro-facts">
            <div><strong>5</strong><span>questions</span></div>
            <div><strong>${Number(challenge.maxScore || 100)}</strong><span>points</span></div>
            <div><strong>${streak}</strong><span>day streak</span></div>
            <div><strong>IST</strong><span>resets midnight</span></div>
          </div>
          <div class="daily-intro-actions">
            <button class="btn btn-primary btn-lg" id="daily-start">Start today's challenge</button>
            <a class="btn btn-ghost" href="/arena" data-link>Back to Arena</a>
          </div>
          <p class="daily-fineprint">Progress saves after every answer. Refreshing or switching devices resumes the same attempt. Scores cannot be replayed.</p>
        </div>
        <aside class="panel daily-mix-card">
          <div class="between"><h2>Today's mix</h2><span class="badge badge-green">Beginner → intermediate</span></div>
          <ol class="daily-slot-list">${dailyMixHtml(data.mix)}</ol>
          <div class="daily-mix-note"><strong>Fair for everyone</strong><span>The set is generated once on the server and stored for the whole day. It never reshuffles between players or refreshes.</span></div>
        </aside>
      </section>

      <div class="daily-intro-grid">
        <section class="panel">
          <div class="between"><h2>Today's leaderboard</h2><span class="badge badge-neutral">${board.length} played</span></div>
          ${dailyBoardHtml(board, { compact: true })}
          <p class="game-field-note">Ties break on correct answers, completion, total time and completion time.</p>
        </section>
        <section class="panel">
          <div class="between"><h2>Your daily history</h2><a class="tiny" href="/arena/daily/history" data-link>View all →</a></div>
          ${dailyHistoryRows(history.slice(0, 4))}
        </section>
      </div>
    </div>`;
    const start = document.getElementById('daily-start');
    if (start) start.addEventListener('click', startDaily);
    if (window.PLT_Audio) {
      window.PLT_Audio.wireControls(app);
      window.PLT_Audio.startMusic();
    }
  }

  function renderDailyClosed() {
    const data = game.daily.state;
    app.innerHTML = `<div class="view game-view daily-view">
      <div class="game-topline">
        <div class="crumb"><a href="/arena" data-link>Game Arena</a><span>/</span><span>Daily Challenge</span></div>
        <div class="game-topline-actions">${audioControls()}<a class="btn btn-ghost btn-sm" href="/arena/daily/history" data-link>History</a></div>
      </div>
      <section class="panel game-error-panel">
        <span class="eyebrow">Daily Challenge · ${esc(data.date)}</span>
        <h1>This attempt is closed</h1>
        <p class="sub">The date for this attempt has ended, so it cannot be continued. Your saved answers remain in the daily history.</p>
        <div class="row"><a class="btn btn-primary" href="/arena/daily" data-link>Today's challenge</a><a class="btn btn-ghost" href="/arena/daily/history" data-link>Daily history</a></div>
      </section>
    </div>`;
    if (window.PLT_Audio) window.PLT_Audio.wireControls(app);
  }

  async function startDaily() {
    if (game.submitting) return;
    game.submitting = true;
    playAudio('start');
    const button = document.getElementById('daily-start');
    if (button) {
      button.disabled = true;
      button.textContent = "Preparing today's set...";
    }
    try {
      const data = await dailyApi('/start', { method: 'POST', body: {} });
      game.daily.state = data;
      game.daily.date = data.date;
      game.daily.questionKey = null;
      game.clockOffset = Number(data.serverNow || Date.now()) - Date.now();
      game.submitting = false;
      renderDaily();
    } catch (err) {
      game.submitting = false;
      safeToast(err);
      if (button) {
        button.disabled = false;
        button.textContent = "Start today's challenge";
      }
    }
  }

  function dailyPlayHtml(data) {
    const challenge = data.challenge || {};
    const question = data.question;
    const participation = data.participation || {};
    const progress = data.progress || {};
    const feedback = data.lastAnswer;
    const feedbackPhase = participation.phase === 'feedback' && Boolean(feedback);
    const position = Number(progress.position || participation.currentPosition || 1);
    const total = Number(progress.totalQuestions || challenge.totalQuestions || 5);
    const score = Number(participation.score || 0);
    const maxScore = Number(participation.maxScore || challenge.maxScore || 100);
    const answered = Number(progress.answered || 0);
    const remaining = Number(progress.remaining ?? Math.max(0, total - answered));
    const streak = Number(data.streak || 0);
    const board = data.leaderboard || [];

    return `<div class="view view-wide game-view daily-view daily-play-view">
      <div class="game-topline">
        <div class="crumb"><a href="/arena" data-link>Game Arena</a><span>/</span><span>Daily Challenge</span></div>
        <div class="game-topline-actions">
          ${audioControls()}
          <button class="btn btn-ghost btn-sm" id="daily-exit">Leave</button>
        </div>
      </div>

      <header class="daily-play-head">
        <div>
          <span class="eyebrow"><span class="dot"></span> Daily Challenge · ${esc(challenge.label || data.date)}</span>
          <h1>${esc(challenge.title || 'Daily Challenge')}</h1>
          <div class="daily-play-meta">
            <span class="badge badge-green">${esc(data.date)}</span>
            <span class="badge badge-neutral">5 shared questions</span>
            <span class="badge badge-neutral">${esc(challenge.timezone || 'Asia/Kolkata')}</span>
            ${streak ? `<span class="badge badge-neutral">${streak}-day streak</span>` : ''}
          </div>
        </div>
        <div class="game-head-stats">
          <div class="game-clock-box"><span>Question time</span><strong id="daily-clock">${formatDuration(dailyElapsedMs())}</strong></div>
          <div class="game-clock-box"><span>Score</span><strong>${score} / ${maxScore}</strong></div>
          <div class="game-clock-box"><span>Question</span><strong>${position} / ${total}</strong></div>
        </div>
      </header>

      <section class="daily-progress-card">
        ${dailyDotsHtml(data)}
        <div class="daily-progress-row">
          <span>${answered} answered · ${remaining} remaining</span>
          <div class="progress-track"><div class="progress-fill" style="width:${Number(progress.percent || 0)}%"></div></div>
          <strong>${Number(progress.percent || 0)}%</strong>
        </div>
      </section>

      <div class="daily-play-grid">
        <main class="game-main">
          ${feedbackPhase ? dailyFeedbackHtml(feedback, question, data) : dailyQuestionHtml(question, data)}
        </main>
        <aside class="daily-play-side">
          <section class="panel">
            <div class="between"><h3>Today's leaderboard</h3><span class="badge badge-neutral">${board.length}</span></div>
            ${dailyBoardHtml(board, { compact: true })}
            <p class="game-field-note">Score, then correct answers, then completion and time decide the ranking.</p>
          </section>
          <section class="panel daily-side-summary">
            <h3>Your run</h3>
            <div class="game-side-stat"><span>Score</span><strong>${score} / ${maxScore}</strong></div>
            <div class="game-side-stat"><span>Correct</span><strong>${Number(participation.correctCount || 0)} / ${answered}</strong></div>
            <div class="game-side-stat"><span>Remaining</span><strong>${remaining}</strong></div>
            <div class="game-side-stat"><span>Attempt</span><strong>Saved</strong></div>
            <p class="game-side-note">Refreshing resumes this attempt. A new shared set unlocks at midnight IST.</p>
          </section>
        </aside>
      </div>
    </div>`;
  }

  function dailyQuestionHtml(question, data) {
    if (!question) {
      return `<section class="panel game-question"><h2>Question unavailable</h2><p class="sub">The server could not load this question. Refresh the page or return to the Arena.</p></section>`;
    }
    const choice = question.type === 'choice';
    const position = Number(data.progress?.position || 1);
    const total = Number(data.progress?.totalQuestions || 5);
    return `<section class="panel game-question daily-question">
      <div class="game-question-head">
        <div class="game-question-badges">
          <span class="badge badge-green">${esc(question.categoryName)}</span>
          <span class="badge badge-neutral">${esc(question.languageName)}</span>
          <span class="badge badge-neutral">${esc(question.levelLabel)}</span>
          <span class="badge badge-neutral">${choice ? 'Multiple choice' : 'Program solving'}</span>
          <span class="badge badge-neutral">${Number(question.points)} pts</span>
        </div>
        <span class="game-round-label">Question ${position} of ${total}</span>
      </div>
      <h2 class="game-question-title">${esc(question.title)}</h2>
      <p class="game-question-prompt">${esc(question.prompt)}</p>
      ${question.code ? `<pre class="game-code-block"><code>${esc(question.code)}</code></pre>` : ''}
      ${choice ? choiceHtml(question) : codeHtml(question)}
    </section>`;
  }

  function dailyFeedbackHtml(feedback, question, data) {
    const ok = ['correct', 'accepted'].includes(feedback.status);
    const points = Number(feedback.points) || 0;
    const maxPoints = Number(question?.points) || 20;
    const correctIndex = feedback.correctIndex;
    const cases = feedback.cases || [];
    const completed = Boolean(data.completed);
    const remaining = Number(data.progress?.remaining || 0);
    const caseHtml = cases.length ? `<div class="game-case-list">
      ${cases.map((item, index) => `<div class="game-case ${item.pass ? 'pass' : 'fail'}">
        <span class="game-case-mark">${item.pass ? '✓' : '✕'}</span>
        <div><strong>${item.hidden ? 'Hidden test' : `Sample ${index + 1}`}</strong>
          ${item.hidden ? `<span>Input and expected output stay hidden.</span>` : `<span><code>${esc(item.input || '(none)')}</code> → <code>${esc(item.expected || '')}</code></span>`}
        </div>
        <em>${esc(statusLabel(item.status))}</em>
      </div>`).join('')}
    </div>` : '';

    return `<section class="panel game-question game-feedback-panel daily-feedback">
      <div class="game-question-head">
        <div class="game-question-badges">
          <span class="badge badge-green">${esc(question?.categoryName || 'Daily question')}</span>
          <span class="badge badge-neutral">${esc(question?.languageName || '')}</span>
          <span class="badge badge-neutral">${esc(question?.levelLabel || '')}</span>
        </div>
        <span class="game-round-label">Answer saved</span>
      </div>
      <div class="game-feedback ${ok ? 'ok' : 'bad'}">
        <div class="game-feedback-head">
          <span class="game-feedback-icon">${ok ? '✓' : '✕'}</span>
          <div><strong>${ok ? (feedback.status === 'accepted' ? 'All tests passed' : 'Correct') : 'Not quite'}</strong><span>${points} / ${maxPoints} points</span></div>
          <span class="game-feedback-points">+${points}</span>
        </div>
        ${!ok && question?.type === 'choice' && correctIndex != null ? `<div class="game-feedback-answer"><strong>Correct answer:</strong> <span>${esc(question.options?.[correctIndex] || feedback.correctOption || '')}</span></div>` : ''}
        ${feedback.explanation ? `<p class="game-feedback-explanation">${esc(feedback.explanation)}</p>` : ''}
        ${feedback.misconception ? `<p class="game-feedback-trap"><strong>Common trap:</strong> ${esc(feedback.misconception)}</p>` : ''}
        ${feedback.summary ? `<p class="game-feedback-trap"><strong>Evaluator:</strong> ${esc(feedback.summary)}</p>` : ''}
        ${feedback.stderr ? `<pre class="game-feedback-error">${esc(feedback.stderr)}</pre>` : ''}
        ${caseHtml}
        <div class="game-feedback-actions">
          <span class="game-field-note">${completed ? 'Your daily attempt is saved.' : `${remaining} question${remaining === 1 ? '' : 's'} left after this one.`}</span>
          <button class="btn btn-primary" id="daily-next">${completed || remaining === 0 ? 'View final result' : 'Next question'}</button>
        </div>
      </div>
    </section>`;
  }

  function dailyBoardHtml(entries, { compact = false } = {}) {
    const rows = (entries || []).slice(0, compact ? 8 : 50);
    if (!rows.length) {
      return `<div class="empty daily-empty">No answers on today's board yet. Start the set and take the first spot.</div>`;
    }
    return `<div class="daily-board">${rows.map((row) => `<div class="daily-board-row ${row.you ? 'you' : ''} ${row.rank <= 3 ? 'top' : ''}">
      <span class="daily-rank">${row.rank}</span>
      <span class="daily-avatar">${esc(initials(row.username))}</span>
      <div class="daily-board-name"><strong>${esc(row.username)}${row.you ? ' <em>you</em>' : ''}</strong><span>${Number(row.correctCount)}/${Number(row.answeredCount)} correct · ${esc(row.completion)} · ${Number(row.accuracy)}%</span></div>
      <strong class="daily-board-score">${Number(row.score)}<em> pts</em></strong>
    </div>`).join('')}</div>`;
  }

  function dailyHistoryRows(entries) {
    if (!entries.length) {
      return `<div class="empty daily-empty">No daily attempts yet. Today is a good day to start.</div>`;
    }
    return `<div class="daily-history-list">${entries.map((row) => `<a class="daily-history-row" href="/arena/daily/${encodeURIComponent(row.date)}" data-link>
      <span class="daily-history-date"><strong>${esc(row.date)}</strong><span>${esc(String(row.title || '').replace(/^Daily Challenge\s*-\s*/, ''))}</span></span>
      <span class="daily-history-score"><strong>${Number(row.score)}</strong><em>/${Number(row.maxScore)}</em></span>
      <span class="daily-history-meta">${row.completed ? 'Completed' : `${Number(row.answeredCount)}/${Number(row.totalQuestions)} answered`} · ${Number(row.accuracy)}%</span>
      <span class="arrow">→</span>
    </a>`).join('')}</div>`;
  }

  function wireDailyPlay(data) {
    app.querySelectorAll('[data-game-choice]').forEach((button) => {
      button.addEventListener('click', () => {
        if (game.daily.state?.participation?.phase !== 'answering') return;
        game.selected = Number(button.dataset.gameChoice);
        app.querySelectorAll('[data-game-choice]').forEach((row) => {
          row.classList.toggle('selected', Number(row.dataset.gameChoice) === game.selected);
        });
        const submit = document.getElementById('game-submit-choice');
        const note = document.getElementById('game-choice-note');
        if (submit) submit.disabled = false;
        if (note) note.textContent = `${LETTERS[game.selected] || game.selected + 1} selected.`;
        playAudio('select');
      });
    });
    const choiceSubmit = document.getElementById('game-submit-choice');
    if (choiceSubmit) {
      choiceSubmit.addEventListener('click', () => {
        if (game.selected == null) return;
        submitDailyAnswer({ answerIndex: game.selected });
      });
    }
    const run = document.getElementById('game-run');
    if (run) run.addEventListener('click', runCode);
    const codeSubmit = document.getElementById('game-submit-code');
    if (codeSubmit) {
      codeSubmit.addEventListener('click', () => {
        const code = getCode();
        if (!code.trim()) {
          toast('Write some code before submitting.', 'err');
          return;
        }
        submitDailyAnswer({ code });
      });
    }
    const next = document.getElementById('daily-next');
    if (next) next.addEventListener('click', nextDaily);
    const exit = document.getElementById('daily-exit');
    if (exit) exit.addEventListener('click', () => navigate('/arena'));
    if (window.PLT_Audio) window.PLT_Audio.wireControls(app);
  }

  async function submitDailyAnswer(payload) {
    if (game.submitting) return;
    game.submitting = true;
    const choiceButton = document.getElementById('game-submit-choice');
    const codeButton = document.getElementById('game-submit-code');
    const activeButton = payload.answerIndex != null ? choiceButton : codeButton;
    if (activeButton) {
      activeButton.disabled = true;
      activeButton.textContent = 'Checking on the server...';
    }
    if (payload.code != null && game.daily.state?.question) {
      game.drafts[game.daily.state.question.key] = payload.code;
    }
    try {
      const result = await dailyApi('/answer', { method: 'POST', body: payload });
      game.daily.state = result.state;
      game.daily.date = result.state.date;
      game.clockOffset = Number(result.state.serverNow || Date.now()) - Date.now();
      game.selected = null;
      game.runResult = null;
      game.submitting = false;
      const ok = result.answer && ['correct', 'accepted'].includes(result.answer.status);
      playAudio(ok ? 'correct' : 'incorrect');
      renderDaily();
      if (!result.state.completed) {
        toast(ok ? `Correct — ${Number(result.answer?.points || 0)} points added.` : 'Answer saved. Read the explanation, then continue.');
      }
    } catch (err) {
      game.submitting = false;
      safeToast(err);
      if (activeButton) {
        activeButton.disabled = false;
        activeButton.textContent = payload.answerIndex != null ? 'Submit answer' : 'Submit for scoring';
      }
    }
  }

  async function nextDaily() {
    if (game.submitting) return;
    if (game.daily.state?.completed) {
      renderDaily();
      return;
    }
    game.submitting = true;
    const button = document.getElementById('daily-next');
    if (button) {
      button.disabled = true;
      button.textContent = 'Loading next question...';
    }
    try {
      const result = await dailyApi('/next', { method: 'POST', body: {} });
      game.daily.state = result.state;
      game.clockOffset = Number(result.state.serverNow || Date.now()) - Date.now();
      game.selected = null;
      game.daily.questionKey = null;
      game.submitting = false;
      renderDaily();
    } catch (err) {
      game.submitting = false;
      safeToast(err);
      if (button) {
        button.disabled = false;
        button.textContent = 'Next question';
      }
    }
  }

  function dailyReviewHtml(review) {
    const question = review.question || {};
    const ok = Boolean(review.correct);
    const choice = question.type === 'choice';
    const chosen = choice && review.answerIndex != null ? question.options?.[review.answerIndex] : null;
    const correct = choice && review.correctIndex != null ? question.options?.[review.correctIndex] : null;
    const cases = review.cases || [];
    return `<details class="game-review daily-review" ${ok ? '' : 'open'}>
      <summary>
        <span class="game-review-round">Q${Number(review.position)}</span>
        <span class="game-review-title"><strong>${esc(question.title || `Question ${review.position}`)}</strong><span>${esc(review.categoryName)} · ${esc(review.languageName)} · ${esc(levelName(review.level))}</span></span>
        <span class="daily-review-status ${ok ? 'ok' : 'bad'}">${ok ? '✓' : '✕'} ${Number(review.points || 0)}/${Number(review.maxPoints || 20)}</span>
      </summary>
      <div class="game-review-body">
        <p>${esc(question.prompt || '')}</p>
        ${choice ? `<div class="daily-review-answers">
          ${chosen != null ? `<div class="${ok ? 'ok' : 'bad'}"><strong>Your answer</strong><span>${esc(chosen)}</span></div>` : ''}
          ${!ok && correct != null ? `<div class="ok"><strong>Correct answer</strong><span>${esc(correct)}</span></div>` : ''}
        </div>` : `<div class="daily-review-code-stats"><span>${Number(review.passed || 0)} / ${Number(review.total || 0)} tests passed</span>${review.summary ? `<em>${esc(review.summary)}</em>` : ''}</div>`}
        ${review.explanation ? `<p class="game-feedback-explanation">${esc(review.explanation)}</p>` : ''}
        ${cases.length ? `<div class="game-case-list">${cases.map((item, index) => `<div class="game-case ${item.pass ? 'pass' : 'fail'}">
          <span class="game-case-mark">${item.pass ? '✓' : '✕'}</span>
          <div><strong>${item.hidden ? 'Hidden test' : `Sample ${index + 1}`}</strong>${item.hidden ? `<span>Input and expected output stay hidden.</span>` : `<span><code>${esc(item.input || '(none)')}</code> → <code>${esc(item.expected || '')}</code></span>`}</div>
          <em>${esc(statusLabel(item.status))}</em>
        </div>`).join('')}</div>` : ''}
        ${review.reference ? `<div class="game-review-reference"><strong>Reference solution</strong><pre><code>${esc(review.reference)}</code></pre></div>` : ''}
        ${!choice && review.publicTests?.length ? `<div class="game-public-tests"><strong>Public sample tests</strong>${review.publicTests.map((test, index) => `<div class="game-test-row"><span>Sample ${index + 1}</span><code>${esc(test.input || '(none)')}</code><em>→ ${esc(test.expected || '')}</em></div>`).join('')}</div>` : ''}
        ${review.source === 'practice' && question.id ? `<a class="btn btn-ghost btn-sm" href="/q/${encodeURIComponent(question.id)}" data-link>Open in the trainer</a>` : ''}
      </div>
    </details>`;
  }

  function renderDailyResult() {
    const data = game.daily.state;
    const result = data.result;
    if (!result) {
      renderDailyError(new Error('The result for this challenge is not available.'), data.date);
      return;
    }
    const challenge = data.challenge || {};
    const rank = Number(result.rank || 0);
    const first = rank === 1;
    const accuracy = Number(result.accuracy || 0);
    const reviews = (result.reviews || []).map(dailyReviewHtml).join('');
    const categoryBars = (result.byCategory || []).map((row) => `<div class="game-performance-row">
      <div class="game-performance-label"><strong>${esc(row.categoryName)}</strong><span>${Number(row.correct)}/${Number(row.answered)} correct · ${Number(row.points)}/${Number(row.maxPoints)} pts</span></div>
      <div class="progress-track"><div class="progress-fill" style="width:${Number(row.accuracy)}%"></div></div>
      <span class="game-performance-pct">${Number(row.accuracy)}%</span>
    </div>`).join('');
    const practise = (result.practise || []).filter((item) => item.href);
    const practiseHtml = practise.length ? `<section class="panel game-practise">
      <div><h3>Practice the misses</h3><p class="panel-sub">Open any missed trainer question and work through it again.</p></div>
      <div class="game-practise-list">${practise.map((item) => `<a class="game-practise-row" href="${esc(item.href)}" data-link>
        <span>${esc(categoryIcon(item.category))}</span>
        <div><strong>${esc(item.title)}</strong><span>${esc(item.categoryName)} · ${esc(levelName(item.level))}</span></div>
        <span class="arrow">→</span>
      </a>`).join('')}</div>
    </section>` : '';

    app.innerHTML = `<div class="view game-view daily-view daily-result-view">
      <div class="game-topline">
        <div class="crumb"><a href="/arena" data-link>Game Arena</a><span>/</span><span>Daily result</span></div>
        <div class="game-topline-actions">
          ${audioControls()}
          <a class="btn btn-ghost btn-sm" href="/arena" data-link>Back to Arena</a>
        </div>
      </div>

      <section class="daily-result-hero ${first ? 'winner' : ''}">
        <span class="eyebrow"><span class="dot"></span> Daily Challenge complete · ${esc(challenge.label || data.date)}</span>
        <h1>${first ? "You topped today's board." : accuracy >= 80 ? 'Strong daily run.' : 'Daily run complete.'}</h1>
        <p>${esc(challenge.title || 'Daily Challenge')} · ${esc(data.date)} · Asia/Kolkata</p>
        <div class="daily-result-stats">
          <div><strong>${Number(result.score)}</strong><span>of ${Number(result.maxScore)} points</span></div>
          <div><strong>${Number(result.correctCount)}/${Number(result.totalQuestions)}</strong><span>correct</span></div>
          <div><strong>${accuracy}%</strong><span>accuracy</span></div>
          <div><strong>${rank ? `#${rank}` : '—'}</strong><span>today's rank</span></div>
          <div><strong>${formatDuration(result.durationMs)}</strong><span>total time</span></div>
        </div>
        <div class="daily-result-actions">
          <a class="btn btn-primary" href="/arena" data-link>Back to the Arena</a>
          <a class="btn btn-ghost" href="/arena/daily/history" data-link>Daily history</a>
          <button class="btn btn-ghost" id="daily-copy-result">Copy result</button>
        </div>
        <p class="daily-fineprint">A new shared set unlocks at midnight IST. This attempt cannot be replayed for more points.</p>
      </section>

      <div class="daily-result-grid">
        <section class="panel">
          <div class="between"><h2>Today's leaderboard</h2><span class="badge badge-green">${rank ? `Your rank #${rank}` : 'Unranked'}</span></div>
          ${dailyBoardHtml(result.leaderboard || [])}
          <p class="game-field-note">Ranking: score, correct answers, completed attempts, total time, completion time, then username.</p>
        </section>
        <section class="panel">
          <div class="between"><h2>Category breakdown</h2><span class="badge badge-neutral">${Number(result.answeredCount)} answered</span></div>
          <div class="game-performance">${categoryBars || '<div class="empty">No category data.</div>'}</div>
        </section>
      </div>

      ${practiseHtml}

      <section class="panel game-review-section daily-review-section">
        <div class="between"><div><h2>Question review</h2><p class="panel-sub">Your answers, the correct answers, explanations and reference solutions.</p></div><span class="badge badge-neutral">${(result.reviews || []).length} questions</span></div>
        <div class="game-review-list">${reviews || '<div class="empty">No review data.</div>'}</div>
      </section>

      <div class="daily-result-footer">
        <a class="btn btn-primary" href="/arena" data-link>Back to the Arena</a>
        <a class="btn btn-ghost" href="/arena/daily/history" data-link>Daily history</a>
        <a class="btn btn-ghost" href="/progress" data-link>View all progress</a>
      </div>
    </div>`;

    const copy = document.getElementById('daily-copy-result');
    if (copy) {
      copy.addEventListener('click', async () => {
        const text = `Programming Logic Trainer — Daily Challenge ${data.date}: ${result.score}/${result.maxScore} points, ${result.correctCount}/${result.totalQuestions} correct, rank ${rank || 'unranked'}.`;
        try {
          await navigator.clipboard.writeText(text);
          toast('Result copied.');
        } catch (_) {
          toast('Copy is not available in this browser.', 'err');
        }
      });
    }
    if (window.PLT_Audio) window.PLT_Audio.wireControls(app);
    if (game.daily.resultAudioKey !== data.date) {
      game.daily.resultAudioKey = data.date;
      playAudio('dailyComplete');
      if (first) {
        if (game.daily.audioTimer) clearTimeout(game.daily.audioTimer);
        game.daily.audioTimer = setTimeout(() => playAudio('winner'), 1300);
      }
    }
  }

  async function dailyHistoryView(token) {
    if (!requireAuth()) return;
    title('Daily Challenge history');
    game.viewToken = token;
    game.daily.active = true;
    game.daily.state = null;
    game.selected = null;
    app.innerHTML = `<div class="view game-view"><div class="game-loading"><span class="spinner"></span> Loading your daily history...</div></div>`;
    try {
      const data = await dailyApi('/history');
      if (token !== state.routeToken) return;
      renderDailyHistory(data);
    } catch (err) {
      if (token !== state.routeToken) return;
      renderDailyError(err, null);
    }
  }

  function renderDailyHistory(data) {
    const entries = data.entries || [];
    const streak = Number(data.streak || 0);
    const completed = entries.filter((entry) => entry.completed).length;
    const best = entries.reduce((max, entry) => Math.max(max, Number(entry.score) || 0), 0);
    const average = entries.length
      ? Math.round(entries.reduce((sum, entry) => sum + Number(entry.accuracy || 0), 0) / entries.length)
      : 0;
    app.innerHTML = `<div class="view game-view daily-view daily-history-view">
      <div class="game-topline">
        <div class="crumb"><a href="/arena" data-link>Game Arena</a><span>/</span><span>Daily history</span></div>
        <div class="game-topline-actions">
          ${audioControls()}
          <a class="btn btn-primary btn-sm" href="/arena/daily" data-link>Today's challenge</a>
        </div>
      </div>

      <section class="daily-history-hero">
        <div>
          <span class="eyebrow"><span class="dot"></span> Daily Challenge</span>
          <h1>Your daily history</h1>
          <p class="lead">Every saved attempt, newest first. Dates use Asia/Kolkata, so the next set unlocks at midnight IST.</p>
        </div>
        <div class="daily-history-stats">
          <div><strong>${entries.length}</strong><span>attempts</span></div>
          <div><strong>${completed}</strong><span>completed</span></div>
          <div><strong>${streak}</strong><span>day streak</span></div>
          <div><strong>${best}</strong><span>best score</span></div>
        </div>
      </section>

      <section class="panel">
        <div class="between"><h2>Saved attempts</h2><span class="badge badge-neutral">${average}% average accuracy</span></div>
        ${dailyHistoryRows(entries)}
      </section>

      <div class="daily-result-footer">
        <a class="btn btn-primary" href="/arena/daily" data-link>Today's challenge</a>
        <a class="btn btn-ghost" href="/arena" data-link>Back to Arena</a>
      </div>
    </div>`;
    if (window.PLT_Audio) {
      window.PLT_Audio.wireControls(app);
      window.PLT_Audio.startMusic();
    }
  }

  window.PLT_Game = { view, gameView, dailyView, dailyHistoryView, cleanup };
})();
