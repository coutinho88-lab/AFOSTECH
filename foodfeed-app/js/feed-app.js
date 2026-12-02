/**
 * AFOSTECH Food Science Feed - Standalone Application Script
 * Public food science stream with likes, reposts, comments, direct messages, and innovator posting.
 */

const AppState = {
  feedPosts: [],
  selectedFeedTopic: 'all',
  selectedFeedMedia: 'all',
  feedSearchQuery: '',
  feedSortBy: 'recent',
  innovatorMessages: [],
  currentStudentUser: null
};

document.addEventListener('DOMContentLoaded', () => {
  loadFeedData();
  setupFeedEventListeners();
  updateFeedAuthButtons();
  renderFeed();
});

function loadFeedData() {
  try {
    const savedPosts = localStorage.getItem('afostech_feed_posts');
    if (savedPosts) {
      AppState.feedPosts = JSON.parse(savedPosts);
    } else {
      AppState.feedPosts = JSON.parse(JSON.stringify((typeof FEED_DATA !== 'undefined' && FEED_DATA.feedPosts) || []));
    }
  } catch (e) {
    AppState.feedPosts = JSON.parse(JSON.stringify((typeof FEED_DATA !== 'undefined' && FEED_DATA.feedPosts) || []));
  }

  try {
    const savedMessages = localStorage.getItem('afostech_innovator_messages');
    AppState.innovatorMessages = savedMessages ? JSON.parse(savedMessages) : [];
  } catch (e) {
    AppState.innovatorMessages = [];
  }
}

function saveState() {
  try {
    localStorage.setItem('afostech_feed_posts', JSON.stringify(AppState.feedPosts));
    localStorage.setItem('afostech_innovator_messages', JSON.stringify(AppState.innovatorMessages));
  } catch (e) {}
}

function setupFeedEventListeners() {
  document.querySelectorAll('.js-open-create-feed-post').forEach(btn => {
    btn.addEventListener('click', () => openCreateFeedPostModal());
  });

  const searchInput = document.getElementById('searchFeedInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      AppState.feedSearchQuery = e.target.value.toLowerCase().trim();
      renderFeed();
    });
  }

  document.querySelectorAll('.js-modal-close').forEach(btn => btn.addEventListener('click', closeModal));
  document.querySelectorAll('.modal-backdrop').forEach(modal => {
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
}

function toggleDemoInnovatorLogin(forceLogin) {
  if (!AppState.currentStudentUser || forceLogin) {
    AppState.currentStudentUser = {
      name: 'Faith Wanjiru',
      admissionNo: 'AG211-0452/2022',
      email: 'f.wanjiru@students.jkuat.ac.ke',
      universityId: 'jkuat',
      universityShort: 'JKUAT (Kenya)',
      universityName: 'Jomo Kenyatta University of Agriculture & Technology',
      degree: 'B.Sc. Food Science & Postharvest Tech',
      department: 'Food Science & Technology'
    };
    showToast('🎓 Signed in as Faith Wanjiru (Demo Innovator). Posting unlocked!');
  } else {
    AppState.currentStudentUser = null;
    showToast('Signed out to public reader mode.');
  }
  updateFeedAuthButtons();
}

function updateFeedAuthButtons() {
  const toggleBtn = document.getElementById('demoInnovatorToggleBtn');
  if (toggleBtn) {
    toggleBtn.innerHTML = AppState.currentStudentUser
      ? `🎓 ${AppState.currentStudentUser.name} (Sign Out)`
      : '🎓 Demo Innovator Sign In';
  }

  const createBtn = document.getElementById('feedCreatePostBtn');
  if (createBtn) {
    createBtn.innerHTML = AppState.currentStudentUser
      ? '<span>+</span> Share Food Science Post'
      : '<span>🔒</span> Share Food Science Post';
  }

  const navBtn = document.getElementById('navCreateFeedPostBtn');
  if (navBtn) {
    navBtn.innerHTML = AppState.currentStudentUser
      ? '<span>+</span> Share Post'
      : '<span>🔒</span> Share Post';
  }
}

function closeModal() {
  document.querySelectorAll('.modal-backdrop.active').forEach(m => m.classList.remove('active'));
  document.body.style.overflow = '';
}

function showToast(message) {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3600);
}

// Helper: Escape HTML
function escapeHtml(text) {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ============================================================================
// FOOD SCIENCE COMMUNITY FEED (PUBLIC EDUCATION, INTERACTION & DISCOVERY)
// ============================================================================

const FEED_TOPICS = [
  { id: 'all', label: 'All Topics', icon: '🥑' },
  { id: '#FoodChemistry', label: 'Food Chemistry', icon: '🧪' },
  { id: '#FoodSafetyTips', label: 'Food Safety & Hygiene', icon: '🛡️' },
  { id: '#FermentationTech', label: 'Fermentation & Probiotics', icon: '🌾' },
  { id: '#WasteUpcycling', label: 'Circular Packaging & Upcycling', icon: '♻️' },
  { id: '#AlternativeProtein', label: 'Alternative Proteins', icon: '🦗' },
  { id: '#FoodProcessingTech', label: 'Processing & Engineering', icon: '⚙️' },
  { id: '#KitchenScience', label: 'Kitchen & Cooking Physics', icon: '🍳' },
  { id: '#ClinicalNutrition', label: 'Functional Foods & Nutrition', icon: '🩺' }
];

function renderFeed() {
  const container = document.getElementById('feedPostsContainer');
  const chipsContainer = document.getElementById('feedTopicChips');
  const countEl = document.getElementById('feedResultsCount');
  if (!container) return;

  // Render Topic Filter Chips
  if (chipsContainer) {
    chipsContainer.innerHTML = FEED_TOPICS.map(t => `
      <button class="chip-btn ${AppState.selectedFeedTopic === t.id ? 'active' : ''}" onclick="filterFeedByTopic('${t.id}')">
        <span>${t.icon}</span> ${t.label}
      </button>
    `).join('');
  }

  // Filter posts
  let posts = (AppState.feedPosts || []).filter(p => {
    // Topic filter
    if (AppState.selectedFeedTopic !== 'all') {
      if (p.topicTag !== AppState.selectedFeedTopic && !p.content.includes(AppState.selectedFeedTopic)) {
        return false;
      }
    }

    // Media filter
    if (AppState.selectedFeedMedia !== 'all') {
      if (AppState.selectedFeedMedia === 'image' && p.mediaType !== 'image') return false;
      if (AppState.selectedFeedMedia === 'video' && p.mediaType !== 'video') return false;
      if (AppState.selectedFeedMedia === 'text' && p.mediaType !== 'none' && p.mediaType !== 'text') return false;
    }

    // Search query
    if (AppState.feedSearchQuery) {
      const q = AppState.feedSearchQuery;
      const haystack = [
        p.title || '',
        p.content || '',
        p.authorName || '',
        p.universityName || '',
        p.topicTag || '',
        p.topicLabel || ''
      ].join(' ').toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });

  // Sort posts
  if (AppState.feedSortBy === 'likes') {
    posts.sort((a, b) => (b.likesCount || 0) - (a.likesCount || 0));
  } else if (AppState.feedSortBy === 'comments') {
    posts.sort((a, b) => ((b.comments || []).length) - ((a.comments || []).length));
  } else if (AppState.feedSortBy === 'reposts') {
    posts.sort((a, b) => (b.repostsCount || 0) - (a.repostsCount || 0));
  }
  // Default 'recent' preserves chronologically ordered array

  if (countEl) {
    countEl.textContent = `Showing ${posts.length} of ${(AppState.feedPosts || []).length} community food science posts`;
  }

  if (posts.length === 0) {
    container.innerHTML = `
      <div style="background: white; border-radius: 16px; border: 1.5px dashed #cbd5e1; padding: 48px 24px; text-align: center; margin-top: 10px;">
        <span style="font-size: 3rem; display: block; margin-bottom: 12px;">🥑</span>
        <h4 style="font-size: 1.25rem; font-weight: 800; color: #1e293b; margin-bottom: 6px;">No food science posts found</h4>
        <p style="color: #64748b; font-size: 0.9rem; max-width: 440px; margin: 0 auto 20px;">
          Try adjusting your search keywords, switching media filters, or selecting "All Topics" to browse student research insights.
        </p>
        <button class="btn-primary" onclick="resetFeedFilters()">Reset All Feed Filters</button>
      </div>
    `;
    return;
  }

  container.innerHTML = posts.map(p => createFeedPostCardHTML(p)).join('');
}

function filterFeedByTopic(topicId) {
  AppState.selectedFeedTopic = topicId;
  renderFeed();
}

function handleFeedFilterChange() {
  const mediaSelect = document.getElementById('filterFeedMedia');
  const sortSelect = document.getElementById('filterFeedSort');
  if (mediaSelect) AppState.selectedFeedMedia = mediaSelect.value;
  if (sortSelect) AppState.feedSortBy = sortSelect.value;
  renderFeed();
}

function resetFeedFilters() {
  AppState.selectedFeedTopic = 'all';
  AppState.selectedFeedMedia = 'all';
  AppState.feedSearchQuery = '';
  AppState.feedSortBy = 'recent';

  const sInput = document.getElementById('searchFeedInput');
  if (sInput) sInput.value = '';
  const mSelect = document.getElementById('filterFeedMedia');
  if (mSelect) mSelect.value = 'all';
  const sortSelect = document.getElementById('filterFeedSort');
  if (sortSelect) sortSelect.value = 'recent';

  renderFeed();
}

function createFeedPostCardHTML(p) {
  const isLiked = !!p.isLiked;
  const isReposted = !!p.isReposted;
  const commentsCount = (p.comments || []).length;
  const avatarText = p.authorAvatar || (p.authorName ? p.authorName.split(' ').map(n => n[0]).join('').substring(0, 2) : 'FS');
  const avatarColor = p.authorColor || '#059669';

  // Format content with clickable hashtag styling
  const formattedContent = (p.content || '').replace(
    /(#[A-Za-z0-9_]+)/g,
    '<span style="color: #0284c7; font-weight: 700; cursor: pointer;" onclick="event.stopPropagation(); filterFeedByTopic(\'$1\')">$1</span>'
  ).replace(/\n/g, '<br>');

  let mediaHTML = '';
  if (p.mediaType === 'image' && p.mediaUrl) {
    mediaHTML = `
      <div class="feed-media-wrap" onclick="viewFeedImageModal('${p.mediaUrl}', '${escapeHtml(p.title || '')}')">
        <img src="${p.mediaUrl}" alt="${p.title || 'Food Science Visual'}" class="feed-media-img" loading="lazy">
        ${p.mediaCaption ? `<div class="feed-media-caption">📷 <strong>Scientific Figure:</strong> ${p.mediaCaption}</div>` : ''}
      </div>
    `;
  } else if (p.mediaType === 'video' && p.mediaUrl) {
    mediaHTML = `
      <div class="feed-video-player" onclick="playFeedVideoDemo('${p.id}')">
        <img src="${p.mediaUrl}" alt="${p.title || 'Pilot Plant Video'}" class="feed-media-img" style="filter: brightness(0.92);" loading="lazy">
        <div class="video-overlay-play">
          <div class="video-play-btn">▶</div>
        </div>
        <div class="video-duration-pill">⏱️ ${p.videoDuration || '02:30'} &bull; HD DEMO</div>
        ${p.mediaCaption ? `<div class="feed-media-caption">🎥 <strong>Pilot Plant Footage:</strong> ${p.mediaCaption}</div>` : ''}
      </div>
    `;
  }

  // Comments HTML
  const commentsHTML = (p.comments || []).map(c => `
    <div class="feed-comment-item">
      <div class="comment-avatar">${c.authorAvatar || 'FS'}</div>
      <div class="comment-body">
        <div class="comment-header">
          <strong>${c.authorName}</strong>
          <span>${c.timeAgo || 'Just now'}</span>
        </div>
        ${c.authorRole ? `<div class="comment-role">${c.authorRole}</div>` : ''}
        <div class="comment-text">${c.text}</div>
      </div>
    </div>
  `).join('');

  return `
    <article class="feed-card" id="feed-post-${p.id}">
      <!-- Author Header -->
      <div class="feed-author-header">
        <div class="feed-author-info">
          <div class="feed-author-avatar" style="background: ${avatarColor};">${avatarText}</div>
          <div>
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
              <span class="feed-author-name">${p.authorName}</span>
              
            </div>
            <div class="feed-author-meta">
              <span>${p.universityName}</span>
              ${p.authorDegree ? `<span>&bull;</span> <span>${p.authorDegree}</span>` : ''}
              <span>&bull;</span>
              <span>${p.timeAgo || 'Recent'}</span>
            </div>
          </div>
        </div>

        <div style="display: flex; align-items: center; gap: 8px;">
          <span class="feed-topic-pill" onclick="filterFeedByTopic('${p.topicTag}')">${p.topicTag}</span>
          <button class="feed-btn-message" onclick="openDirectMessageModal('${p.id}')" title="Send a private message or inquiry to ${p.authorName}">
            ✉️ Message Innovator
          </button>
        </div>
      </div>

      <!-- Post Body -->
      <div class="feed-content-body">
        ${p.title ? `<h3 class="feed-post-title">${p.title}</h3>` : ''}
        <div class="feed-post-text">${formattedContent}</div>
      </div>

      <!-- Attached Media (Image / Video Demo) -->
      ${mediaHTML}

      <!-- Interactive Actions Bar (Publicly Interactive) -->
      <div class="feed-actions-bar">
        <button class="feed-action-btn ${isLiked ? 'liked' : ''}" onclick="toggleFeedLike('${p.id}')" title="Like this scientific post">
          <span class="action-icon">${isLiked ? '❤️' : '🤍'}</span>
          <span class="action-label">${isLiked ? 'Liked' : 'Like'}</span>
          <span class="action-count" id="like-count-${p.id}">(${p.likesCount || 0})</span>
        </button>

        <button class="feed-action-btn ${isReposted ? 'reposted' : ''}" onclick="repostFeedPost('${p.id}')" title="Repost to share scientific knowledge">
          <span class="action-icon">🔁</span>
          <span class="action-label">${isReposted ? 'Reposted' : 'Repost'}</span>
          <span class="action-count" id="repost-count-${p.id}">(${p.repostsCount || 0})</span>
        </button>

        <button class="feed-action-btn" onclick="toggleFeedComments('${p.id}')" title="Join discussion & ask questions">
          <span class="action-icon">💬</span>
          <span class="action-label">Discuss</span>
          <span class="action-count" id="comment-count-${p.id}">(${commentsCount})</span>
        </button>

        <button class="feed-action-btn" onclick="copyFeedShareLink('${p.id}')" title="Copy public share link">
          <span class="action-icon">🔗</span>
          <span class="action-label">Share</span>
        </button>
      </div>

      <!-- Expandable Comments & Discussion Section -->
      <div class="feed-comments-section" id="comments-section-${p.id}">
        <div class="feed-comments-header">
          <span style="font-weight: 800; color: #0f172a; font-size: 0.88rem;">Scientific Discussion (${commentsCount})</span>
          <span style="font-size: 0.78rem; color: #64748b;">Public Q&amp;A open to all</span>
        </div>

        <!-- Add Comment Input Box -->
        <form class="feed-comment-input-box" onsubmit="addFeedComment('${p.id}', event)">
          <div style="display: flex; gap: 8px; margin-bottom: 8px;">
            <input type="text" id="comment-name-${p.id}" class="form-control" style="font-size: 0.82rem; padding: 6px 12px; width: 45%;" placeholder="Your Name (e.g. Dr. Alex / Maya P.)" required value="${AppState.currentStudentUser ? AppState.currentStudentUser.name : ''}">
            <input type="text" id="comment-role-${p.id}" class="form-control" style="font-size: 0.82rem; padding: 6px 12px; flex: 1;" placeholder="Role / Interest (e.g. Home Chef, Chemist, Student)" value="${AppState.currentStudentUser ? (AppState.currentStudentUser.universityShort + ' Innovator') : ''}">
          </div>
          <div style="display: flex; gap: 8px;">
            <input type="text" id="comment-text-${p.id}" class="form-control" style="font-size: 0.85rem; padding: 8px 14px;" placeholder="Ask a food science question or share your thoughts..." required>
            <button type="submit" class="btn-primary" style="padding: 8px 16px; font-size: 0.82rem; white-space: nowrap;">Comment</button>
          </div>
        </form>

        <!-- Comments List -->
        <div class="feed-comments-list" id="comments-list-${p.id}">
          ${commentsHTML}
        </div>
      </div>
    </article>
  `;
}

// 1. Like Toggle (Live interactive counter, open to anyone)
function toggleFeedLike(postId) {
  const post = (AppState.feedPosts || []).find(p => p.id === postId);
  if (!post) return;

  post.isLiked = !post.isLiked;
  if (post.isLiked) {
    post.likesCount = (post.likesCount || 0) + 1;
    showToast(`❤️ Liked: "${post.title ? post.title.substring(0, 35) : 'Food Science Post'}"!`);
  } else {
    post.likesCount = Math.max(0, (post.likesCount || 1) - 1);
  }

  saveState();

  // Update UI live without full re-render
  const btn = document.querySelector(`#feed-post-${postId} .feed-action-btn:first-child`);
  const countSpan = document.getElementById(`like-count-${postId}`);
  if (btn && countSpan) {
    btn.classList.toggle('liked', post.isLiked);
    btn.querySelector('.action-icon').textContent = post.isLiked ? '❤️' : '🤍';
    btn.querySelector('.action-label').textContent = post.isLiked ? 'Liked' : 'Like';
    countSpan.textContent = `(${post.likesCount})`;
  }
}

// 2. Repost Action (Increments reposts and copies share link)
function repostFeedPost(postId) {
  const post = (AppState.feedPosts || []).find(p => p.id === postId);
  if (!post) return;

  post.isReposted = true;
  post.repostsCount = (post.repostsCount || 0) + 1;
  saveState();

  // Copy share URL to clipboard
  const url = window.location.origin + window.location.pathname + '#feed-' + postId;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url).catch(() => {});
  }

  const repostBtn = document.querySelector(`#feed-post-${postId} .feed-action-btn:nth-child(2)`);
  const repostCountSpan = document.getElementById(`repost-count-${postId}`);
  if (repostBtn && repostCountSpan) {
    repostBtn.classList.add('reposted');
    repostBtn.querySelector('.action-label').textContent = 'Reposted';
    repostCountSpan.textContent = `(${post.repostsCount})`;
  }

  showToast('🔁 Reposted! Direct share link copied to clipboard.');
}

// 3. Copy Share Link
function copyFeedShareLink(postId) {
  const url = window.location.origin + window.location.pathname + '#feed-' + postId;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url).then(() => {
      showToast('🔗 Public food science post link copied to clipboard!');
    }).catch(() => {
      showToast('🔗 Share link: ' + url);
    });
  } else {
    showToast('🔗 Share link ready: ' + url);
  }
}

// 4. Toggle Comments Section
function toggleFeedComments(postId) {
  const section = document.getElementById(`comments-section-${postId}`);
  if (!section) return;
  const isVisible = section.style.display === 'block';
  section.style.display = isVisible ? 'none' : 'block';
}

// 5. Add Comment (Open to anyone)
function addFeedComment(postId, event) {
  if (event) event.preventDefault();
  const post = (AppState.feedPosts || []).find(p => p.id === postId);
  if (!post) return;

  const nameInput = document.getElementById(`comment-name-${postId}`);
  const roleInput = document.getElementById(`comment-role-${postId}`);
  const textInput = document.getElementById(`comment-text-${postId}`);

  const authorName = (nameInput ? nameInput.value.trim() : '') || 'Food Science Enthusiast';
  const authorRole = (roleInput ? roleInput.value.trim() : '') || 'Community Member';
  const text = (textInput ? textInput.value.trim() : '');

  if (!text) {
    showToast('⚠️ Please write a comment before posting.');
    return;
  }

  const initials = authorName.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase() || 'FS';
  const newComment = {
    id: 'c-' + Date.now(),
    authorName,
    authorRole,
    authorAvatar: initials,
    timeAgo: 'Just now',
    text
  };

  if (!post.comments) post.comments = [];
  post.comments.push(newComment);
  saveState();

  if (textInput) textInput.value = '';

  // Update UI
  const commentsList = document.getElementById(`comments-list-${postId}`);
  const commentCountEl = document.getElementById(`comment-count-${postId}`);
  if (commentCountEl) commentCountEl.textContent = `(${post.comments.length})`;

  if (commentsList) {
    const itemHTML = `
      <div class="feed-comment-item" style="animation: fadeIn 0.3s ease;">
        <div class="comment-avatar" style="background: #0284c7;">${newComment.authorAvatar}</div>
        <div class="comment-body">
          <div class="comment-header">
            <strong>${newComment.authorName}</strong>
            <span>Just now</span>
          </div>
          <div class="comment-role">${newComment.authorRole}</div>
          <div class="comment-text">${newComment.text}</div>
        </div>
      </div>
    `;
    commentsList.insertAdjacentHTML('beforeend', itemHTML);
  }

  showToast('💬 Comment posted to food science discussion!');
}

// 6. Create Post Modal (Innovators only)
function openCreateFeedPostModal(presetMediaType) {
  // Authentication check: Only registered student innovators can publish posts
  if (!AppState.currentStudentUser) {
    showToast('🔒 Innovator Login Required: Only authenticated student innovators can publish posts to the Food Science Feed.');
    toggleDemoInnovatorLogin(true);
    return;
  }

  const modal = document.getElementById('createFeedPostModal');
  if (!modal) return;

  // Prepopulate Innovator Information
  const user = AppState.currentStudentUser;
  const avatarEl = document.getElementById('feedPostAuthorAvatar');
  const nameEl = document.getElementById('feedPostAuthorName');
  const metaEl = document.getElementById('feedPostAuthorMeta');
  if (avatarEl) {
    avatarEl.textContent = user.name.split(' ').map(n => n[0]).join('').substring(0, 2);
    avatarEl.style.background = '#059669';
  }
  if (nameEl) nameEl.textContent = user.name;
  if (metaEl) metaEl.textContent = `${user.universityShort || user.universityName} • ${user.department || 'Food Science & Tech'} • Adm: ${user.admissionNo}`;

  // Select media type
  const targetMedia = presetMediaType || 'image';
  const radio = document.querySelector(`input[name="feedMediaType"][value="${targetMedia}"]`);
  if (radio) radio.checked = true;
  toggleFeedMediaInputs(targetMedia);

  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function toggleFeedMediaInputs(mediaType) {
  const imgGroup = document.getElementById('feedImageInputGroup');
  const vidGroup = document.getElementById('feedVideoInputGroup');
  const captionGroup = document.getElementById('feedCaptionGroup');

  if (mediaType === 'image') {
    if (imgGroup) imgGroup.style.display = 'block';
    if (vidGroup) vidGroup.style.display = 'none';
    if (captionGroup) captionGroup.style.display = 'block';
  } else if (mediaType === 'video') {
    if (imgGroup) imgGroup.style.display = 'none';
    if (vidGroup) vidGroup.style.display = 'block';
    if (captionGroup) captionGroup.style.display = 'block';
  } else {
    // Text only
    if (imgGroup) imgGroup.style.display = 'none';
    if (vidGroup) vidGroup.style.display = 'none';
    if (captionGroup) captionGroup.style.display = 'none';
  }
}

function handleFeedPhotoUpload(input) {
  if (input && input.files && input.files[0]) {
    const file = input.files[0];
    const reader = new FileReader();
    reader.onload = (e) => {
      const urlInput = document.getElementById('feedImageUrl');
      if (urlInput) urlInput.value = e.target.result;
      showFeedMediaPreview('image', file.name, (file.size / 1024).toFixed(1) + ' KB');
      showToast('📷 Photo loaded for post preview!');
    };
    reader.readAsDataURL(file);
  }
}

function handleFeedVideoUpload(input) {
  if (input && input.files && input.files[0]) {
    const file = input.files[0];
    const urlInput = document.getElementById('feedVideoUrl');
    if (urlInput) urlInput.value = 'assets/feed_microfluidizer.svg'; // Simulated pilot demo clip
    showFeedMediaPreview('video', file.name, (file.size / (1024 * 1024)).toFixed(1) + ' MB');
    showToast('🎥 Video clip loaded for post demo!');
  }
}

function applyFeedPresetMedia(presetUrl, type) {
  if (!presetUrl) return;
  if (type === 'image') {
    const urlInput = document.getElementById('feedImageUrl');
    if (urlInput) urlInput.value = presetUrl;
    showFeedMediaPreview('image', presetUrl.replace('assets/', ''), 'Scientific Visual Preset');
  } else if (type === 'video') {
    const urlInput = document.getElementById('feedVideoUrl');
    if (urlInput) urlInput.value = presetUrl;
    showFeedMediaPreview('video', presetUrl.replace('assets/', ''), 'Pilot Demo Video Clip');
  }
}

function showFeedMediaPreview(type, filename, sizeText) {
  const box = document.getElementById('feedMediaPreviewBox');
  const icon = document.getElementById('feedPreviewIcon');
  const nameEl = document.getElementById('feedPreviewFileName');
  const sizeEl = document.getElementById('feedPreviewFileSize');
  if (!box) return;

  if (icon) icon.textContent = type === 'video' ? '🎥' : '📷';
  if (nameEl) nameEl.textContent = filename;
  if (sizeEl) sizeEl.textContent = `(${sizeText})`;
  box.style.display = 'flex';
}

function clearFeedMediaPreview() {
  const box = document.getElementById('feedMediaPreviewBox');
  if (box) box.style.display = 'none';
  const imgUrl = document.getElementById('feedImageUrl');
  if (imgUrl) imgUrl.value = '';
  const vidUrl = document.getElementById('feedVideoUrl');
  if (vidUrl) vidUrl.value = '';
  const photoFile = document.getElementById('feedPhotoFile');
  if (photoFile) photoFile.value = '';
  const vidFile = document.getElementById('feedVideoFile');
  if (vidFile) vidFile.value = '';
}

function handleCreateFeedPostSubmit(event) {
  if (event) event.preventDefault();

  if (!AppState.currentStudentUser) {
    showToast('🔒 Innovator login required to publish posts.');
    toggleDemoInnovatorLogin(true);
    return;
  }

  const user = AppState.currentStudentUser;
  const topicTag = document.getElementById('feedPostTopic').value;
  const title = document.getElementById('feedPostTitle').value.trim();
  const content = document.getElementById('feedPostContent').value.trim();
  const mediaTypeRadio = document.querySelector('input[name="feedMediaType"]:checked');
  const mediaType = mediaTypeRadio ? mediaTypeRadio.value : 'image';
  const caption = (document.getElementById('feedMediaCaption')?.value || '').trim();

  let mediaUrl = '';
  let videoDuration = '02:30';

  if (mediaType === 'image') {
    mediaUrl = (document.getElementById('feedImageUrl')?.value || '').trim() || 'assets/feed_avocado.svg';
  } else if (mediaType === 'video') {
    mediaUrl = (document.getElementById('feedVideoUrl')?.value || '').trim() || 'assets/feed_microfluidizer.svg';
    videoDuration = (document.getElementById('feedVideoDuration')?.value || '').trim() || '02:30';
  }

  const newPost = {
    id: 'post-' + Date.now(),
    authorName: user.name,
    authorAdmissionNo: user.admissionNo,
    authorDegree: user.degree || 'B.Sc. Food Science & Technology',
    authorRole: 'Student Innovator / Food Technologist',
    authorAvatar: user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase(),
    authorColor: '#059669',
    universityId: user.universityId || 'jkuat',
    universityName: user.universityShort || user.universityName || 'JKUAT (Kenya)',
    timeAgo: 'Just now',
    datePosted: 'Nov 2026',
    topicTag,
    topicLabel: topicTag.replace('#', ''),
    title,
    content,
    mediaType,
    mediaUrl,
    mediaCaption: caption,
    videoDuration,
    likesCount: 1,
    repostsCount: 0,
    isLiked: true,
    isReposted: false,
    comments: []
  };

  if (!AppState.feedPosts) AppState.feedPosts = [];
  AppState.feedPosts.unshift(newPost);
  saveState();

  closeModal();
  renderFeed();
  // Standalone feed active

  showToast('🎉 Food science post published to the community feed!');
}

// 7. Direct Message Modal (Public to anyone)
function openDirectMessageModal(postId) {
  const post = (AppState.feedPosts || []).find(p => p.id === postId);
  if (!post) return;

  const modal = document.getElementById('directMessageModal');
  if (!modal) return;

  const recName = document.getElementById('dmRecipientName');
  const postRef = document.getElementById('dmPostReference');
  const pIdInput = document.getElementById('dmPostId');
  const aNameInput = document.getElementById('dmAuthorName');
  const uIdInput = document.getElementById('dmUniversityId');

  if (recName) recName.textContent = `${post.authorName} (${post.universityName})`;
  if (postRef) postRef.innerHTML = `Regarding post: <em>"${escapeHtml(post.title || post.topicTag)}"</em>`;
  if (pIdInput) pIdInput.value = post.id;
  if (aNameInput) aNameInput.value = post.authorName;
  if (uIdInput) uIdInput.value = post.universityId;

  // Pre-fill if current user is logged in
  if (AppState.currentStudentUser) {
    const sName = document.getElementById('dmSenderName');
    const sContact = document.getElementById('dmSenderContact');
    if (sName) sName.value = AppState.currentStudentUser.name;
    if (sContact) sContact.value = AppState.currentStudentUser.email || '';
  }

  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function handleDirectMessageSubmit(event) {
  if (event) event.preventDefault();

  const postId = document.getElementById('dmPostId')?.value;
  const authorName = document.getElementById('dmAuthorName')?.value || 'Innovator';
  const senderName = document.getElementById('dmSenderName')?.value.trim();
  const senderContact = document.getElementById('dmSenderContact')?.value.trim();
  const inquiryType = document.getElementById('dmInquiryType')?.value;
  const messageText = document.getElementById('dmMessageText')?.value.trim();

  if (!senderName || !senderContact || !messageText) {
    showToast('⚠️ Please fill out all required fields.');
    return;
  }

  const messageRecord = {
    id: 'msg-' + Date.now(),
    postId,
    recipientName: authorName,
    senderName,
    senderContact,
    inquiryType,
    messageText,
    dateSent: new Date().toISOString(),
    status: 'Delivered to Innovator Dashboard'
  };

  if (!AppState.innovatorMessages) AppState.innovatorMessages = [];
  AppState.innovatorMessages.push(messageRecord);
  saveState();

  closeModal();

  showToast(`✉️ Message sent to ${authorName}! They have received your scientific inquiry directly.`);
}

function playFeedVideoDemo(postId) {
  const post = (AppState.feedPosts || []).find(p => p.id === postId);
  if (!post) return;
  showToast(`▶ Playing ${post.videoDuration || 'HD'} video demo: "${post.title ? post.title.substring(0, 30) : 'Pilot Plant Trial'}"`);
}

function viewFeedImageModal(imgUrl, title) {
  showToast(`🔍 Viewing full scientific visual: ${title || 'Food Science Figure'}`);
}


