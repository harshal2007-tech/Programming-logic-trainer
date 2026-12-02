'use strict';
/**
 * PLT Logic Arena - browser views.
 *
 * Loaded after app.js as a classic script, so it can reuse the existing
 * state/api/esc/navigate/toast/Monaco helpers without duplicating them. The
 * server owns every rule; this file only renders state and sends intent.
 */
(function arenaModule() {
  const arena = {
    roomId: null,
    viewToken: 0,
    state: null,
    phaseKey: '',
    questionKey: '',
    stream: null,
    poll: null,
    timer: null,
    editor: null,
    drafts: {},
    selected: null,
    runResult: null,
    submitting: false,
    running: false,
    offset: 0,
    countdownFired: false,
    setup: { mode: 'solo', maxPlayers: 2, language: 'java' },
  };

  const LANGUAGES = [
    { id: 'java', name: 'Java' },
    { id: 'python', name: 'Python' },
    { id: 'c', name: 'C' },
    { id: 'cpp', name: 'C++' },
    { id: 'mixed', name: 'Mixed' },
  ];

  function cleanup() {
    if (arena.stream) {
      try { arena.stream.close(); } catch (_) {}
      arena.stream = null;
    }
    if (arena.poll) { clearInterval(arena.poll); arena.poll = null; }
    if (arena.timer) { clearInterval(arena.timer); arena.timer = null; }
    if (arena.editor) {
      try { arena.editor.dispose(); } catch (_) {}
      arena.editor = null;
    }
    arena.roomId = null;
    arena.viewToken += 1;
    arena.state = null;
    arena.phaseKey = '';
    arena.questionKey = '';
    arena.drafts = {};
    arena.selected = null;
    arena.runResult = null;
    arena.submitting = false;
    arena.running = false;
    arena.offset = 0;
    arena.countdownFired = false;
  }

  function formatClock(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const minutes = Math.floor(total / 60);
    const seconds = total % 60;
    return `${minutes}:${String(seconds).padStart(2, '0')}`;
  }

  function formatDuration(ms) {
    if (ms == null) return '—';
    const total = Math.max(0, Math.round(ms / 100) / 10);
    if (total < 60) return `${total.toFixed(1)}s`;
    return `${Math.floor(total / 60)}m ${String(Math.round(total % 60)).padStart(2, '0')}s`;
  }

  function langName(id) {
    return LANGUAGES.find((language) => language.id === id)?.name || String(id || '');
  }

  function modeLabel(mode) {
    return mode === 'solo' ? 'Solo' : 'Multiplayer';
  }

  function roundName(number) {
    return ['MCQ Challenge', 'Output Prediction', 'Debugging Challenge', 'Logic Building', 'Final Coding Challenge'][number - 1] || `Round ${number}`;
  }

  function roundShort(number) {
    return ['MCQ', 'Output', 'Debug', 'Logic', 'Coding'][number - 1] || String(number);
  }

  function gameModeLabel(room) {
    if (room.mode === 'solo') return 'Solo game';
    return `${room.maxPlayers}-player room`;
  }

  async function arenaApi(path, options = {}) {
    return api(`/arena${path}`, options);
  }

  function arenaError(message) {
    toast(message || 'Something went wrong.', 'err');
  }

  /* ======================================================================
   * Entry / setup page
   * ==================================================================== */
  async function view(token) {
    if (!requireAuth()) return;
    title('Online Room Arena');
    app.innerHTML = `<div class="view arena-view"><div class="arena-loading"><span class="spinner"></span> Loading the Arena…</div></div>`;
    let meta;
    let history;
    try {
      [meta, history] = await Promise.all([arenaApi('/meta'), arenaApi('/history')]);
    } catch (err) {
      if (token !== state.routeToken) return;
      renderArenaPageError(err);
      return;
    }
    if (token !== state.routeToken) return;

    const params = new URLSearchParams(location.search);
    if (params.get('mode') === 'multi' || params.get('mode') === 'solo') arena.setup.mode = params.get('mode');
    if (['2', '3', '4'].includes(params.get('maxPlayers'))) arena.setup.maxPlayers = Number(params.get('maxPlayers'));
    if (LANGUAGES.some((language) => language.id === params.get('language'))) arena.setup.language = params.get('language');

    const rounds = meta.rounds || [];
    const games = history.games || [];
    app.innerHTML = `<div class="view arena-view">
      <div class="game-topline">
        <div class="crumb"><a href="/arena" data-link>Game Arena</a><span>/</span><span>Online rooms</span></div>
        <a class="btn btn-ghost btn-sm" href="/arena" data-link>Solo and local Arena</a>
      </div>
      <section class="arena-hero">
        <div class="arena-hero-copy">
          <span class="eyebrow"><span class="dot"></span> Programming Game Arena · online room mode</span>
          <h1>Online Room Arena</h1>
          <p class="lead">A shared-timer coding competition for 1–4 people in separate browser windows. Create a room, share the code, and everyone answers the same five rounds. This is the original online mode, separate from same-device pass-and-play.</p>
          <div class="arena-round-strip">
            ${rounds.map((round) => `<div class="arena-round-card">
              <span class="arena-round-num">${round.round}</span>
              <strong>${esc(round.name)}</strong>
              <span>${round.points} pts · ${Math.round(round.timeLimitSec / 60 * 10) / 10} min</span>
            </div>`).join('')}
          </div>
        </div>
        <aside class="arena-hero-panel">
          <div class="arena-trophy" aria-hidden="true">🏆</div>
          <strong>${meta.maxScore}</strong>
          <span>maximum points with speed bonuses</span>
          <div class="arena-hero-facts">
            <div><strong>5</strong><span>rounds</span></div>
            <div><strong>4</strong><span>languages</span></div>
            <div><strong>1–4</strong><span>players</span></div>
          </div>
          <p class="tiny muted">No answer keys or hidden tests are sent to the browser while a round is live.</p>
        </aside>
      </section>

      <div class="arena-setup-grid">
        <section class="panel arena-setup-card">
          <div class="between">
            <div><h2>Create a game</h2><p class="panel-sub">Solo starts immediately. A multiplayer room waits in a lobby for your code.</p></div>
            <span class="badge badge-blue">server-timed</span>
          </div>
          <div class="arena-field">
            <span class="field-label">Players</span>
            <div class="arena-toggle" id="arena-mode" role="group" aria-label="Game mode">
              <button type="button" data-mode="solo" class="${arena.setup.mode === 'solo' ? 'active' : ''}">Solo</button>
              <button type="button" data-mode="multi" class="${arena.setup.mode === 'multi' ? 'active' : ''}">Multiplayer</button>
            </div>
          </div>
          <div class="arena-field" id="arena-player-count-field">
            <span class="field-label">Room size</span>
            <div class="arena-toggle" id="arena-player-count" role="group" aria-label="Room size">
              ${[2, 3, 4].map((count) => `<button type="button" data-players="${count}" class="${arena.setup.maxPlayers === count ? 'active' : ''}">${count} players</button>`).join('')}
            </div>
          </div>
          <div class="arena-field">
            <span class="field-label">Language</span>
            <div class="arena-choice-grid" id="arena-language" role="group" aria-label="Language">
              ${LANGUAGES.map((language) => `<button type="button" class="arena-choice ${arena.setup.language === language.id ? 'active' : ''}" data-language="${language.id}">
                <span class="lang-mark ${language.id === 'mixed' ? 'lang-mixed' : (LANG_CLASS[language.id] || 'lang-c')}">${language.id === 'mixed' ? 'All' : (window.PLT_LangLogo ? window.PLT_LangLogo(language.id) : esc(language.name.slice(0, 2)))}</span>
                <span>${esc(language.name)}</span>
              </button>`).join('')}
            </div>
            <p class="tiny muted mt-1">Mixed mode uses all four languages across the five rounds. Everyone in the room gets the same sequence.</p>
          </div>
          <button class="btn btn-primary btn-lg btn-block" id="arena-create" type="button">Create game</button>
          <p class="field-error" id="arena-create-error" role="alert"></p>
        </section>

        <section class="panel arena-join-card">
          <div><h2>Join a room</h2><p class="panel-sub">Ask the host for the 6-character code.</p></div>
          <label class="field-label" for="arena-code-input">Room code</label>
          <input id="arena-code-input" class="arena-code-input" maxlength="6" autocomplete="off" spellcheck="false" placeholder="ABC123" aria-label="Room code">
          <button class="btn btn-soft btn-lg btn-block" id="arena-join" type="button">Join room</button>
          <p class="field-error" id="arena-join-error" role="alert"></p>
          ${meta.activeRoom ? `<a class="arena-resume" href="/arena/room/${encodeURIComponent(meta.activeRoom.id)}" data-link>
            <span class="status-icon status-attempted">↻</span>
            <span class="grow"><strong>Resume ${esc(meta.activeRoom.code)}</strong><span>${esc(modeLabel(meta.activeRoom.mode))} · ${esc(langName(meta.activeRoom.language))} · ${esc(meta.activeRoom.status)}</span></span>
            <span class="arrow">→</span>
          </a>` : ''}
          <div class="arena-fair-note">
            <strong>Fair play</strong>
            <span>Questions, order, timer, scoring and winner are all decided by the server. One scored submission per round.</span>
          </div>
        </section>
      </div>

      <section class="panel mt-2 arena-scoring-panel">
        <div class="between"><div><h2>How the five rounds work</h2><p class="panel-sub">Beginner and intermediate difficulty only.</p></div><span class="badge badge-green">${meta.gamesPlayed} game${meta.gamesPlayed === 1 ? '' : 's'} played</span></div>
        <div class="arena-round-table">
          ${rounds.map((round) => `<div class="arena-round-row">
            <span class="arena-round-num">${round.round}</span>
            <div class="grow"><strong>${esc(round.name)}</strong><span>${round.round === 1 ? 'Variables, data types, operators, conditions and loops.' : round.round === 2 ? 'Read a short program and choose its exact output.' : round.round === 3 ? 'Find and fix a logic bug in a small program.' : round.round === 4 ? 'Prime, factorial, reverse, palindrome or largest number.' : 'Fibonacci, Armstrong, array or string logic.'}</span></div>
            <span class="badge badge-neutral">${round.points} pts</span>
            <span class="tiny muted">${formatClock(round.timeLimitSec * 1000)}</span>
          </div>`).join('')}
        </div>
        <p class="tiny muted mt-2">Speed bonus: up to 20% of a round's base points, only when the answer is fully correct. Coding rounds award partial points for passed tests. Ties are broken by the lowest completion time; if both are equal, the game is a tie.</p>
      </section>

      <section class="panel mt-2">
        <div class="between"><div><h2>Recent games</h2><p class="panel-sub">Your last 20 Arena results.</p></div><a class="tiny" href="/dashboard" data-link>Dashboard →</a></div>
        ${games.length ? `<div class="arena-history">
          <div class="arena-history-head"><span>Game</span><span>Language</span><span>Players</span><span>Score</span><span>Rank</span><span>Time</span><span>Date</span></div>
          ${games.slice(0, 8).map((game) => `<a class="arena-history-row" href="/arena/room/${encodeURIComponent(game.roomId)}" data-link>
            <span><strong>${game.winner ? '🏆 ' : ''}${esc(modeLabel(game.mode))}</strong><span class="tiny muted">${esc(game.code || '—')}</span></span>
            <span>${esc(langName(game.language))}</span>
            <span>${game.players}</span>
            <span><strong>${game.score}</strong><span class="tiny muted">/${game.maxScore}</span></span>
            <span>${game.rank ? `#${game.rank}` : '—'}${game.winner ? ' · winner' : ''}</span>
            <span>${formatDuration(game.completionMs)}</span>
            <span class="tiny muted">${fmtDate(game.createdAt)}</span>
          </a>`).join('')}
        </div>` : `<div class="empty mt-2">No Arena games yet. Create a solo game to try all five rounds, or invite a friend with a room code.</div>`}
      </section>
    </div>`;

    wireSetup(meta);
  }

  function renderArenaPageError(err) {
    title('Logic Arena');
    app.innerHTML = `<div class="view auth-wrap"><div class="auth-card center">
      <div class="eyebrow">Arena</div><h1>Could not open the Arena</h1>
      <p class="sub">${esc(err.message || 'Unknown error')}</p>
      <div class="row" style="justify-content:center"><a class="btn btn-primary" href="/dashboard" data-link>Dashboard</a><button class="btn btn-ghost" onclick="location.reload()">Retry</button></div>
    </div></div>`;
  }

  function refreshSetupUi() {
    document.querySelectorAll('#arena-mode [data-mode]').forEach((button) => {
      button.classList.toggle('active', button.dataset.mode === arena.setup.mode);
    });
    document.querySelectorAll('#arena-player-count [data-players]').forEach((button) => {
      button.classList.toggle('active', Number(button.dataset.players) === arena.setup.maxPlayers);
    });
    document.querySelectorAll('#arena-language [data-language]').forEach((button) => {
      button.classList.toggle('active', button.dataset.language === arena.setup.language);
    });
    const field = document.getElementById('arena-player-count-field');
    if (field) field.hidden = arena.setup.mode === 'solo';
  }

  function wireSetup() {
    refreshSetupUi();
    document.querySelectorAll('#arena-mode [data-mode]').forEach((button) => {
      button.addEventListener('click', () => {
        arena.setup.mode = button.dataset.mode;
        refreshSetupUi();
      });
    });
    document.querySelectorAll('#arena-player-count [data-players]').forEach((button) => {
      button.addEventListener('click', () => {
        arena.setup.maxPlayers = Number(button.dataset.players);
        refreshSetupUi();
      });
    });
    document.querySelectorAll('#arena-language [data-language]').forEach((button) => {
      button.addEventListener('click', () => {
        arena.setup.language = button.dataset.language;
        refreshSetupUi();
      });
    });
    const codeInput = document.getElementById('arena-code-input');
    if (codeInput) {
      codeInput.addEventListener('input', () => {
        codeInput.value = codeInput.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
      });
      codeInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') document.getElementById('arena-join')?.click();
      });
    }
    document.getElementById('arena-create')?.addEventListener('click', createGame);
    document.getElementById('arena-join')?.addEventListener('click', joinGame);
  }

  async function createGame() {
    const button = document.getElementById('arena-create');
    const error = document.getElementById('arena-create-error');
    if (error) error.textContent = '';
    if (button) button.disabled = true;
    try {
      const data = await arenaApi('/rooms', {
        method: 'POST',
        body: {
          mode: arena.setup.mode,
          maxPlayers: arena.setup.mode === 'solo' ? 1 : arena.setup.maxPlayers,
          language: arena.setup.language,
        },
      });
      navigate(`/arena/room/${encodeURIComponent(data.roomId)}`);
    } catch (err) {
      if (error) error.textContent = err.message || 'Could not create the room.';
      arenaError(err.message);
    } finally {
      if (button) button.disabled = false;
    }
  }

  async function joinGame() {
    const input = document.getElementById('arena-code-input');
    const error = document.getElementById('arena-join-error');
    if (error) error.textContent = '';
    const code = String(input?.value || '').trim().toUpperCase();
    if (code.length !== 6) {
      if (error) error.textContent = 'Enter the 6-character room code.';
      return;
    }
    const button = document.getElementById('arena-join');
    if (button) button.disabled = true;
    try {
      const data = await arenaApi('/rooms/join', { method: 'POST', body: { code } });
      navigate(`/arena/room/${encodeURIComponent(data.roomId)}`);
    } catch (err) {
      if (error) error.textContent = err.message || 'Could not join the room.';
      arenaError(err.message);
    } finally {
      if (button) button.disabled = false;
    }
  }

  /* ======================================================================
   * Room / game page
   * ==================================================================== */
  async function roomView(roomId, token) {
    if (!requireAuth()) return;
    cleanup();
    arena.roomId = String(roomId);
    arena.viewToken = token;
    title('Arena room');
    app.innerHTML = `<div class="view arena-view"><div class="arena-loading"><span class="spinner"></span> Opening the room…</div></div>`;
    try {
      const data = await arenaApi(`/rooms/${encodeURIComponent(arena.roomId)}`);
      if (token !== state.routeToken) return;
      applyState(data, true);
      connectStream();
      arena.timer = setInterval(updateClock, 250);
    } catch (err) {
      if (token !== state.routeToken) return;
      renderRoomError(err);
    }
  }

  function renderRoomError(err) {
    title('Arena room');
    const status = err?.status;
    const message = status === 403
      ? 'You are not a player in this room. Ask the host for the room code and join from the Arena page.'
      : status === 404
        ? 'This room does not exist, or it was cancelled.'
        : (err.message || 'Could not open the room.');
    app.innerHTML = `<div class="view auth-wrap"><div class="auth-card center">
      <div class="eyebrow">Arena</div><h1>Room unavailable</h1>
      <p class="sub">${esc(message)}</p>
      <div class="row" style="justify-content:center"><a class="btn btn-primary" href="/arena?online=1" data-link>Back to Arena</a><a class="btn btn-ghost" href="/dashboard" data-link>Dashboard</a></div>
    </div></div>`;
  }

  function applyState(data, force = false) {
    if (!data || !data.room) return;
    arena.state = data;
    arena.offset = (data.room.serverNow || Date.now()) - Date.now();
    const nextQuestionKey = data.question?.id || '';
    if (nextQuestionKey !== arena.questionKey) {
      arena.questionKey = nextQuestionKey;
      arena.selected = null;
      arena.runResult = null;
      arena.countdownFired = false;
    }
    const phase = [
      data.room.status,
      data.room.currentRound,
      data.question?.id || '',
      data.you?.submitted ? 'submitted' : 'open',
      data.you?.canAnswer ? 'can' : 'wait',
      data.you?.canSubmit ? 'cansubmit' : 'waitsubmit',
      data.you?.finished ? 'finished' : '',
      data.result ? 'result' : '',
      data.players?.length || 0,
    ].join('|');
    if (force || phase !== arena.phaseKey) {
      arena.phaseKey = phase;
      renderRoom(data);
    } else {
      updateDynamic(data);
      updateClock();
    }
    if (data.room.status === 'finished' || data.room.status === 'abandoned') {
      if (arena.stream) { try { arena.stream.close(); } catch (_) {} arena.stream = null; }
      if (arena.poll) { clearInterval(arena.poll); arena.poll = null; }
    }
  }

  function renderRoom(data) {
    const room = data.room;
    if (room.status !== 'playing' && arena.editor) {
      try { arena.editor.dispose(); } catch (_) {}
      arena.editor = null;
    }
    if (room.status === 'lobby') renderLobby(data);
    else if (room.status === 'playing') renderGame(data);
    else if (room.status === 'finished') renderResult(data);
    else renderAbandoned(data);
    updateClock();
  }

  function playersHtml(data, { finished = false } = {}) {
    const rows = [...(data.players || [])].sort((a, b) => (
      b.score - a.score || b.correctCount - a.correctCount || String(a.username).localeCompare(String(b.username))
    ));
    return rows.map((player, index) => `<div class="arena-player ${player.you ? 'you' : ''} ${player.winner ? 'winner' : ''}">
      <span class="arena-player-rank">${finished ? (player.rank || index + 1) : index + 1}</span>
      <span class="arena-avatar">${esc((player.username || '?').slice(0, 1).toUpperCase())}</span>
      <span class="grow"><span class="arena-player-name">${esc(player.username)}${player.you ? ' <span class="tiny muted">(you)</span>' : ''}</span>
        <span class="tiny muted">${player.isHost ? 'Host · ' : ''}${player.finished ? 'finished' : player.submitted ? 'submitted' : 'playing'}</span></span>
      <span class="arena-player-score">${player.score}</span>
      ${player.winner ? '<span class="arena-crown" title="Winner">🏆</span>' : player.submitted ? '<span class="arena-check" title="Submitted this round">✓</span>' : ''}
    </div>`).join('');
  }

  function roundDotsHtml(data) {
    const current = data.room.currentRound || 0;
    return [1, 2, 3, 4, 5].map((round) => {
      const stateClass = round < current ? 'done' : round === current ? 'active' : '';
      return `<span class="arena-dot ${stateClass}" title="Round ${round}: ${esc(roundName(round))}"><span>${round}</span><em>${esc(roundShort(round))}</em></span>`;
    }).join('');
  }

  function renderLobby(data) {
    const room = data.room;
    const isHost = data.you.isHost;
    const enough = data.players.length >= room.minPlayers;
    title(`Lobby ${room.code} · Logic Arena`);
    app.innerHTML = `<div class="view arena-view">
      <div class="arena-room-top">
        <a class="tiny" href="/arena?online=1" data-link>← Arena</a>
        <span class="badge badge-blue">${esc(gameModeLabel(room))}</span>
        <span class="badge badge-neutral">${esc(langName(room.language))}</span>
      </div>
      <div class="arena-lobby-grid">
        <section class="panel arena-lobby-main">
          <div class="arena-lobby-code">
            <span class="field-label">Room code</span>
            <div class="arena-code-block"><strong id="arena-code">${esc(room.code)}</strong><button class="btn btn-ghost btn-sm" id="arena-copy" type="button">Copy</button></div>
            <p class="tiny muted">Share this code with ${room.maxPlayers - 1} other player${room.maxPlayers - 1 === 1 ? '' : 's'}. Everyone must join before the host starts.</p>
          </div>
          <div class="arena-lobby-roster">
            <div class="between"><h2>Players <span class="tiny muted">${data.players.length}/${room.maxPlayers}</span></h2><span class="badge ${enough ? 'badge-green' : 'badge-neutral'}">${enough ? 'Ready' : 'Waiting'}</span></div>
            <div class="arena-player-list">${playersHtml(data)}</div>
          </div>
          <div class="arena-lobby-actions">
            ${isHost
              ? `<button class="btn btn-primary btn-lg" id="arena-start" type="button" ${enough ? '' : 'disabled'}>Start game</button>
                 <button class="btn btn-ghost" id="arena-cancel" type="button">Cancel room</button>
                 ${enough ? '' : '<span class="tiny muted">At least one more player must join.</span>'}`
              : `<span class="arena-waiting"><span class="spinner"></span> Waiting for the host to start…</span>
                 <button class="btn btn-ghost" id="arena-leave" type="button">Leave room</button>`}
          </div>
        </section>
        <aside class="panel arena-lobby-side">
          <h2>What happens next</h2>
          <ol class="arena-steps">
            <li>The host starts a short countdown.</li>
            <li>All players receive the same five questions in the same order.</li>
            <li>Each round has one shared server timer.</li>
            <li>Scores update live; the winner is announced at the end.</li>
          </ol>
          <div class="arena-fair-note">
            <strong>Server-authoritative</strong>
            <span>The browser cannot change the question order, timer, score or winner.</span>
          </div>
        </aside>
      </div>
    </div>`;
    wireLobby(data);
  }

  function wireLobby(data) {
    document.getElementById('arena-copy')?.addEventListener('click', async () => {
      const code = data.room.code;
      try {
        await navigator.clipboard.writeText(code);
        toast('Room code copied.');
      } catch (_) {
        const input = document.createElement('input');
        input.value = code;
        document.body.appendChild(input);
        input.select();
        try { document.execCommand('copy'); toast('Room code copied.'); } catch (__) { toast(`Room code: ${code}`); }
        input.remove();
      }
    });
    document.getElementById('arena-start')?.addEventListener('click', async (event) => {
      const button = event.currentTarget;
      button.disabled = true;
      try {
        const result = await arenaApi(`/rooms/${encodeURIComponent(arena.roomId)}/start`, { method: 'POST' });
        applyState(result.state, true);
      } catch (err) {
        arenaError(err.message);
        button.disabled = false;
      }
    });
    document.getElementById('arena-leave')?.addEventListener('click', async () => {
      try { await arenaApi(`/rooms/${encodeURIComponent(arena.roomId)}/leave`, { method: 'POST' }); } catch (_) {}
      navigate('/arena?online=1');
    });
    document.getElementById('arena-cancel')?.addEventListener('click', async () => {
      if (!window.confirm('Cancel this room for everyone?')) return;
      try { await arenaApi(`/rooms/${encodeURIComponent(arena.roomId)}/cancel`, { method: 'POST' }); } catch (err) { arenaError(err.message); return; }
      navigate('/arena?online=1');
    });
  }

  function renderGame(data) {
    const room = data.room;
    const question = data.question;
    if (!question) {
      app.innerHTML = `<div class="view arena-view"><div class="panel arena-empty"><h1>Round unavailable</h1><p>The server has not published this round yet.</p><a class="btn btn-primary" href="/arena?online=1" data-link>Back to Arena</a></div></div>`;
      return;
    }
    title(`Round ${question.round} · Logic Arena`);
    const submitted = data.you.submitted;
    const isChoice = question.type === 'mcq' || question.type === 'choice';
    app.innerHTML = `<div class="view view-wide arena-view arena-game-view">
      <div class="arena-room-top">
        <a class="tiny" href="/arena?online=1" data-link>← Arena</a>
        <span class="badge badge-blue">Room ${esc(room.code)}</span>
        <span class="badge badge-neutral">${esc(gameModeLabel(room))}</span>
        <span class="badge badge-neutral">${esc(langName(room.language))}</span>
      </div>
      <div class="arena-game-head">
        <div class="arena-round-pill"><span class="arena-round-num">${question.round}</span><div><strong>${esc(question.roundName)}</strong><span>Round ${question.round} of 5 · ${esc(question.languageName)} · ${question.points} pts</span></div></div>
        <div class="arena-clock" id="arena-clock">
          <span class="arena-clock-label" id="arena-timer-label">Time left</span>
          <strong id="arena-timer">--:--</strong>
          <div class="arena-timer-track"><div class="arena-timer-fill" id="arena-timer-fill"></div></div>
        </div>
        <div class="arena-you-score"><span>Your score</span><strong id="arena-you-score">${data.you.score}</strong></div>
      </div>
      <div class="arena-countdown" id="arena-countdown" hidden><span>Round starts in</span><strong id="arena-countdown-value">3</strong></div>

      <div class="arena-game-grid">
        <main class="arena-main">
          <section class="panel arena-question">
            <div class="between"><div><span class="eyebrow">${esc(question.roundShort)} challenge</span><h2>${esc(question.title)}</h2></div><span class="badge badge-green">${question.points} points</span></div>
            <p class="arena-prompt">${esc(question.prompt)}</p>
            ${question.code ? `<pre class="arena-code"><code>${esc(question.code)}</code></pre>` : ''}
            ${question.type === 'code' ? `
              <div class="arena-problem">
                <p>${esc(question.statement || '')}</p>
                <div class="arena-io-grid">
                  <div><span class="field-label">Input</span><p>${esc(question.inputFormat || '')}</p></div>
                  <div><span class="field-label">Output</span><p>${esc(question.outputFormat || '')}</p></div>
                </div>
                ${(question.examples || []).length ? `<div class="arena-examples"><span class="field-label">Examples</span>${question.examples.map((example) => `<div class="arena-example"><span>Input</span><code>${esc(example.input)}</code><span>Output</span><code>${esc(example.output)}</code></div>`).join('')}</div>` : ''}
                ${(question.publicTests || []).length ? `<details class="arena-public-tests"><summary>Visible sample tests (${question.publicTests.length})</summary><div class="arena-cases">${question.publicTests.map((test) => `<div class="arena-case"><span>Input</span><code>${esc(test.input)}</code><span>Expected</span><code>${esc(test.expected)}</code></div>`).join('')}</div></details>` : ''}
              </div>` : ''}
            ${isChoice ? `<div class="arena-options" id="arena-options">
              ${question.options.map((option, index) => `<button type="button" class="arena-option" data-answer="${index}" ${submitted || !data.you.canAnswer ? 'disabled' : ''}>
                <span class="arena-option-letter">${String.fromCharCode(65 + index)}</span><span>${esc(option)}</span>
              </button>`).join('')}
            </div>
            <div class="arena-answer-actions">
              <button class="btn btn-primary btn-lg" id="arena-answer-submit" type="button" ${submitted || !data.you.canAnswer ? 'disabled' : ''}>${submitted ? 'Answer recorded' : 'Submit answer'}</button>
              <span class="tiny muted">${submitted ? 'Waiting for the round to close…' : 'One answer is scored for this round.'}</span>
            </div>` : ''}
            ${submitted ? `<div class="arena-banner"><span class="status-icon status-completed">✓</span><div><strong>Submission recorded</strong><span>${data.you.submissionStatus === 'evaluating' ? 'The evaluator is running. The result appears when the round closes.' : 'You cannot submit again this round. The next round starts automatically.'}</span></div></div>` : ''}
          </section>

          ${question.type === 'code' && !submitted ? `<section class="panel arena-editor-panel">
            <div class="arena-editor-toolbar">
              <span class="lang-chip">${esc(question.languageName)}</span>
              <span class="tiny muted">Ctrl+Enter run samples · Ctrl+Shift+Enter submit</span>
              <div class="arena-editor-actions">
                <button class="btn btn-ghost btn-sm" id="arena-run" type="button" ${data.you.canSubmit ? '' : 'disabled'}>Run samples</button>
                <button class="btn btn-primary btn-sm" id="arena-submit" type="button" ${data.you.canSubmit ? '' : 'disabled'}>Submit final answer</button>
              </div>
            </div>
            <div id="arena-editor" class="editor-host arena-editor"></div>
            <div class="arena-run-output" id="arena-run-output" hidden></div>
          </section>` : ''}

          ${data.roundReview ? renderReview(data.roundReview) : ''}
        </main>

        <aside class="arena-side">
          <section class="panel arena-live-panel">
            <div class="between"><h2>Leaderboard</h2><span class="badge badge-neutral">live</span></div>
            <div class="arena-player-list" id="arena-players">${playersHtml(data)}</div>
          </section>
          <section class="panel arena-rounds-panel">
            <h2>Rounds</h2>
            <div class="arena-round-dots" id="arena-round-dots">${roundDotsHtml(data)}</div>
          </section>
          <section class="panel arena-rules-panel">
            <h2>Scoring</h2>
            <div class="arena-mini-score"><span>MCQ</span><strong>10</strong></div>
            <div class="arena-mini-score"><span>Output</span><strong>15</strong></div>
            <div class="arena-mini-score"><span>Debug</span><strong>20</strong></div>
            <div class="arena-mini-score"><span>Logic</span><strong>30</strong></div>
            <div class="arena-mini-score"><span>Coding</span><strong>30</strong></div>
            <p class="tiny muted mt-1">Speed bonus only on fully correct answers. Coding gets partial credit for passed tests.</p>
          </section>
        </aside>
      </div>
    </div>`;
    wireGame(data);
    if (question.type === 'code' && !submitted) mountEditor(question);
  }

  function wireGame(data) {
    const question = data.question;
    const isChoice = question.type === 'mcq' || question.type === 'choice';
    if (isChoice) {
      document.querySelectorAll('#arena-options [data-answer]').forEach((button) => {
        button.addEventListener('click', () => {
          if (!data.you.canAnswer) return;
          arena.selected = Number(button.dataset.answer);
          document.querySelectorAll('#arena-options [data-answer]').forEach((option) => option.classList.toggle('selected', option === button));
        });
      });
      document.getElementById('arena-answer-submit')?.addEventListener('click', async () => {
        if (arena.selected == null) { arenaError('Choose an option first.'); return; }
        const button = document.getElementById('arena-answer-submit');
        if (button) button.disabled = true;
        try {
          const result = await arenaApi(`/rooms/${encodeURIComponent(arena.roomId)}/answer`, {
            method: 'POST', body: { answer: arena.selected },
          });
          applyState(result.state, true);
        } catch (err) {
          arenaError(err.message);
          if (button) button.disabled = false;
        }
      });
    }
    document.getElementById('arena-run')?.addEventListener('click', runArenaCode);
    document.getElementById('arena-submit')?.addEventListener('click', submitArenaCode);
  }

  async function mountEditor(question) {
    const host = document.getElementById('arena-editor');
    if (!host) return;
    if (arena.editor) { try { arena.editor.dispose(); } catch (_) {} arena.editor = null; }
    const round = question.round;
    const initial = arena.drafts[round] ?? question.starterCode ?? '';
    try {
      await ensureMonaco();
      if (!document.getElementById('arena-editor') || arena.state?.question?.id !== question.id) return;
      defineIdeTheme(window.monaco);
      arena.editor = window.monaco.editor.create(host, {
        value: initial,
        language: MONACO_LANGUAGE[question.language] || 'java',
        theme: 'plt-dark',
        automaticLayout: true,
        minimap: { enabled: false },
        fontSize: 15,
        lineHeight: 24,
        fontFamily: 'Cascadia Code, JetBrains Mono, Consolas, monospace',
        scrollBeyondLastLine: false,
        smoothScrolling: true,
        padding: { top: 12, bottom: 12 },
        renderLineHighlight: 'line',
        tabSize: 4,
        insertSpaces: true,
        wordWrap: 'off',
        scrollbar: { verticalScrollbarSize: 9, horizontalScrollbarSize: 9 },
        matchBrackets: 'always',
        autoClosingBrackets: 'always',
        autoClosingQuotes: 'always',
        autoIndent: 'full',
        bracketPairColorization: { enabled: true },
        guides: { bracketPairs: true, indentation: true },
        folding: true,
        quickSuggestions: { other: true, comments: false, strings: false },
        tabCompletion: 'on',
        suggestOnTriggerCharacters: true,
      });
      arena.editor.onDidChangeModelContent(() => {
        arena.drafts[round] = arena.editor.getValue();
      });
      arena.editor.addCommand(window.monaco.KeyMod.CtrlCmd | window.monaco.KeyCode.Enter, () => runArenaCode());
      arena.editor.addCommand(window.monaco.KeyMod.CtrlCmd | window.monaco.KeyMod.Shift | window.monaco.KeyCode.Enter, () => submitArenaCode());
    } catch (_) {
      host.innerHTML = '<textarea id="arena-fallback-editor" class="fallback-editor" spellcheck="false" aria-label="Code editor"></textarea>';
      const textarea = document.getElementById('arena-fallback-editor');
      if (!textarea) return;
      textarea.value = initial;
      textarea.addEventListener('input', () => { arena.drafts[round] = textarea.value; });
    }
  }

  function getArenaCode() {
    if (arena.editor) return arena.editor.getValue();
    return document.getElementById('arena-fallback-editor')?.value || '';
  }

  function renderRunOutput(result) {
    const output = document.getElementById('arena-run-output');
    if (!output) return;
    output.hidden = false;
    const status = result.status || 'error';
    const statusClass = status === 'accepted' ? 'badge-green' : status === 'wrong_answer' ? 'badge-l2' : 'badge-l3';
    const cases = result.cases || [];
    output.innerHTML = `<div class="between"><div><strong>Sample run</strong><span class="tiny muted"> ${result.passed}/${result.total} public tests · ${formatDuration(result.durationMs)} · ${esc(result.executionMode || 'local')}</span></div><span class="badge ${statusClass}">${esc(status.replace(/_/g, ' '))}</span></div>
      <p class="tiny muted mt-1">${esc(result.summary || '')}</p>
      ${result.stderr ? `<pre class="arena-stderr">${esc(result.stderr)}</pre>` : ''}
      ${cases.length ? `<div class="arena-cases">${cases.map((test) => `<div class="arena-case ${test.pass ? 'pass' : 'fail'}"><span>${test.pass ? '✓' : '✗'} ${test.hidden ? 'hidden test' : 'sample'}</span>${test.hidden ? '<code>hidden</code>' : `<span>Input</span><code>${esc(test.input || '')}</code><span>Expected</span><code>${esc(test.expected || '')}</code><span>Actual</span><code>${esc(test.actual || '')}</code>`}</div>`).join('')}</div>` : ''}`;
  }

  async function runArenaCode() {
    if (arena.running || arena.submitting) return;
    if (!arena.state?.you?.canSubmit) { arenaError('The round has not started yet or is closed.'); return; }
    const code = getArenaCode();
    if (!code.trim()) { arenaError('Write some code first.'); return; }
    arena.running = true;
    const button = document.getElementById('arena-run');
    if (button) { button.disabled = true; button.textContent = 'Running…'; }
    const output = document.getElementById('arena-run-output');
    if (output) { output.hidden = false; output.innerHTML = '<span class="tiny muted">Running public sample tests…</span>'; }
    try {
      const result = await arenaApi(`/rooms/${encodeURIComponent(arena.roomId)}/run`, { method: 'POST', body: { code } });
      renderRunOutput(result);
    } catch (err) {
      if (output) output.innerHTML = `<div class="arena-stderr">${esc(err.message)}</div>`;
      arenaError(err.message);
    } finally {
      arena.running = false;
      if (button) { button.disabled = false; button.textContent = 'Run samples'; }
    }
  }

  async function submitArenaCode() {
    if (arena.running || arena.submitting) return;
    if (!arena.state?.you?.canSubmit) { arenaError('The round has not started yet or is closed.'); return; }
    const code = getArenaCode();
    if (!code.trim()) { arenaError('Write some code first.'); return; }
    arena.submitting = true;
    const runButton = document.getElementById('arena-run');
    const submitButton = document.getElementById('arena-submit');
    if (runButton) runButton.disabled = true;
    if (submitButton) { submitButton.disabled = true; submitButton.textContent = 'Evaluating…'; }
    try {
      const result = await arenaApi(`/rooms/${encodeURIComponent(arena.roomId)}/submit`, { method: 'POST', body: { code } });
      toast('Submission recorded.');
      applyState(result.state, true);
    } catch (err) {
      arenaError(err.message);
      if (submitButton) { submitButton.disabled = false; submitButton.textContent = 'Submit final answer'; }
    } finally {
      arena.submitting = false;
      if (runButton) runButton.disabled = false;
    }
  }

  function updateDynamic(data) {
    const score = document.getElementById('arena-you-score');
    if (score) score.textContent = data.you.score;
    const players = document.getElementById('arena-players');
    if (players) players.innerHTML = playersHtml(data);
    const dots = document.getElementById('arena-round-dots');
    if (dots) dots.innerHTML = roundDotsHtml(data);
    const answerButton = document.getElementById('arena-answer-submit');
    if (answerButton && (data.you.submitted || !data.you.canAnswer)) answerButton.disabled = true;
    document.querySelectorAll('#arena-options [data-answer]').forEach((button) => {
      if (data.you.submitted || !data.you.canAnswer) button.disabled = true;
    });
  }

  function updateClock() {
    const data = arena.state;
    if (!data) return;
    const room = data.room;
    const timer = document.getElementById('arena-timer');
    const label = document.getElementById('arena-timer-label');
    const fill = document.getElementById('arena-timer-fill');
    const countdown = document.getElementById('arena-countdown');
    const countdownValue = document.getElementById('arena-countdown-value');
    if (!timer) return;
    if (room.status === 'lobby') {
      timer.textContent = 'Lobby';
      if (label) label.textContent = 'Waiting';
      if (fill) fill.style.width = '0%';
      if (countdown) countdown.hidden = true;
      return;
    }
    if (room.status !== 'playing') {
      timer.textContent = room.status === 'finished' ? 'Final' : '—';
      if (label) label.textContent = room.status === 'finished' ? 'Game over' : 'Closed';
      if (fill) fill.style.width = '0%';
      if (countdown) countdown.hidden = true;
      return;
    }
    const now = Date.now() + arena.offset;
    const start = Number(room.roundStartedAt) || 0;
    const deadline = Number(room.roundDeadlineAt) || 0;
    if (now < start) {
      const remaining = Math.max(0, start - now);
      timer.textContent = formatClock(remaining);
      if (label) label.textContent = 'Starts in';
      if (fill) fill.style.width = '100%';
      if (countdown) {
        countdown.hidden = false;
        if (countdownValue) countdownValue.textContent = String(Math.max(1, Math.ceil(remaining / 1000)));
      }
      if (!arena.countdownFired && remaining <= 0) {
        arena.countdownFired = true;
        refreshArena();
      }
      return;
    }
    if (countdown) countdown.hidden = true;
    const remaining = Math.max(0, deadline - now);
    timer.textContent = formatClock(remaining);
    timer.classList.toggle('urgent', remaining <= 10000);
    if (label) label.textContent = remaining > 0 ? 'Time left' : 'Time up';
    const duration = Math.max(1, deadline - start);
    if (fill) fill.style.width = `${Math.max(0, Math.min(100, (remaining / duration) * 100))}%`;
    if (remaining <= 0 && !arena.countdownFired) {
      arena.countdownFired = true;
      const submit = document.getElementById('arena-submit');
      const answer = document.getElementById('arena-answer-submit');
      if (submit) submit.disabled = true;
      if (answer) answer.disabled = true;
      refreshArena();
    }
  }

  function renderAbandoned(data) {
    title('Room closed · Logic Arena');
    app.innerHTML = `<div class="view auth-wrap"><div class="auth-card center">
      <div class="eyebrow">Arena</div><h1>This room was closed</h1>
      <p class="sub">The host cancelled the lobby, or the room expired before the game started.</p>
      <div class="row" style="justify-content:center"><a class="btn btn-primary" href="/arena?online=1" data-link>Back to Arena</a><a class="btn btn-ghost" href="/dashboard" data-link>Dashboard</a></div>
    </div></div>`;
  }

  function renderReview(review) {
    const statusClass = review.status === 'accepted' || review.status === 'correct' ? 'badge-green' : review.status === 'timeout' ? 'badge-neutral' : 'badge-l3';
    return `<details class="arena-review panel" ${review.round === 5 ? 'open' : ''}>
      <summary>
        <span class="arena-round-num">${review.round}</span>
        <span class="grow"><strong>${esc(review.roundName)} · ${esc(review.questionTitle)}</strong><span class="tiny muted">${esc(langName(review.language))} · ${review.points}/${review.maxPoints} pts${review.speedBonus ? ` + ${review.speedBonus} speed` : ''}</span></span>
        <span class="badge ${statusClass}">${esc(String(review.status).replace(/_/g, ' '))}</span>
        <span class="arena-review-score">${review.total}<span>/${review.maxPoints + Math.round(review.maxPoints * 0.2)}</span></span>
      </summary>
      <div class="arena-review-body">
        <p class="arena-prompt">${esc(review.prompt)}</p>
        ${review.code ? `<pre class="arena-code"><code>${esc(review.code)}</code></pre>` : ''}
        ${review.type === 'mcq' || review.type === 'choice' ? `<div class="arena-review-answer">
          ${review.selectedAnswer != null ? `<div><span>Your answer</span><strong>${esc(review.options?.[review.selectedAnswer] || '—')}</strong></div>` : '<div><span>Your answer</span><strong>No answer</strong></div>'}
          <div><span>Correct answer</span><strong class="arena-correct-text">${esc(review.correctAnswerText || '—')}</strong></div>
        </div>` : ''}
        ${review.type === 'code' ? `<div class="arena-review-answer">
          <div><span>Tests passed</span><strong>${review.passed ?? 0}/${review.totalTests ?? 0}</strong></div>
          <div><span>Execution</span><strong>${esc(review.status)}</strong></div>
        </div>
        ${review.cases?.length ? `<div class="arena-cases">${review.cases.map((test) => `<div class="arena-case ${test.pass ? 'pass' : 'fail'}"><span>${test.pass ? '✓' : '✗'} ${test.hidden ? 'hidden test' : 'public test'}</span>${test.hidden ? '<code>hidden</code>' : `<span>Input</span><code>${esc(test.input || '')}</code><span>Expected</span><code>${esc(test.expected || '')}</code><span>Actual</span><code>${esc(test.actual || '')}</code>`}</div>`).join('')}</div>` : ''}
        ${review.summary ? `<p class="tiny muted mt-1">${esc(review.summary)}</p>` : ''}
        ${review.stderr ? `<pre class="arena-stderr">${esc(review.stderr)}</pre>` : ''}` : ''}
        ${review.explanation ? `<div class="arena-explanation"><strong>Explanation</strong><p>${esc(review.explanation)}</p></div>` : ''}
        ${review.reference ? `<details class="arena-reference"><summary>Reference solution</summary><pre class="arena-code"><code>${esc(review.reference)}</code></pre></details>` : ''}
      </div>
    </details>`;
  }

  function renderResult(data) {
    const result = data.result;
    const room = data.room;
    const winners = result?.winners || [];
    const tie = Boolean(result?.tie);
    const youWon = Boolean(data.you.winner);
    title('Result · Logic Arena');
    const headline = tie
      ? `It’s a tie: ${winners.join(' & ')}`
      : room.mode === 'solo'
        ? (youWon ? 'You win!' : 'Game complete')
        : `${winners[0] || 'No winner'} wins!`;
    app.innerHTML = `<div class="view arena-view arena-result-view">
      <div class="arena-room-top">
        <a class="tiny" href="/arena?online=1" data-link>← Arena</a>
        <span class="badge badge-blue">Room ${esc(room.code)}</span>
        <span class="badge badge-neutral">${esc(gameModeLabel(room))}</span>
        <span class="badge badge-neutral">${esc(langName(room.language))}</span>
      </div>
      <section class="arena-winner-card ${youWon ? 'you-won' : ''}">
        <div class="arena-winner-icon" aria-hidden="true">${youWon ? '🏆' : tie ? '🤝' : '🎯'}</div>
        <span class="eyebrow">Final result</span>
        <h1>${esc(headline)}</h1>
        <p>${room.mode === 'solo' ? `You scored <strong>${data.you.score}</strong> of ${result?.maxScore || 0} points.` : `Highest score wins. Equal scores are separated by completion time; equal score and time is a tie.`}</p>
        <div class="arena-result-actions">
          <button class="btn btn-primary btn-lg" id="arena-play-again" type="button">Play again</button>
          <a class="btn btn-ghost btn-lg" href="/arena?online=1" data-link>Back to Arena</a>
          <a class="btn btn-ghost btn-lg" href="/dashboard" data-link>Dashboard</a>
        </div>
      </section>

      <div class="arena-result-grid">
        <section class="panel arena-podium-panel">
          <div class="between"><div><h2>Leaderboard</h2><p class="panel-sub">Score, then completion time.</p></div><span class="badge badge-green">${result?.leaderboard?.length || 0} players</span></div>
          <div class="arena-podium">
            ${(result?.leaderboard || []).map((row) => `<div class="arena-podium-row ${row.you ? 'you' : ''} ${row.winner ? 'winner' : ''}">
              <span class="arena-podium-rank">${row.winner ? '🏆' : `#${row.rank}`}</span>
              <span class="arena-avatar">${esc((row.username || '?').slice(0, 1).toUpperCase())}</span>
              <span class="grow"><strong>${esc(row.username)}${row.you ? ' <span class="tiny muted">(you)</span>' : ''}</strong><span class="tiny muted">${row.correctCount} correct · ${formatDuration(row.completionMs)}</span></span>
              <span class="arena-podium-score">${row.score}<span>/${result.maxScore}</span></span>
            </div>`).join('')}
          </div>
        </section>
        <section class="panel arena-result-summary">
          <h2>Your game</h2>
          <div class="arena-result-stats">
            <div><strong>${data.you.score}</strong><span>points</span></div>
            <div><strong>${data.you.correctCount}</strong><span>correct rounds</span></div>
            <div><strong>${data.you.rank ? `#${data.you.rank}` : '—'}</strong><span>rank</span></div>
            <div><strong>${formatDuration(result?.leaderboard?.find((row) => row.you)?.completionMs)}</strong><span>completion</span></div>
          </div>
          <p class="tiny muted mt-2">${tie ? 'The top players have identical score and completion time, so the game is a tie.' : 'The winner is the highest score. If scores are equal, the faster completion time wins.'}</p>
        </section>
      </div>

      <section class="arena-review-section">
        <div class="section-head"><div><h2>Round review</h2><p>Answers and explanations are revealed only after the game has finished.</p></div></div>
        ${(result?.reviews || []).map(renderReview).join('')}
      </section>
    </div>`;
    document.getElementById('arena-play-again')?.addEventListener('click', () => {
      const params = new URLSearchParams({ online: '1', mode: room.mode, language: room.language });
      if (room.mode === 'multi') params.set('maxPlayers', String(room.maxPlayers));
      navigate(`/arena?${params.toString()}`);
    });
  }

  /* ======================================================================
   * Transport
   * ==================================================================== */
  function connectStream() {
    if (!arena.roomId) return;
    if (!window.EventSource) { startPolling(); return; }
    try {
      const stream = new EventSource(`/api/arena/rooms/${encodeURIComponent(arena.roomId)}/stream`);
      arena.stream = stream;
      stream.addEventListener('state', (event) => {
        try {
          const data = JSON.parse(event.data);
          if (arena.roomId) applyState(data);
        } catch (_) { /* ignore malformed frame */ }
      });
      stream.addEventListener('error', () => {
        try { stream.close(); } catch (_) {}
        if (arena.stream === stream) arena.stream = null;
        if (arena.state?.room?.status === 'playing' || arena.state?.room?.status === 'lobby') startPolling();
      });
    } catch (_) {
      startPolling();
    }
  }

  function startPolling() {
    if (arena.poll || !arena.roomId) return;
    arena.poll = setInterval(refreshArena, 1500);
  }

  async function refreshArena() {
    if (!arena.roomId) return;
    try {
      const data = await arenaApi(`/rooms/${encodeURIComponent(arena.roomId)}`);
      if (arena.roomId) applyState(data);
    } catch (err) {
      if (err.status === 403 || err.status === 404) {
        if (arena.poll) { clearInterval(arena.poll); arena.poll = null; }
        renderRoomError(err);
      }
    }
  }

  window.PLT_Arena = { view, roomView, cleanup };
})();
