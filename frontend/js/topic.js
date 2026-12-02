const sessionId = sessionStorage.getItem('sessionId');
const topicId = window.location.pathname.split('/topic/')[1];

if (!sessionId) {
  window.location.href = '/';
}

const backBtn = document.getElementById('backBtn');
const topicIcon = document.getElementById('topicIcon');
const topicTitle = document.getElementById('topicTitle');
const topicMeta = document.getElementById('topicMeta');
const difficultyGrid = document.getElementById('difficultyGrid');

if (backBtn) {
  backBtn.addEventListener('click', () => {
    window.location.href = '/dashboard';
  });
}

async function loadTopic() {
  try {
    const [topicRes, progressRes] = await Promise.all([
      fetch(`/api/topics/${topicId}`),
      fetch(`/api/progress/${sessionId}`)
    ]);

    const data = await topicRes.json();
    const userProgress = await progressRes.json() || {};

    if (data.error) {
      showToast(data.error, 'error');
      setTimeout(() => window.location.href = '/dashboard', 2000);
      return;
    }

    if (data.topic.icon && data.topic.icon.endsWith('.svg')) {
      topicIcon.innerHTML = `<img src="${data.topic.icon}" class="header-thumbnail" alt="${data.topic.name}" />`;
    } else {
      topicIcon.textContent = data.topic.icon || '📦';
    }
    topicTitle.textContent = data.topic.name;
    topicMeta.textContent = `Total: ${data.totalQuestions} questions (Basic: 15, Intermediate: 20, Difficult: 30)`;

    const topicUserProgress = userProgress[topicId] || {};
    renderDifficulties(data.difficulties, data.topic.id, topicUserProgress);
  } catch (err) {
    console.error('Failed to load topic:', err);
    showToast('Failed to load topic', 'error');
  }
}

function renderDifficulties(difficulties, topicId, topicUserProgress) {
  difficultyGrid.innerHTML = '';

  difficulties.forEach(diff => {
    const card = document.createElement('div');
    card.className = 'difficulty-card';
    card.style.setProperty('--difficulty-color', diff.color);

    const completedArray = topicUserProgress[diff.id] || [];
    const completedCount = completedArray.length;
    const totalCount = diff.actualCount || diff.count;
    const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    card.innerHTML = `
      <h3 class="difficulty-name">${diff.name}</h3>
      <p class="difficulty-count">${totalCount} Questions Total</p>
      <div class="difficulty-progress">
        Progress: ${completedCount} / ${totalCount} completed (${percentage}%)
      </div>
      <div class="progress-bar" style="margin-top: 10px;">
        <div class="progress-fill" style="width: ${percentage}%;"></div>
      </div>
    `;

    card.addEventListener('click', () => {
      if (totalCount > 0) {
        window.location.href = `/question/${topicId}/${diff.id}/1`;
      } else {
        showToast(`No questions available for ${diff.name} yet`, 'warning');
      }
    });

    difficultyGrid.appendChild(card);
  });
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
  }, 4000);
}

loadTopic();