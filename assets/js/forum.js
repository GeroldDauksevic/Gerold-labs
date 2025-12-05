// Simple client-side Online Forum implementation
document.addEventListener('DOMContentLoaded', () => {
  const POSTS_KEY = 'lab_forum_posts_v1';
  const postsListEl = document.getElementById('postsList');
  const totalPostsEl = document.getElementById('forumTotalPosts');
  const totalCommentsEl = document.getElementById('forumTotalComments');
  const createPostForm = document.getElementById('createPostForm');
  const clearForumBtn = document.getElementById('clearForumBtn');
  const forumSearch = document.getElementById('forumSearch');
  const forumSort = document.getElementById('forumSort');

  // Load or initialize data
  let posts = JSON.parse(localStorage.getItem(POSTS_KEY) || '[]');

  // Helper to save
  function savePosts() {
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
  }

  function createPostEl(post) {
    const article = document.createElement('article');
    article.className = 'forum-post';
    article.dataset.id = post.id;

    const title = document.createElement('h4');
    title.textContent = post.title;

    const author = document.createElement('div');
    author.className = 'post-meta';
    author.innerHTML = `<strong>${escapeHtml(post.author)}</strong> • <small>${new Date(post.createdAt).toLocaleString()}</small>`;

    const content = document.createElement('div');
    content.className = 'post-content mt-2';
    content.textContent = post.content;

    const actions = document.createElement('div');
    actions.className = 'post-actions';
    const likeBtn = document.createElement('button');
    likeBtn.className = 'btn-like';
    likeBtn.innerHTML = `❤ ${post.likes}`;
    likeBtn.addEventListener('click', () => {
      post.likes++; savePosts(); render();
    });

    const replyBtn = document.createElement('button');
    replyBtn.className = 'btn-reply';
    replyBtn.textContent = 'Reply';
    replyBtn.addEventListener('click', () => showReplyForm(post.id, article));

    actions.appendChild(likeBtn);
    actions.appendChild(replyBtn);

    // replies
    const repliesEl = document.createElement('div');
    repliesEl.className = 'reply-list';
    if (post.replies && post.replies.length) {
      post.replies.forEach(r => {
        const rEl = document.createElement('div'); rEl.className = 'reply-item';
        rEl.innerHTML = `<strong>${escapeHtml(r.author)}</strong> – ${escapeHtml(r.content)} <small class="text-muted"> • ${new Date(r.createdAt).toLocaleString()}</small>`;
        repliesEl.appendChild(rEl);
      });
    }

    article.appendChild(title);
    article.appendChild(author);
    article.appendChild(content);
    article.appendChild(actions);
    article.appendChild(repliesEl);
    return article;
  }

  function showReplyForm(postId, parentEl) {
    const form = document.createElement('form');
    form.className = 'reply-form mt-2';
    form.innerHTML = `
      <div class="input-group">
        <input class="form-control form-control-sm" name="replyAuthor" placeholder="Your name" required>
        <input class="form-control form-control-sm" name="replyContent" placeholder="Reply message" required>
        <button class="btn btn-primary btn-sm" type="submit">Reply</button>
      </div>`;
    // append to parent
    parentEl.appendChild(form);
    form.querySelector('input[name="replyAuthor"]').focus();
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const author = form.replyAuthor.value.trim();
      const content = form.replyContent.value.trim();
      if (!author || !content) return;
      const post = posts.find(p => p.id === postId);
      if (!post.replies) post.replies = [];
      post.replies.push({ id: Date.now(), author, content, createdAt: Date.now() });
      savePosts();
      render();
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function render() {
    // filter/search
    const search = (forumSearch?.value || '').toLowerCase();
    // sort
    const sortMode = forumSort?.value || 'newest';
    let visible = posts.slice();
    if (search) {
      visible = visible.filter(p => (p.title + ' ' + p.content).toLowerCase().includes(search));
    }
    if (sortMode === 'newest') visible.sort((a,b)=> b.createdAt - a.createdAt);
    if (sortMode === 'oldest') visible.sort((a,b)=> a.createdAt - b.createdAt);
    if (sortMode === 'most-liked') visible.sort((a,b)=> b.likes - a.likes);

    postsListEl.innerHTML = '';
    if (!visible.length) {
      const empty = document.createElement('div'); empty.className = 'forum-empty'; empty.textContent = 'No posts yet. Create the first post!';
      postsListEl.appendChild(empty);
    } else {
      visible.forEach(p => postsListEl.appendChild(createPostEl(p)));
    }
    // update stats
    totalPostsEl.textContent = String(posts.length);
    const commentsCount = posts.reduce((acc, p) => acc + (p.replies ? p.replies.length : 0), 0);
    totalCommentsEl.textContent = String(commentsCount);
  }

  // create initial posts if empty
  if (!posts || !posts.length) {
    posts = [
      { id: Date.now() - 20000, author: 'Alice', title: 'Welcome!', content: 'This is the lab forum. Share your ideas!', likes: 3, createdAt: Date.now() - 20000, replies: [] },
      { id: Date.now() - 15000, author: 'Bob', title: 'Question: Start', content: 'How do we begin the project?', likes: 1, createdAt: Date.now() - 15000, replies: [] }
    ];
    savePosts();
  }

  // event listeners
  forumSearch?.addEventListener('input', () => render());
  forumSort?.addEventListener('change', () => render());
  clearForumBtn?.addEventListener('click', () => {
    if (!confirm('Clear all posts?')) return;
    posts = [];
    savePosts();
    render();
  });

  createPostForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const author = createPostForm.postAuthor.value.trim();
    const title = createPostForm.postTitle.value.trim();
    const content = createPostForm.postContent.value.trim();
    if (!author || !title || !content) {
      alert('Please fill the required fields');
      return;
    }
    // create new post
    posts.push({ id: Date.now(), author, title, content, likes: 0, createdAt: Date.now(), replies: [] });
    savePosts();
    // close modal (assumes bootstrap modal)
    const modalEl = document.getElementById('createPostModal');
    const modal = bootstrap.Modal.getInstance(modalEl);
    modal.hide();
    formResetAndFocus();
    render();
  });

  function formResetAndFocus() {
    createPostForm.reset();
    document.getElementById('forumSearch')?.focus();
  }

  // initial render
  render();
});
