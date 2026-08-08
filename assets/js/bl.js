/* ===== Blog store — mirrors React useBlogStore. Persist key: "bl-data" =====
   Posts, categorias, autores, comentários e mídia com CRUD completo.
   subscribe(cb) permite que as páginas re-renderizem a cada mutação. */
(function (global) {
  const STORAGE_KEY = 'bl-data';

  const nextId = (rows) => (rows.length ? Math.max(...rows.map((r) => r.id)) + 1 : 1);

  function seed() {
    return {
      posts: Data.POSTS.map((p) => ({
        ...p,
        tags: [...p.tags],
        blocks: p.blocks.map((b) => ({ ...b })),
        seo: { ...p.seo, keywords: [...p.seo.keywords] },
      })),
      categories: Data.CATEGORIES.map((c) => ({ ...c })),
      authors: Data.AUTHORS.map((a) => ({ ...a, links: a.links.map((l) => ({ ...l })) })),
      comments: Data.COMMENTS.map((c) => ({ ...c })),
      media: Data.MEDIA.map((m) => ({ ...m })),
    };
  }

  let state = seed();
  const listeners = new Set();

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        state = {
          posts: p.posts || state.posts,
          categories: p.categories || state.categories,
          authors: p.authors || state.authors,
          comments: p.comments || state.comments,
          media: p.media || state.media,
        };
      }
    } catch (_) {}
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function emit() {
    persist();
    listeners.forEach((cb) => cb(state));
  }

  function get() {
    return state;
  }

  function subscribe(cb) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  }

  // ---- Posts --------------------------------------------------------------

  function addPost(data) {
    const post = { ...data, id: nextId(state.posts) };
    state.posts = [post, ...state.posts];
    emit();
    return post;
  }
  function updatePost(id, patch) {
    state.posts = state.posts.map((p) => (p.id === id ? { ...p, ...patch } : p));
    emit();
  }
  function removePost(id) {
    state.posts = state.posts.filter((p) => p.id !== id);
    state.comments = state.comments.filter((c) => c.postId !== id);
    emit();
  }
  function publishPost(id) {
    state.posts = state.posts.map((p) =>
      p.id === id ? { ...p, status: 'publicado', publishedAt: new Date().toISOString() } : p
    );
    emit();
  }
  function unpublishPost(id) {
    state.posts = state.posts.map((p) => (p.id === id ? { ...p, status: 'rascunho' } : p));
    emit();
  }
  function toggleFeatured(id) {
    state.posts = state.posts.map((p) => (p.id === id ? { ...p, featured: !p.featured } : p));
    emit();
  }
  function registerView(id) {
    state.posts = state.posts.map((p) => (p.id === id ? { ...p, views: p.views + 1 } : p));
    emit();
  }

  // ---- Categorias ---------------------------------------------------------

  function addCategory(data) {
    const row = { ...data, id: nextId(state.categories) };
    state.categories = [...state.categories, row];
    emit();
    return row;
  }
  function updateCategory(id, patch) {
    state.categories = state.categories.map((c) => (c.id === id ? { ...c, ...patch } : c));
    emit();
  }
  function removeCategory(id) {
    state.categories = state.categories.filter((c) => c.id !== id);
    emit();
  }

  // ---- Autores ------------------------------------------------------------

  function addAuthor(data) {
    const row = { ...data, id: nextId(state.authors) };
    state.authors = [...state.authors, row];
    emit();
    return row;
  }
  function updateAuthor(id, patch) {
    state.authors = state.authors.map((a) => (a.id === id ? { ...a, ...patch } : a));
    emit();
  }
  function removeAuthor(id) {
    state.authors = state.authors.filter((a) => a.id !== id);
    emit();
  }

  // ---- Comentários --------------------------------------------------------

  function addComment(data) {
    const row = {
      ...data,
      status: data.status || 'pendente',
      id: nextId(state.comments),
      createdAt: new Date().toISOString(),
    };
    state.comments = [row, ...state.comments];
    emit();
    return row;
  }
  function setCommentStatus(id, status) {
    state.comments = state.comments.map((c) => (c.id === id ? { ...c, status } : c));
    emit();
  }
  function removeComment(id) {
    state.comments = state.comments.filter((c) => c.id !== id && c.parentId !== id);
    emit();
  }

  // ---- Mídia --------------------------------------------------------------

  function addMedia(data) {
    const row = { ...data, id: nextId(state.media), uploadedAt: new Date().toISOString() };
    state.media = [row, ...state.media];
    emit();
    return row;
  }
  function removeMedia(id) {
    state.media = state.media.filter((m) => m.id !== id);
    emit();
  }

  function reset() {
    state = seed();
    emit();
  }

  load();

  global.BL = {
    get,
    subscribe,
    addPost,
    updatePost,
    removePost,
    publishPost,
    unpublishPost,
    toggleFeatured,
    registerView,
    addCategory,
    updateCategory,
    removeCategory,
    addAuthor,
    updateAuthor,
    removeAuthor,
    addComment,
    setCommentStatus,
    removeComment,
    addMedia,
    removeMedia,
    reset,
  };
})(window);
