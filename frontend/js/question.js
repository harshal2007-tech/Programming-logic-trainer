document.addEventListener('DOMContentLoaded', async () => {
  const sessionId = sessionStorage.getItem('sessionId');
  const pathParts = window.location.pathname.split('/question/')[1].split('/');
  const topicId = pathParts[0];
  const difficulty = pathParts[1];
  let questionId = parseInt(pathParts[2]);
  
  if (!sessionId) {
    window.location.href = '/';
    return;
  }
  
  // DOM Elements
  const topicName = document.getElementById('topicName');
  const difficultyBadge = document.getElementById('difficultyBadge');
  const questionCounter = document.getElementById('questionCounter');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const questionPanel = document.getElementById('questionPanel');
  const codeEditor = document.getElementById('codeEditor');
  const runBtn = document.getElementById('runBtn');
  const checkBtn = document.getElementById('checkBtn');
  const resetBtn = document.getElementById('resetBtn');
  const clearBtn = document.getElementById('clearBtn');
  const hintBtn = document.getElementById('hintBtn');
  const solutionBtn = document.getElementById('solutionBtn');
  const outputContent = document.getElementById('outputContent');
  const executionTime = document.getElementById('executionTime');
  const resultBanner = document.getElementById('resultBanner');
  const resultIcon = document.getElementById('resultIcon');
  const resultMessage = document.getElementById('resultMessage');
  const comparison = document.getElementById('comparison');
  const expectedOutputElem = document.getElementById('expectedOutput');
  const actualOutputElem = document.getElementById('actualOutput');
  const solutionModal = document.getElementById('solutionModal');
  const solutionClose = document.getElementById('solutionClose');
  const solutionBody = document.getElementById('solutionBody');
  
  let allQuestions = [];
  let currentHintIndex = -1;
  let questionData = null;
  
  // Initialize
  await loadQuestions();
  await loadQuestion(questionId);
  
  // Event Listeners
  if (prevBtn) prevBtn.addEventListener('click', () => navigateQuestion(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => navigateQuestion(1));
  if (runBtn) runBtn.addEventListener('click', () => executeCode(false));
  if (checkBtn) checkBtn.addEventListener('click', () => executeCode(true));
  
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (questionData && questionData.starterCode) {
        codeEditor.value = questionData.starterCode;
        sessionStorage.removeItem(`code_${topicId}_${difficulty}_${questionId}`);
        showToast('Code reset to starter code', 'info');
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      codeEditor.value = '';
      clearOutput();
    });
  }

  if (hintBtn) hintBtn.addEventListener('click', showNextHint);
  if (solutionBtn) solutionBtn.addEventListener('click', showSolution);
  if (solutionClose) solutionClose.addEventListener('click', () => solutionModal.classList.remove('visible'));
  if (solutionModal) {
    solutionModal.addEventListener('click', (e) => {
      if (e.target === solutionModal) solutionModal.classList.remove('visible');
    });
  }
  
  if (codeEditor) {
    codeEditor.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const start = codeEditor.selectionStart;
        const end = codeEditor.selectionEnd;
        codeEditor.value = codeEditor.value.substring(0, start) + '    ' + codeEditor.value.substring(end);
        codeEditor.selectionStart = codeEditor.selectionEnd = start + 4;
      }
    });

    codeEditor.addEventListener('input', () => {
      sessionStorage.setItem(`code_${topicId}_${difficulty}_${questionId}`, codeEditor.value);
    });
  }
  
  async function loadQuestions() {
    try {
      const res = await fetch(`/api/questions/${topicId}/${difficulty}`);
      allQuestions = await res.json();
      updateNavigation();
    } catch (err) {
      console.error('Failed to load questions:', err);
      showToast('Failed to load questions', 'error');
    }
  }
  
  async function loadQuestion(id) {
    try {
      showLoading(true);
      const res = await fetch(`/api/questions/${topicId}/${difficulty}/${id}`);
      questionData = await res.json();
      
      if (questionData.error) {
        showToast(questionData.error, 'error');
        return;
      }
      
      renderQuestion(questionData);
      currentHintIndex = -1;
      clearOutput();
      updateNavigation();
    } catch (err) {
      console.error('Failed to load question:', err);
      showToast('Failed to load question', 'error');
    } finally {
      showLoading(false);
    }
  }
  
  function renderQuestion(q) {
    if (topicName) topicName.textContent = q.topic;
    if (difficultyBadge) {
      difficultyBadge.textContent = q.difficulty.charAt(0).toUpperCase() + q.difficulty.slice(1);
      difficultyBadge.className = `question-difficulty ${q.difficulty}`;
    }
    if (questionCounter) {
      questionCounter.textContent = `Question ${q.id} / ${allQuestions.length}`;
    }
    
    let instructionsHtml = '';
    if (q.instructions && q.instructions.length > 0) {
      instructionsHtml = `
        <div class="instructions">
          <h3>Instructions</h3>
          <ul>${q.instructions.map(i => `<li>${escapeHtml(i)}</li>`).join('')}</ul>
        </div>
      `;
    }
    
    let ioHtml = '';
    if (q.exampleInput !== undefined || q.expectedOutput !== undefined) {
      ioHtml = `
        <div class="io-section">
          <div class="io-box">
            <h4>Example Input</h4>
            <pre>${escapeHtml(q.exampleInput || 'No input required')}</pre>
          </div>
          <div class="io-box">
            <h4>Expected Output</h4>
            <pre>${escapeHtml(q.expectedOutput || '')}</pre>
          </div>
        </div>
      `;
    }
    
    let hintsHtml = '';
    if (q.hints && q.hints.length > 0) {
      hintsHtml = `
        <div class="hints-section">
          <h3>Progressive Hints</h3>
          <div class="hints-container">
            ${q.hints.map((h, i) => `
              <div class="hint-item" id="hint-step-${i}" style="display: none;">
                <span class="hint-badge">Hint ${i + 1} of ${q.hints.length}</span>
                <p>${escapeHtml(h)}</p>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }
    
    questionPanel.innerHTML = `
      <div class="problem-section">
        <h2 class="problem-title">${escapeHtml(q.title || `Question ${q.id}`)}</h2>
        <div class="problem-statement">${escapeHtml(q.question)}</div>
      </div>
      ${instructionsHtml}
      ${ioHtml}
      ${hintsHtml}
    `;
    
    // Load saved code from sessionStorage
    const savedCode = sessionStorage.getItem(`code_${topicId}_${difficulty}_${q.id}`);
    if (savedCode) {
      codeEditor.value = savedCode;
    } else if (q.starterCode) {
      codeEditor.value = q.starterCode;
    }
  }
  
  function updateNavigation() {
    const currentIndex = allQuestions.findIndex(q => q.id === questionId);
    if (prevBtn) prevBtn.disabled = currentIndex <= 0;
    if (nextBtn) nextBtn.disabled = currentIndex >= allQuestions.length - 1;
  }
  
  function navigateQuestion(direction) {
    const currentIndex = allQuestions.findIndex(q => q.id === questionId);
    const newIndex = currentIndex + direction;
    
    if (newIndex >= 0 && newIndex < allQuestions.length) {
      questionId = allQuestions[newIndex].id;
      window.history.pushState({}, '', `/question/${topicId}/${difficulty}/${questionId}`);
      loadQuestion(questionId);
    }
  }
  
  async function executeCode(isCheck) {
    const code = codeEditor.value.trim();
    if (!code) {
      showToast('Please write some code first', 'warning');
      return;
    }
    
    // Save code
    sessionStorage.setItem(`code_${topicId}_${difficulty}_${questionId}`, code);
    
    const input = questionData.exampleInput || '';
    const startTime = Date.now();
    
    setButtonsLoading(true);
    clearResult();
    
    try {
      const res = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, input })
      });
      
      const data = await res.json();
      const time = Date.now() - startTime;
      if (executionTime) executionTime.textContent = `${time}ms`;
      
      if (data.compilationError) {
        outputContent.className = 'output-content error';
        outputContent.textContent = data.error;
      } else if (data.error && !data.success) {
        outputContent.className = 'output-content error';
        outputContent.textContent = data.error;
      } else {
        outputContent.className = 'output-content success';
        outputContent.textContent = data.output || '(no output)';
      }
      
      if (isCheck && questionData) {
        checkAnswer(data.output || '', questionData.expectedOutput || '');
      }
    } catch (err) {
      console.error('Execution error:', err);
      outputContent.className = 'output-content error';
      outputContent.textContent = 'Execution failed: ' + err.message;
    } finally {
      setButtonsLoading(false);
    }
  }
  
  function checkAnswer(actualOutput, expectedOutput) {
    const normalizedActual = normalizeOutput(actualOutput);
    const normalizedExpected = normalizeOutput(expectedOutput);
    
    const isCorrect = normalizedActual === normalizedExpected || normalizedActual.includes(normalizedExpected);
    
    resultBanner.className = `result-banner ${isCorrect ? 'success' : 'error'}`;
    resultIcon.textContent = isCorrect ? '✓' : '✗';
    resultMessage.textContent = isCorrect ? 'CORRECT! Excellent logic.' : 'INCORRECT. Compare outputs below.';
    resultBanner.style.display = 'flex';
    
    if (!isCorrect) {
      comparison.classList.remove('hidden');
      if (expectedOutputElem) expectedOutputElem.textContent = expectedOutput;
      if (actualOutputElem) actualOutputElem.textContent = actualOutput || '(no output)';
    } else {
      comparison.classList.add('hidden');
      saveProgress(true);
      showToast('Progress saved! Question marked complete.', 'success');
    }
  }
  
  function normalizeOutput(output) {
    return output
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .join('\n');
  }
  
  function clearOutput() {
    outputContent.textContent = '';
    outputContent.className = 'output-content';
    if (executionTime) executionTime.textContent = '';
    clearResult();
  }
  
  function clearResult() {
    resultBanner.style.display = 'none';
    resultBanner.className = 'result-banner';
    comparison.classList.add('hidden');
  }
  
  function setButtonsLoading(loading) {
    [runBtn, checkBtn, resetBtn, clearBtn, hintBtn, solutionBtn].forEach(btn => {
      if (btn) btn.disabled = loading;
    });
    if (loading) {
      if (runBtn) runBtn.textContent = 'Running...';
      if (checkBtn) checkBtn.textContent = 'Checking...';
    } else {
      if (runBtn) runBtn.textContent = '▶ Run Code';
      if (checkBtn) checkBtn.textContent = '✓ Check Answer';
    }
  }
  
  function showLoading(loading) {
    if (loading) {
      questionPanel.innerHTML = '<div style="text-align:center; padding:40px; color:var(--fg-muted);">Loading question...</div>';
    }
  }
  
  function showNextHint() {
    if (!questionData || !questionData.hints || questionData.hints.length === 0) {
      showToast('No hints available for this question.', 'info');
      return;
    }
    
    currentHintIndex++;
    if (currentHintIndex >= questionData.hints.length) {
      currentHintIndex = 0;
    }
    
    for (let i = 0; i < questionData.hints.length; i++) {
      const hintElem = document.getElementById(`hint-step-${i}`);
      if (hintElem) {
        hintElem.style.display = (i <= currentHintIndex) ? 'block' : 'none';
      }
    }
    
    showToast(`Showing Hint ${currentHintIndex + 1} of ${questionData.hints.length}`, 'info');
  }
  
  async function showSolution() {
    try {
      const res = await fetch(`/api/solution/${topicId}/${difficulty}/${questionId}`);
      const data = await res.json();
      
      if (data.error) {
        showToast(data.error, 'error');
        return;
      }
      
      solutionBody.innerHTML = `
        <div class="solution-section">
          <h4>Verified Java Solution</h4>
          <pre>${escapeHtml(data.solution)}</pre>
        </div>
        <div class="solution-section">
          <h4>Solution Explanation</h4>
          <p>${escapeHtml(data.explanation)}</p>
        </div>
        <div class="solution-section">
          <h4>Key Concepts Covered</h4>
          <p>${data.concepts ? data.concepts.map(c => `<span class="concept-tag">${escapeHtml(c)}</span>`).join(' ') : 'N/A'}</p>
        </div>
        <div class="solution-section">
          <h4>Expected Output</h4>
          <pre>${escapeHtml(data.expectedOutput || '')}</pre>
        </div>
      `;
      
      solutionModal.classList.add('visible');
    } catch (err) {
      console.error('Failed to load solution:', err);
      showToast('Failed to load solution', 'error');
    }
  }
  
  async function saveProgress(completed) {
    try {
      await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          topicId,
          difficulty,
          questionId,
          completed
        })
      });
    } catch (err) {
      console.error('Failed to save progress:', err);
    }
  }
  
  function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('removing');
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }
  
  function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
});