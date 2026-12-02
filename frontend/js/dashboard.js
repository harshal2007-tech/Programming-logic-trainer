document.addEventListener('DOMContentLoaded', async () => {
  const sessionId = sessionStorage.getItem('sessionId');
  const username = sessionStorage.getItem('username');
  
  if (!sessionId) {
    window.location.href = '/';
    return;
  }
  
  const usernameDisplay = document.getElementById('usernameDisplay');
  const logoutBtn = document.getElementById('logoutBtn');
  const topicsGrid = document.getElementById('topicsGrid');
  
  usernameDisplay.textContent = username || 'Student';
  
  logoutBtn.addEventListener('click', () => {
    sessionStorage.clear();
    window.location.href = '/';
  });
  
  async function loadTopics() {
    try {
      const [topicsRes, progressRes] = await Promise.all([
        fetch('/api/topics'),
        fetch(`/api/progress/${sessionId}`)
      ]);
      
      const topics = await topicsRes.json();
      const progress = await progressRes.json();
      
      renderTopics(topics, progress || {});
    } catch (err) {
      console.error('Failed to load topics:', err);
      showToast('Failed to load topics', 'error');
    }
  }
  
  function renderTopics(topics, progress) {
    topicsGrid.innerHTML = '';
    
    topics.forEach(topic => {
      const topicProgress = progress[topic.id] || {};
      let completed = 0;
      let total = 0;
      
      ['basic', 'intermediate', 'difficult'].forEach(diff => {
        const diffProgress = topicProgress[diff] || [];
        completed += diffProgress.length;
        total += diff === 'basic' ? 15 : diff === 'intermediate' ? 20 : 30;
      });
      
      const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
      
      const iconHtml = topic.icon.endsWith('.svg')
        ? `<img class="topic-thumbnail" src="${topic.icon}" alt="${topic.name}" />`
        : `<span class="topic-icon">${topic.icon}</span>`;

      const card = document.createElement('div');
      card.className = 'topic-card';
      card.innerHTML = `
        <div class="topic-thumbnail-wrapper">
          ${iconHtml}
        </div>
        <h3 class="topic-name">${topic.name}</h3>
        <div class="topic-progress">
          <div class="progress-bar">
            <div class="progress-fill" style="width: ${percentage}%"></div>
          </div>
          <span class="progress-text">${completed} / ${total} questions completed</span>
        </div>
      `;
      card.addEventListener('click', () => {
        window.location.href = `/topic/${topic.id}`;
      });
      topicsGrid.appendChild(card);
    });
  }
  
  function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('removing');
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }
  
  // Validate session
  try {
    const res = await fetch('/api/validate-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId })
    });
    const data = await res.json();
    if (!data.valid) {
      sessionStorage.clear();
      window.location.href = '/';
      return;
    }
  } catch (err) {
    console.error('Session validation failed:', err);
    window.location.href = '/';
    return;
  }
  
  await loadTopics();
});