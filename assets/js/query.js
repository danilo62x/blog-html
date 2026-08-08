/* ===== Query helpers — ports React src/data/query.ts =====
   Lookups, publicação, busca com trecho, tags, arquivo, comentários,
   métricas do painel e paginação. */
(function (global) {
  // ---- Lookups ------------------------------------------------------------

  function postById(list, id) {
    return list.find((p) => p.id === id);
  }
  function postBySlug(list, slug) {
    return list.find((p) => p.slug === slug);
  }
  function categoryById(list, id) {
    return list.find((c) => c.id === id);
  }
  function categoryBySlug(list, slug) {
    return list.find((c) => c.slug === slug);
  }
  function authorById(list, id) {
    return list.find((a) => a.id === id);
  }
  function authorBySlug(list, slug) {
    return list.find((a) => a.slug === slug);
  }

  // ---- Publicação ---------------------------------------------------------

  /** Publicado e com data já passada — o que o leitor pode ver. */
  function isLive(post) {
    return post.status === 'publicado' && new Date(post.publishedAt) <= new Date();
  }

  function sortByDate(list) {
    return [...list].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  }

  function livePosts(list) {
    return sortByDate(list.filter(isLive));
  }

  function featuredPost(list) {
    const live = livePosts(list);
    const hero = live.find((p) => p.featured);
    return hero != null ? hero : live[0];
  }

  function mostRead(list, limit) {
    limit = limit == null ? 5 : limit;
    return [...livePosts(list)].sort((a, b) => b.views - a.views).slice(0, limit);
  }

  /** Mesma categoria primeiro, depois tags em comum. */
  function relatedPosts(list, current, limit) {
    limit = limit == null ? 3 : limit;
    const others = livePosts(list).filter((p) => p.id !== current.id);
    const score = (p) => {
      let s = p.categoryId === current.categoryId ? 3 : 0;
      s += p.tags.filter((tag) => current.tags.includes(tag)).length;
      return s;
    };
    return [...others].sort((a, b) => score(b) - score(a)).slice(0, limit);
  }

  // ---- Busca e filtros ----------------------------------------------------

  // filterPosts(list, f) — f: { search, categoryId, authorId, status, tag, onlyLive }
  function filterPosts(list, f) {
    f = f || {};
    const term = (f.search == null ? '' : f.search).trim().toLowerCase();
    return list.filter((p) => {
      if (f.onlyLive && !isLive(p)) return false;
      if (f.status && f.status !== 'all' && p.status !== f.status) return false;
      if (f.categoryId && f.categoryId !== 'all' && p.categoryId !== f.categoryId) return false;
      if (f.authorId && f.authorId !== 'all' && p.authorId !== f.authorId) return false;
      if (f.tag && !p.tags.includes(f.tag)) return false;
      if (!term) return true;
      return (
        p.title.toLowerCase().includes(term) ||
        p.excerpt.toLowerCase().includes(term) ||
        p.tags.some((tag) => tag.toLowerCase().includes(term)) ||
        p.blocks.some((b) => (b.text || '').toLowerCase().includes(term))
      );
    });
  }

  /** Primeiro trecho do post que contém o termo, para o resultado de busca. */
  function searchSnippet(post, term, radius) {
    radius = radius == null ? 90 : radius;
    const needle = (term || '').trim().toLowerCase();
    if (!needle) return post.excerpt;
    const haystack = post.blocks.map((b) => b.text || '').join(' ');
    const at = haystack.toLowerCase().indexOf(needle);
    if (at === -1) return post.excerpt;
    const start = Math.max(0, at - radius);
    const end = Math.min(haystack.length, at + needle.length + radius);
    return `${start > 0 ? '…' : ''}${haystack.slice(start, end).trim()}${end < haystack.length ? '…' : ''}`;
  }

  // ---- Tags e arquivo -----------------------------------------------------

  function tagCounts(list) {
    const counts = new Map();
    for (const p of livePosts(list)) {
      for (const tag of p.tags) counts.set(tag, (counts.get(tag) || 0) + 1);
    }
    return [...counts.entries()]
      .map((entry) => ({ tag: entry[0], count: entry[1] }))
      .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
  }

  function archiveGroups(list) {
    const groups = new Map();
    for (const p of livePosts(list)) {
      const month = p.publishedAt.slice(0, 7);
      groups.set(month, [...(groups.get(month) || []), p]);
    }
    return [...groups.entries()]
      .map((entry) => ({ month: entry[0], posts: entry[1] }))
      .sort((a, b) => b.month.localeCompare(a.month));
  }

  function postsOfCategory(list, categoryId) {
    return livePosts(list).filter((p) => p.categoryId === categoryId);
  }

  function postsOfAuthor(list, authorId) {
    return livePosts(list).filter((p) => p.authorId === authorId);
  }

  function countByCategory(list, categoryId) {
    return postsOfCategory(list, categoryId).length;
  }

  // ---- Comentários --------------------------------------------------------

  function commentsOfPost(list, postId, onlyApproved) {
    onlyApproved = onlyApproved !== false;
    return list
      .filter((c) => c.postId === postId && (!onlyApproved || c.status === 'aprovado'))
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  /** Comentários de primeiro nível com as respostas aninhadas. */
  function threadOfPost(list, postId) {
    const rows = commentsOfPost(list, postId);
    return rows
      .filter((c) => c.parentId === null)
      .map((comment) => ({ comment, replies: rows.filter((r) => r.parentId === comment.id) }));
  }

  function commentsByStatus(list, status) {
    const rows = status === 'all' ? list : list.filter((c) => c.status === status);
    return [...rows].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  function pendingCount(list) {
    return list.filter((c) => c.status === 'pendente').length;
  }

  // ---- Métricas do painel -------------------------------------------------

  function totalViews(list) {
    return list.reduce((sum, p) => sum + p.views, 0);
  }

  function postsThisMonth(list) {
    const now = new Date();
    return list.filter((p) => {
      if (!isLive(p)) return false;
      const d = new Date(p.publishedAt);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;
  }

  function draftCount(list) {
    return list.filter((p) => p.status === 'rascunho').length;
  }

  function scheduledPosts(list) {
    return list
      .filter((p) => p.status === 'agendado')
      .sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));
  }

  /** Estimativa de tempo de leitura a partir do corpo (200 palavras por minuto). */
  function estimateReadingMinutes(post) {
    const words = post.blocks
      .map((b) => `${b.text || ''} ${(b.items || []).join(' ')}`)
      .join(' ')
      .split(/\s+/)
      .filter(Boolean).length;
    return Math.max(1, Math.round(words / 200));
  }

  // ---- Paginação ----------------------------------------------------------

  function paginate(list, page, perPage) {
    const start = (page - 1) * perPage;
    return list.slice(start, start + perPage);
  }

  function pageCount(total, perPage) {
    return Math.max(1, Math.ceil(total / perPage));
  }

  function slugify(value) {
    return value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  global.Query = {
    postById,
    postBySlug,
    categoryById,
    categoryBySlug,
    authorById,
    authorBySlug,
    isLive,
    livePosts,
    sortByDate,
    featuredPost,
    mostRead,
    relatedPosts,
    filterPosts,
    searchSnippet,
    tagCounts,
    archiveGroups,
    postsOfCategory,
    postsOfAuthor,
    countByCategory,
    commentsOfPost,
    threadOfPost,
    commentsByStatus,
    pendingCount,
    totalViews,
    postsThisMonth,
    draftCount,
    scheduledPosts,
    estimateReadingMinutes,
    paginate,
    pageCount,
    slugify,
  };
})(window);
