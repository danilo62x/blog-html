/* ===== Blog layout (three shells) + shared component library =====
   PUBLIC shell (navbar + footer), APP shell (sidebar + topbar) for app-*.html,
   or BLANK shell (auth / 404). Chooses by <body data-shell>. Exposes UI.* render
   helpers and wires theme/lang/menu handlers. Mirrors the React layouts and bl components. */
(function (global) {
  const SHELL = (document.body.getAttribute('data-shell') || 'public').toLowerCase();

  function t(key, opts) {
    return global.I18n ? global.I18n.t(key, opts) : key;
  }
  function tArr(key) {
    return global.I18n ? global.I18n.tArr(key) : [];
  }
  function lang() {
    return global.I18n ? global.I18n.getLang() : 'pt-BR';
  }
  const F = global.Format;
  const fmt = (v) => F.formatCurrency(v, lang());
  const fmtCompact = (v) => F.formatCompact(v, lang());
  const fmtNumber = (v) => F.formatNumber(v, lang());
  const fmtDate = (v) => F.formatDate(v, lang());
  const fmtDateTime = (v) => F.formatDateTime(v, lang());
  const fmtTime = (v) => F.formatTime(v, lang());
  const fmtMonth = (v) => F.formatMonth(v, lang());
  const fmtFileSize = (v) => F.formatFileSize(v);
  const fromNow = (v) => F.fromNow(v, lang());

  const LANGS = global.I18n ? global.I18n.LANGUAGES : [{ code: 'pt-BR', flag: '🇧🇷', label: 'Português' }];

  /** Escape a value used inside an HTML attribute or text node. */
  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Load shared scripts once (pwa).
  (function loadScriptsOnce() {
    ['assets/js/pwa.js'].forEach((src) => {
      if (!document.querySelector(`script[src="${src}"]`)) {
        const sc = document.createElement('script');
        sc.src = src;
        document.head.appendChild(sc);
      }
    });
  })();

  // ============================================================
  // Shared render helpers
  // ============================================================
  function langMenu() {
    return LANGS.map(
      (l) =>
        `<button type="button" class="flex w-full items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 ${
          l.code === lang() ? 'font-medium text-brand-600' : 'text-body'
        }" data-action="set-lang" data-lang="${l.code}"><span>${l.flag}</span> ${l.label}${
          l.code === lang() ? icon('check', { size: 14, className: 'ml-auto' }) : ''
        }</button>`
    ).join('');
  }

  function langDropdown(id) {
    return (
      `<div class="relative" id="${id}"><button type="button" data-action="toggle-lang" data-menu="#${id}-menu" aria-label="${t(
        'common.theme'
      )}" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-base hover:bg-gray-50 dark:hover:bg-gray-800">${
        LANGS.find((l) => l.code === lang()).flag
      }</button><div id="${id}-menu" class="surface-card absolute right-0 mt-3 w-44 rounded-xl border py-1 shadow-theme-lg hidden z-50">${langMenu()}</div></div>`
    );
  }

  const AVATAR_SIZE = {
    xs: 'h-7 w-7 text-[10px]',
    sm: 'h-9 w-9 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-14 w-14 text-base',
    xl: 'h-16 w-16 text-lg',
  };
  function initials(name) {
    if (!name) return '?';
    return name.trim().split(/\s+/).slice(0, 2).map((p) => (p[0] || '').toUpperCase()).join('');
  }
  function avatar(a, size) {
    let src, name;
    if (a && typeof a === 'object') {
      src = a.src;
      name = a.name;
      size = a.size || size;
    } else {
      name = a;
    }
    const dims = AVATAR_SIZE[size] || AVATAR_SIZE.md;
    if (src) return `<img src="${esc(src)}" alt="${esc(name || '')}" loading="lazy" class="shrink-0 rounded-full object-cover ${dims}"/>`;
    return `<span class="flex shrink-0 items-center justify-center rounded-full bg-brand-500 font-semibold text-white ${dims}">${esc(initials(name))}</span>`;
  }

  // ---- Badge — mirrors React Badge ----
  const BADGE_SOFT = {
    brand: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400',
    success: 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500',
    warning: 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500',
    error: 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500',
    gray: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  };
  const BADGE_SOLID = {
    brand: 'bg-brand-500 text-white',
    success: 'bg-success-500 text-white',
    warning: 'bg-warning-500 text-white',
    error: 'bg-error-500 text-white',
    gray: 'bg-gray-500 text-white',
  };
  const BADGE_DOT = {
    brand: 'bg-brand-500',
    success: 'bg-success-500',
    warning: 'bg-warning-500',
    error: 'bg-error-500',
    gray: 'bg-gray-400',
  };
  // badge(label, color, opts) — opts: { variant:'soft'|'solid', dot:bool, icon:name }
  function badge(label, color, opts) {
    color = color || 'brand';
    opts = opts || {};
    const solid = opts.variant === 'solid';
    const styles = solid ? BADGE_SOLID[color] || BADGE_SOLID.brand : BADGE_SOFT[color] || BADGE_SOFT.brand;
    const dot = opts.dot
      ? `<span class="h-1.5 w-1.5 rounded-full ${solid ? 'bg-white' : BADGE_DOT[color] || BADGE_DOT.gray}"></span>`
      : '';
    const ic = opts.icon ? icon(opts.icon, { size: 12, strokeWidth: 2.2 }) : '';
    return `<span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${styles}">${dot}${ic}${label}</span>`;
  }

  // ---- Status pills — mirrors React StatusPill ----
  const POST_COLOR = { rascunho: 'gray', agendado: 'warning', publicado: 'success' };
  const COMMENT_COLOR = { pendente: 'warning', aprovado: 'success', recusado: 'gray', spam: 'error' };
  function postPill(status) {
    return badge(t('postStatuses.' + status), POST_COLOR[status] || 'gray', { dot: true });
  }
  function commentPill(status) {
    return badge(t('commentStatuses.' + status), COMMENT_COLOR[status] || 'gray', { dot: true });
  }

  // ---- KpiCard — mirrors React KpiCard ----
  const KPI_BG = {
    brand: 'bg-brand-50 dark:bg-brand-500/15',
    success: 'bg-success-50 dark:bg-success-500/15',
    warning: 'bg-warning-50 dark:bg-warning-500/15',
    error: 'bg-error-50 dark:bg-error-500/15',
    info: 'bg-blue-light-50 dark:bg-blue-light-500/15',
  };
  const KPI_COLOR = {
    brand: 'text-brand-500',
    success: 'text-success-600',
    warning: 'text-warning-600',
    error: 'text-error-500',
    info: 'text-blue-light-500',
  };
  // kpiCard(o) — o: { title, value, icon, accent, hint, trend, trendValue }
  function kpiCard(o) {
    const accent = o.accent || 'brand';
    const up = o.trend === 'up';
    const trend = o.trend
      ? `<span class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
          up
            ? 'bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500'
            : 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500'
        }">${icon(up ? 'arrow-up' : 'arrow-down', { size: 12, strokeWidth: 2.5 })}${o.trendValue || ''}</span>`
      : '';
    return (
      `<div class="surface-card rounded-2xl border bg-card-bg p-5 shadow-theme-sm md:p-6">` +
      `<div class="flex items-start justify-between">` +
      `<div class="flex h-12 w-12 items-center justify-center rounded-xl ${KPI_BG[accent]}">${icon(o.icon, { size: 22, className: KPI_COLOR[accent] })}</div>` +
      trend +
      `</div>` +
      `<div class="mt-5"><span class="text-sm text-muted">${o.title}</span>` +
      `<h4 class="mt-2 text-title-sm font-bold text-heading">${o.value}</h4>` +
      (o.hint ? `<p class="mt-1 text-xs text-muted">${o.hint}</p>` : '') +
      `</div></div>`
    );
  }

  function emptyState(o) {
    o = o || {};
    return (
      `<div class="flex flex-col items-center justify-center py-16 text-center">` +
      `<span class="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">${icon(o.icon || 'package', { size: 28 })}</span>` +
      `<h3 class="mt-5 text-lg font-semibold text-heading">${o.title || ''}</h3>` +
      (o.description ? `<p class="mt-2 max-w-sm text-sm text-muted">${o.description}</p>` : '') +
      (o.action ? `<div class="mt-6">${o.action}</div>` : '') +
      `</div>`
    );
  }

  function breadcrumb(items) {
    const lis = items
      .map((item, i) => {
        const last = i === items.length - 1;
        const ic = item.icon ? icon(item.icon, { size: 15 }) : '';
        const content =
          item.href && !last
            ? `<a href="${item.href}" class="inline-flex items-center gap-1.5 text-muted transition hover:text-brand-600 dark:hover:text-brand-400">${ic}${item.label}</a>`
            : `<span ${last ? 'aria-current="page"' : ''} class="inline-flex items-center gap-1.5 ${last ? 'font-medium text-heading' : 'text-muted'}">${ic}${item.label}</span>`;
        const sep = !last ? icon('chevron-right', { size: 14, className: 'text-gray-400' }) : '';
        return `<li class="flex items-center gap-1.5">${content}${sep}</li>`;
      })
      .join('');
    return `<nav aria-label="Breadcrumb"><ol class="flex flex-wrap items-center gap-1.5 text-sm">${lis}</ol></nav>`;
  }

  function pageHeader(o) {
    return (
      `<div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">` +
      `<div>` +
      (o.crumbs && o.crumbs.length ? `<div class="mb-2">${breadcrumb(o.crumbs)}</div>` : '') +
      `<h1 class="text-2xl font-bold text-heading">${o.title}</h1>` +
      (o.subtitle ? `<p class="mt-1 text-sm text-muted">${esc(o.subtitle)}</p>` : '') +
      `</div>` +
      (o.action ? `<div class="shrink-0">${o.action}</div>` : '') +
      `</div>`
    );
  }

  function switchToggle(checked, attrs) {
    return (
      `<button type="button" role="switch" aria-checked="${!!checked}" ${attrs || ''} class="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
        checked ? 'bg-brand-500' : 'bg-gray-200 dark:bg-gray-700'
      }"><span class="inline-block h-5 w-5 transform rounded-full bg-white shadow-theme-xs transition ${
        checked ? 'translate-x-5' : 'translate-x-1'
      }"></span></button>`
    );
  }

  // ---- Pagination — mirrors React Pagination. Buttons emit data-page ----
  function pageNav(page, totalPages) {
    if (totalPages <= 1) return '';
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= page - 1 && i <= page + 1)) pages.push(i);
      else if (pages[pages.length - 1] !== '...') pages.push('...');
    }
    const btn =
      'flex h-10 min-w-10 items-center justify-center rounded-lg border border-themed px-3 text-sm font-medium transition disabled:opacity-40';
    const cells = pages
      .map((p) =>
        p === '...'
          ? `<span class="px-1 text-muted">…</span>`
          : `<button type="button" data-page="${p}" class="${btn} ${
              p === page ? 'border-brand-500 bg-brand-500 text-white' : 'text-body hover:text-heading'
            }">${p}</button>`
      )
      .join('');
    return (
      `<nav class="flex items-center justify-center gap-2" aria-label="Pagination">` +
      `<button type="button" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''} class="${btn} text-muted hover:text-heading" aria-label="${t('common.previous')}">${icon('chevron-left', { size: 16 })}</button>` +
      cells +
      `<button type="button" data-page="${page + 1}" ${page >= totalPages ? 'disabled' : ''} class="${btn} text-muted hover:text-heading" aria-label="${t('common.next')}">${icon('chevron-right', { size: 16 })}</button>` +
      `</nav>`
    );
  }

  // ---- PostCard — mirrors React PostCard (default / featured / compact) ----
  function postCard(post, opts) {
    opts = opts || {};
    const st = BL.get();
    const category = Query.categoryById(st.categories, post.categoryId);
    const author = Query.authorById(st.authors, post.authorId);
    const reading = t('post.readingTime', { count: post.readingMinutes });

    if (opts.compact) {
      return (
        `<a href="post.html?slug=${encodeURIComponent(post.slug)}" class="group flex gap-3">` +
        `<img src="${esc(post.cover)}" alt="" loading="lazy" class="h-16 w-20 shrink-0 rounded-lg object-cover"/>` +
        `<div class="min-w-0"><h3 class="line-clamp-2 text-sm font-semibold text-heading transition group-hover:text-brand-600">${esc(post.title)}</h3>` +
        `<p class="mt-1 text-xs text-muted">${fmtDate(post.publishedAt)} · ${reading}</p></div></a>`
      );
    }

    const featured = !!opts.featured;
    return (
      `<article class="surface-card group flex flex-col overflow-hidden rounded-2xl border border-themed shadow-theme-sm transition hover:shadow-theme-lg">` +
      `<a href="post.html?slug=${encodeURIComponent(post.slug)}" class="block overflow-hidden ${featured ? 'aspect-16/9' : 'aspect-3/2'}">` +
      `<img src="${esc(post.cover)}" alt="${esc(post.title)}" loading="lazy" class="h-full w-full object-cover transition duration-500 group-hover:scale-105"/></a>` +
      `<div class="flex flex-1 flex-col p-5 md:p-6">` +
      (category
        ? `<a href="categoria.html?slug=${encodeURIComponent(category.slug)}" class="self-start">${badge(esc(category.name), category.color)}</a>`
        : '') +
      `<h3 class="mt-3 font-bold text-heading ${featured ? 'text-title-sm' : 'text-lg'}">` +
      `<a href="post.html?slug=${encodeURIComponent(post.slug)}" class="transition group-hover:text-brand-600">${esc(post.title)}</a></h3>` +
      `<p class="mt-2 flex-1 text-sm text-muted ${featured ? 'line-clamp-3' : 'line-clamp-2'}">${esc(post.excerpt)}</p>` +
      `<div class="mt-5 flex items-center gap-3 border-t border-themed pt-4">` +
      (author
        ? `<img src="${esc(author.avatar)}" alt="${esc(author.name)}" loading="lazy" class="h-8 w-8 rounded-full object-cover"/>` +
          `<div class="min-w-0 flex-1"><a href="autor.html?slug=${encodeURIComponent(author.slug)}" class="block truncate text-xs font-medium text-heading transition hover:text-brand-600">${esc(author.name)}</a>` +
          `<p class="truncate text-xs text-muted">${fmtDate(post.publishedAt)}</p></div>`
        : '') +
      `<span class="inline-flex shrink-0 items-center gap-1 text-xs text-muted">${icon('clock', { size: 13 })}${reading}</span>` +
      `</div></div></article>`
    );
  }

  // ---- PostBody — renders the block body (paragraph/heading/quote/list/image/code) ----
  function postBody(blocks) {
    const body = (blocks || [])
      .map((block) => {
        switch (block.type) {
          case 'heading':
            return `<h2 class="pt-2 text-xl font-bold text-heading sm:text-2xl">${esc(block.text)}</h2>`;
          case 'quote':
            return (
              `<blockquote class="border-l-4 border-brand-500 py-1 pl-5 text-lg italic leading-relaxed text-heading">${esc(block.text)}` +
              (block.caption ? `<cite class="mt-2 block text-sm not-italic text-muted">— ${esc(block.caption)}</cite>` : '') +
              `</blockquote>`
            );
          case 'list':
            return (
              `<ul class="space-y-2 pl-5">` +
              (block.items || [])
                .map((item) => `<li class="list-disc text-base leading-relaxed text-body marker:text-brand-500">${esc(item)}</li>`)
                .join('') +
              `</ul>`
            );
          case 'image':
            return (
              `<figure><img src="${esc(block.src)}" alt="${esc(block.caption || '')}" loading="lazy" class="w-full rounded-2xl"/>` +
              (block.caption ? `<figcaption class="mt-2 text-center text-xs text-muted">${esc(block.caption)}</figcaption>` : '') +
              `</figure>`
            );
          case 'code':
            return `<pre class="overflow-x-auto rounded-xl border border-themed bg-gray-50 p-4 text-sm leading-relaxed text-body dark:bg-gray-900"><code>${esc(block.text)}</code></pre>`;
          default:
            return `<p class="text-base leading-relaxed text-body">${esc(block.text)}</p>`;
        }
      })
      .join('');
    return `<div class="space-y-6">${body}</div>`;
  }

  // ---- BlockEditor — mirrors React BlockEditor. Emits data-block-* attributes ----
  const BLOCK_TYPES = [
    { type: 'paragraph', icon: 'file-text' },
    { type: 'heading', icon: 'list' },
    { type: 'quote', icon: 'message-circle' },
    { type: 'list', icon: 'list' },
    { type: 'image', icon: 'folder' },
    { type: 'code', icon: 'copy' },
  ];
  function emptyBlock(type) {
    if (type === 'list') return { type, items: [''] };
    if (type === 'image') return { type, src: '', caption: '' };
    return { type, text: '' };
  }
  function blockEditor(blocks) {
    const control =
      'focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body placeholder:text-muted';

    const rows = blocks
      .map((block, index) => {
        const typeSelect =
          `<select data-block-type="${index}" class="h-8 rounded-lg border border-themed bg-transparent px-2 text-xs font-medium text-body focus-ring">` +
          BLOCK_TYPES.map(
            (tp) => `<option value="${tp.type}" ${tp.type === block.type ? 'selected' : ''}>${t('editor.blocks.' + tp.type)}</option>`
          ).join('') +
          `</select>`;

        const tools =
          `<div class="flex items-center gap-1">` +
          `<button type="button" data-block-move="${index}" data-dir="-1" ${index === 0 ? 'disabled' : ''} class="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-heading disabled:opacity-30" aria-label="${t('editor.moveUp')}">${icon('arrow-up', { size: 15 })}</button>` +
          `<button type="button" data-block-move="${index}" data-dir="1" ${index === blocks.length - 1 ? 'disabled' : ''} class="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-heading disabled:opacity-30" aria-label="${t('editor.moveDown')}">${icon('arrow-down', { size: 15 })}</button>` +
          `<button type="button" data-block-remove="${index}" class="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-error-500" aria-label="${t('common.remove')}">${icon('trash', { size: 15 })}</button>` +
          `</div>`;

        let field;
        if (block.type === 'list') {
          field =
            `<div class="space-y-2">` +
            (block.items || [])
              .map(
                (item, j) =>
                  `<div class="flex gap-2"><input value="${esc(item)}" data-block-item="${index}" data-item-index="${j}" class="${control}" placeholder="${t('editor.listItem')}"/>` +
                  `<button type="button" data-block-item-remove="${index}" data-item-index="${j}" class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-error-500" aria-label="${t('common.remove')}">${icon('x', { size: 15 })}</button></div>`
              )
              .join('') +
            `<button type="button" data-block-item-add="${index}" class="inline-flex h-8 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body">${icon('plus', { size: 13 })}${t('editor.addListItem')}</button>` +
            `</div>`;
        } else if (block.type === 'image') {
          field =
            `<div class="space-y-2">` +
            `<input value="${esc(block.src || '')}" data-block-field="${index}" data-field="src" class="${control}" placeholder="${t('editor.imageUrl')}"/>` +
            `<input value="${esc(block.caption || '')}" data-block-field="${index}" data-field="caption" class="${control}" placeholder="${t('editor.imageCaption')}"/>` +
            (block.src ? `<img src="${esc(block.src)}" alt="" class="mt-2 max-h-48 rounded-lg object-cover"/>` : '') +
            `</div>`;
        } else if (block.type === 'heading') {
          field = `<input value="${esc(block.text || '')}" data-block-field="${index}" data-field="text" class="${control} font-semibold" placeholder="${t('editor.headingText')}"/>`;
        } else {
          field =
            `<div class="space-y-2">` +
            `<textarea data-block-field="${index}" data-field="text" rows="${block.type === 'code' ? 6 : 4}" class="${control} ${block.type === 'code' ? 'font-mono' : ''}" placeholder="${t('editor.placeholders.' + block.type)}">${esc(block.text || '')}</textarea>` +
            (block.type === 'quote'
              ? `<input value="${esc(block.caption || '')}" data-block-field="${index}" data-field="caption" class="${control}" placeholder="${t('editor.quoteSource')}"/>`
              : '') +
            `</div>`;
        }

        return (
          `<div class="rounded-xl border border-themed p-4">` +
          `<div class="mb-3 flex items-center justify-between gap-2">${typeSelect}${tools}</div>` +
          field +
          `</div>`
        );
      })
      .join('');

    const adders = BLOCK_TYPES.map(
      (tp) =>
        `<button type="button" data-block-add="${tp.type}" class="inline-flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">${icon(tp.icon, { size: 14 })}${t('editor.blocks.' + tp.type)}</button>`
    ).join('');

    return (
      `<div class="space-y-4" data-block-editor>${rows}` +
      `<div class="flex flex-wrap gap-2 border-t border-themed pt-4"><span class="self-center text-xs uppercase tracking-wider text-muted">${t('editor.addBlock')}</span>${adders}</div>` +
      `</div>`
    );
  }

  // ---- CommentThread — mirrors React CommentThread. Form emits data-comment-form ----
  function commentThread(postId, replyTo) {
    const st = BL.get();
    const thread = Query.threadOfPost(st.comments, postId);
    const total = thread.reduce((sum, item) => sum + 1 + item.replies.length, 0);
    const input = 'h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body focus-ring';

    const items = thread
      .map(
        (row) =>
          `<li>` +
          `<article class="flex gap-3"><img src="${esc(row.comment.avatar)}" alt="" loading="lazy" class="h-10 w-10 shrink-0 rounded-full object-cover"/>` +
          `<div class="min-w-0 flex-1"><div class="flex flex-wrap items-baseline gap-x-2">` +
          `<p class="text-sm font-semibold text-heading">${esc(row.comment.author)}</p>` +
          `<p class="text-xs text-muted">${fmtDateTime(row.comment.createdAt)}</p></div>` +
          `<p class="mt-1.5 text-sm leading-relaxed text-body">${esc(row.comment.body)}</p>` +
          `<button type="button" data-comment-reply="${row.comment.id}" class="mt-2 inline-flex items-center gap-1 text-xs font-medium text-brand-600 dark:text-brand-400">${icon('message-circle', { size: 13 })}${
            replyTo === row.comment.id ? t('comments.cancelReply') : t('comments.reply')
          }</button></div></article>` +
          (row.replies.length
            ? `<ul class="mt-4 space-y-4 border-l border-themed pl-6 sm:ml-5">` +
              row.replies
                .map(
                  (reply) =>
                    `<li class="flex gap-3"><img src="${esc(reply.avatar)}" alt="" loading="lazy" class="h-8 w-8 shrink-0 rounded-full object-cover"/>` +
                    `<div class="min-w-0"><div class="flex flex-wrap items-baseline gap-x-2">` +
                    `<p class="text-sm font-semibold text-heading">${esc(reply.author)}</p>` +
                    `<p class="text-xs text-muted">${fmtDateTime(reply.createdAt)}</p></div>` +
                    `<p class="mt-1 text-sm leading-relaxed text-body">${esc(reply.body)}</p></div></li>`
                )
                .join('') +
              `</ul>`
            : '') +
          `</li>`
      )
      .join('');

    return (
      `<section data-comment-thread="${postId}">` +
      `<h2 class="text-lg font-bold text-heading">${t('comments.title', { count: total })}</h2>` +
      `<ul class="mt-6 space-y-6">${items}${thread.length === 0 ? `<li class="text-sm text-muted">${t('comments.empty')}</li>` : ''}</ul>` +
      `<form data-comment-form class="surface-card mt-8 rounded-2xl border border-themed p-5 md:p-6">` +
      `<h3 class="text-base font-semibold text-heading">${replyTo ? t('comments.replyingTo') : t('comments.leaveOne')}</h3>` +
      `<div class="mt-4 grid gap-4 sm:grid-cols-2">` +
      `<input required name="name" placeholder="${t('comments.name')}" class="${input}"/>` +
      `<input required type="email" name="email" placeholder="${t('comments.email')}" class="${input}"/></div>` +
      `<textarea required name="body" rows="4" placeholder="${t('comments.placeholder')}" class="focus-ring mt-4 w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body"></textarea>` +
      `<p class="mt-2 text-xs text-muted">${t('comments.moderationNote')}</p>` +
      `<button type="submit" class="mt-4 inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">${t('comments.send')}${icon('arrow-right', { size: 16 })}</button>` +
      `</form></section>`
    );
  }

  // ---- Newsletter — mirrors React Newsletter. Handled by the delegated submit ----
  function newsletter(compact) {
    const count = Data.NEWSLETTER_COUNT;
    return (
      `<section class="rounded-2xl border border-themed ${compact ? 'surface-card p-5' : 'bg-brand-500 px-6 py-10 text-center sm:px-12'}">` +
      `<h2 class="${compact ? 'text-base font-bold text-heading' : 'text-title-sm font-bold text-white'}">${t('newsletter.title')}</h2>` +
      `<p class="mt-2 text-sm ${compact ? 'text-muted' : 'mx-auto max-w-lg text-brand-100'}">${t('newsletter.subtitle', { count, formatted: fmtNumber(count) })}</p>` +
      `<form data-newsletter class="mt-5 flex gap-2 ${compact ? 'flex-col' : 'mx-auto max-w-md flex-col sm:flex-row'}">` +
      `<input type="email" required name="email" placeholder="${t('newsletter.placeholder')}" class="h-11 flex-1 rounded-lg border px-3.5 text-sm focus-ring ${
        compact ? 'border-themed bg-transparent text-body' : 'border-transparent bg-white text-gray-900 placeholder:text-gray-400'
      }"/>` +
      `<button type="submit" class="inline-flex h-11 items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium transition ${
        compact ? 'bg-brand-500 text-white hover:bg-brand-600' : 'bg-brand-700 text-white hover:bg-brand-800'
      }">${t('newsletter.cta')}${icon('mail', { size: 16 })}</button>` +
      `</form></section>`
    );
  }

  // ---- AuthShell — blank layout wrapper for login / register / forgot ----
  function authShell(title, subtitle, inner, footer) {
    return (
      `<div class="relative flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 via-white to-brand-100 px-4 py-10 dark:from-gray-900 dark:via-gray-dark dark:to-gray-900">` +
      `<div class="absolute inset-0 -z-10 overflow-hidden"><div class="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-500/10"></div><div class="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-warning-100/60 blur-3xl dark:bg-brand-700/10"></div></div>` +
      `<div class="w-full max-w-md"><div class="mb-6 flex flex-col items-center">` +
      `<a href="index.html" class="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-theme-md">${icon('file-text', { size: 26 })}</a>` +
      `<h1 class="mt-5 text-title-sm font-bold text-heading">${title}</h1>` +
      `<p class="mt-2 text-center text-sm text-muted">${subtitle}</p></div>` +
      `<div class="surface-card rounded-2xl border p-6 shadow-theme-md md:p-8">${inner}</div>` +
      (footer ? `<p class="mt-6 text-center text-sm text-muted">${footer}</p>` : '') +
      `<p class="mt-6 text-center text-xs text-muted"><a href="index.html" class="hover:text-brand-500">← ${t('brand')}</a></p></div></div>`
    );
  }

  // tabs(items, active) — items: [{ label, icon, content }]. Click calls window.onTabChange.
  function tabs(items, active) {
    active = active || 0;
    const heads = items
      .map(
        (it, i) =>
          `<button type="button" role="tab" aria-selected="${i === active}" data-tab="${i}" class="-mb-px inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition ${
            i === active
              ? 'border-brand-500 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-muted hover:border-gray-300 hover:text-body dark:hover:border-gray-700'
          }">${it.icon ? icon(it.icon, { size: 16 }) : ''}${it.label}</button>`
      )
      .join('');
    return (
      `<div data-tabs><div class="flex gap-1 overflow-x-auto border-b border-themed no-scrollbar" role="tablist">${heads}</div>` +
      `<div data-tab-panel class="pt-5 text-sm text-body" role="tabpanel">${items[active] ? items[active].content : ''}</div></div>`
    );
  }

  // modal(id, opts) — opts: { title, subtitle, body, footer, size }. Hidden by default.
  const MODAL_SIZE = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-2xl', xl: 'max-w-4xl' };
  function modal(id, opts) {
    opts = opts || {};
    return (
      `<div id="${id}" class="fixed inset-0 z-[80] hidden" data-modal>` +
      `<div class="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" data-modal-close></div>` +
      `<div class="relative flex min-h-full items-center justify-center p-4"><div class="surface-card w-full ${MODAL_SIZE[opts.size] || MODAL_SIZE.md} overflow-hidden rounded-2xl border shadow-theme-xl">` +
      `<header class="flex items-center justify-between border-b border-themed px-5 py-4"><div><h3 class="text-base font-semibold text-heading" data-modal-title>${opts.title || ''}</h3>${opts.subtitle ? `<p class="mt-0.5 text-xs text-muted">${opts.subtitle}</p>` : ''}</div>` +
      `<button type="button" data-modal-close class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200" aria-label="${t('common.close')}">${icon('x', { size: 20 })}</button></header>` +
      `<div class="max-h-[70vh] overflow-y-auto px-5 py-5" data-modal-body>${opts.body || ''}</div>` +
      (opts.footer ? `<footer class="flex items-center justify-end gap-2 border-t border-themed px-5 py-3" data-modal-footer>${opts.footer}</footer>` : '') +
      `</div></div></div>`
    );
  }
  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }
  function closeModal(id) {
    const el = typeof id === 'string' ? document.getElementById(id) : id;
    if (el) el.classList.add('hidden');
  }

  // drawer(id, opts) — right-side panel. opts: { title, subtitle, body, footer }
  function drawer(id, opts) {
    opts = opts || {};
    return (
      `<div id="${id}" class="fixed inset-0 z-[70] hidden" data-drawer>` +
      `<div class="absolute inset-0 bg-gray-900/50" data-drawer-close></div>` +
      `<aside class="surface-card absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l shadow-theme-xl" role="dialog">` +
      `<div class="flex items-start justify-between border-b border-themed px-5 py-4"><div><h2 class="text-lg font-semibold text-heading" data-drawer-title>${opts.title || ''}</h2><p class="mt-0.5 text-xs text-muted" data-drawer-subtitle>${opts.subtitle || ''}</p></div>` +
      `<button type="button" data-drawer-close class="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:text-heading" aria-label="${t('common.close')}">${icon('x', { size: 20 })}</button></div>` +
      `<div class="flex-1 overflow-y-auto px-5 py-4" data-drawer-body>${opts.body || ''}</div>` +
      `<div class="border-t border-themed px-5 py-4" data-drawer-footer>${opts.footer || ''}</div>` +
      `</aside></div>`
    );
  }
  function openDrawer(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }
  function closeDrawer(id) {
    const el = typeof id === 'string' ? document.getElementById(id) : id;
    if (el) el.classList.add('hidden');
  }

  // ============================================================
  // Chrome: public navbar / footer
  // ============================================================
  function brandLogo(size) {
    return `<span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white shadow-theme-md">${icon('file-text', { size: size || 18 })}</span>`;
  }

  function renderPublicNavbar() {
    const dark = UIState.get().darkMode;
    const isAuth = Auth.isAuthenticated();
    const categories = BL.get().categories;
    const here = window.location.pathname.split('/').pop() || 'index.html';
    const currentSlug = new URLSearchParams(window.location.search).get('slug');

    const linkCls = (active) =>
      `rounded-lg px-3 py-2 text-sm font-medium transition ${active ? 'text-brand-600 dark:text-brand-400' : 'text-body hover:text-heading'}`;

    const links =
      categories
        .slice(0, 4)
        .map(
          (c) =>
            `<a href="categoria.html?slug=${encodeURIComponent(c.slug)}" class="${linkCls(here === 'categoria.html' && currentSlug === c.slug)}">${esc(c.name)}</a>`
        )
        .join('') +
      `<a href="arquivo.html" class="${linkCls(here === 'arquivo.html')}">${t('nav.archive')}</a>` +
      `<a href="sobre.html" class="${linkCls(here === 'sobre.html')}">${t('nav.about')}</a>`;

    const mobileLinks =
      categories
        .map(
          (c) =>
            `<a href="categoria.html?slug=${encodeURIComponent(c.slug)}" class="rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">${esc(c.name)}</a>`
        )
        .join('') +
      `<a href="arquivo.html" class="rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">${t('nav.archive')}</a>` +
      `<a href="sobre.html" class="rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">${t('nav.about')}</a>`;

    const account = isAuth
      ? `<a href="app.html" class="hidden h-10 items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 sm:flex">${t('nav.dashboard')}</a>`
      : `<a href="login.html" class="hidden h-10 items-center rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800 sm:flex">${t('nav.login')}</a>`;

    const searchForm = (cls, inputCls) =>
      `<form data-nav-search class="relative ${cls}"><span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">${icon('search', { size: 16 })}</span>` +
      `<input name="q" placeholder="${t('nav.searchPlaceholder')}" class="${inputCls} rounded-lg border border-themed bg-transparent pl-9 pr-3 text-sm text-body focus-ring"/></form>`;

    return (
      `<div class="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">` +
      `<a href="index.html" class="flex items-center gap-2.5">${brandLogo()}<span class="text-lg font-bold text-heading">${t('brand')}</span></a>` +
      `<nav class="ml-6 hidden items-center gap-1 lg:flex">${links}</nav>` +
      `<div class="ml-auto flex items-center gap-1 sm:gap-2">` +
      searchForm('hidden xl:block', 'h-10 w-52') +
      `<button type="button" data-action="toggle-dark" aria-label="${t('common.theme')}" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">${icon(dark ? 'sun' : 'moon', { size: 18 })}</button>` +
      langDropdown('tx-lang') +
      account +
      `<button type="button" data-action="toggle-mobile-menu" class="flex h-10 w-10 items-center justify-center rounded-lg text-body lg:hidden" aria-label="Menu">${icon('menu', { size: 22 })}</button>` +
      `</div></div>` +
      `<div id="tx-mobile-menu" class="surface-card border-t border-themed lg:hidden hidden"><nav class="flex flex-col gap-1 px-4 py-4 sm:px-6">` +
      searchForm('mb-2', 'h-11 w-full') +
      mobileLinks +
      `<div class="mt-2 border-t border-themed pt-3"><a href="${isAuth ? 'app.html' : 'login.html'}" class="flex h-11 items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white">${
        isAuth ? t('nav.dashboard') : t('nav.login')
      }</a></div></nav></div>`
    );
  }

  function renderPublicFooter() {
    const year = new Date().getFullYear();
    const categories = BL.get().categories;
    const links =
      categories
        .map(
          (c) =>
            `<a href="categoria.html?slug=${encodeURIComponent(c.slug)}" class="text-muted transition hover:text-brand-600">${esc(c.name)}</a>`
        )
        .join('') +
      `<a href="arquivo.html" class="text-muted transition hover:text-brand-600">${t('nav.archive')}</a>` +
      `<a href="contato.html" class="text-muted transition hover:text-brand-600">${t('nav.contact')}</a>`;
    const social = ['github', 'slack', 'globe']
      .map(
        (ic) =>
          `<a href="#" aria-label="${ic}" class="flex h-9 w-9 items-center justify-center rounded-full border border-themed text-muted transition hover:text-brand-500">${icon(ic, { size: 16 })}</a>`
      )
      .join('');
    return (
      `<div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">` +
      `<div class="flex flex-col items-start justify-between gap-8 lg:flex-row">` +
      `<div class="max-w-sm"><a href="index.html" class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">${icon('file-text', { size: 18 })}</span><span class="text-lg font-bold text-heading">${t('brand')}</span></a>` +
      `<p class="mt-4 text-sm text-muted">${t('landing.footer.tagline')}</p></div>` +
      `<div class="flex flex-wrap gap-x-10 gap-y-2 text-sm">${links}</div>` +
      `</div>` +
      `<div class="mt-10 flex flex-col items-center justify-between gap-4 border-t border-themed pt-6 sm:flex-row">` +
      `<p class="text-xs text-muted">© ${year} ${t('brand')}. ${t('landing.footer.rights')}</p>` +
      `<div class="flex items-center gap-3">${social}</div></div></div>`
    );
  }

  // ============================================================
  // Chrome: app sidebar / topbar / footer
  // ============================================================
  const APP_SECTIONS = [
    {
      titleKey: 'appNav.editorial',
      items: [
        { href: 'app.html', labelKey: 'appNav.dashboard', icon: 'dashboard' },
        { href: 'app-posts.html', labelKey: 'appNav.posts', icon: 'file-text' },
        { href: 'app-comentarios.html', labelKey: 'appNav.comments', icon: 'message-circle' },
      ],
    },
    {
      titleKey: 'appNav.library',
      items: [
        { href: 'app-categorias.html', labelKey: 'appNav.categories', icon: 'tag' },
        { href: 'app-midia.html', labelKey: 'appNav.media', icon: 'folder' },
        { href: 'app-autores.html', labelKey: 'appNav.authors', icon: 'users' },
      ],
    },
    { titleKey: 'appNav.settingsSection', items: [{ href: 'app-configuracoes.html', labelKey: 'appNav.settings', icon: 'settings' }] },
  ];

  function renderSidebar() {
    const collapsed = UIState.get().sidebarCollapsed;
    let here = window.location.pathname.split('/').pop() || 'app.html';
    if (here === 'app-post.html') here = 'app-posts.html';

    const navCls = (active) =>
      `group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${collapsed ? 'justify-center' : ''} ${
        active ? 'is-sidebar-active' : 'is-sidebar-inactive'
      }`;

    const sections = APP_SECTIONS.map(
      (section) =>
        `<nav>${collapsed ? '' : `<h3 class="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider">${t(section.titleKey)}</h3>`}<ul class="flex flex-col gap-1">${section.items
          .map((item) => {
            const active = item.href === here;
            return `<li><a href="${item.href}" class="${navCls(active)}" ${collapsed ? `title="${t(item.labelKey)}"` : ''}>${icon(item.icon, { size: 20 })}${
              collapsed ? '' : `<span class="flex-1">${t(item.labelKey)}</span>`
            }</a></li>`;
          })
          .join('')}</ul></nav>`
    ).join('');

    return (
      `<div class="flex items-center pt-7 pb-6 ${collapsed ? 'justify-center' : 'justify-between'}">` +
      `<a href="app.html" class="flex items-center gap-2.5"><span class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white shadow-theme-sm">${icon('file-text', { size: 18 })}</span>${
        collapsed ? '' : `<span data-brand-text class="text-lg font-semibold">${t('brand')}</span>`
      }</a>` +
      (collapsed
        ? ''
        : `<button type="button" data-action="toggle-sidebar" class="is-sidebar-inactive hidden h-8 w-8 items-center justify-center rounded-lg border border-themed lg:flex" title="${t('appNav.collapse')}">${icon('chevron-right', { size: 14, className: 'rotate-180' })}</button>`) +
      `</div>` +
      `<div class="flex flex-col gap-5 overflow-y-auto no-scrollbar pb-4">${sections}</div>` +
      `<div class="mt-auto space-y-3 border-t border-themed py-4">` +
      (collapsed
        ? ''
        : `<div class="rounded-xl bg-brand-50 p-4 dark:bg-brand-500/10"><p class="text-xs font-medium text-muted">${t('appNav.proTitle')}</p><p class="mt-0.5 text-sm font-semibold text-heading">${t('appNav.proDesc')}</p>` +
          `<a href="app-posts.html" class="mt-3 flex h-9 w-full items-center justify-center rounded-lg bg-brand-500 text-xs font-medium text-white transition hover:bg-brand-600">${t('appNav.openPosts')}</a></div>`) +
      `<button type="button" data-action="logout" class="${navCls(false)} w-full" ${collapsed ? `title="${t('appNav.logout')}"` : ''}>${icon('logout', { size: 20 })}${
        collapsed ? '' : `<span>${t('appNav.logout')}</span>`
      }</button>` +
      `</div>`
    );
  }

  const NOTIFICATIONS = [
    { id: 1, key: 'newComment', name: 'Rodrigo Amaral', time: 'Há 5 min', read: false },
    { id: 2, key: 'postPublished', name: 'Quando o cache vira o problema', time: 'Há 18 min', read: false },
    { id: 3, key: 'scheduled', name: 'O custo real do trabalho remoto', time: 'Há 2 horas', read: true },
  ];

  function renderTopbar() {
    const dark = UIState.get().darkMode;
    const user = Auth.getUser();
    const notifs = NOTIFICATIONS.map(
      (n) =>
        `<li class="flex gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800"><span class="mt-1 flex h-2 w-2 shrink-0 rounded-full ${
          n.read ? 'bg-gray-300' : 'bg-brand-500'
        }"></span><div class="flex-1"><p class="text-sm font-medium text-heading">${t('notifications.' + n.key, { name: n.name })}</p><p class="text-xs text-muted">${n.time}</p></div></li>`
    ).join('');

    return (
      `<div class="flex flex-grow items-center justify-between gap-4 px-4 py-3 md:px-6 2xl:px-10">` +
      `<div class="flex items-center gap-3">` +
      `<button type="button" data-action="toggle-sidebar-responsive" class="flex h-10 w-10 items-center justify-center rounded-lg border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800" aria-label="Toggle sidebar">${icon('menu', { size: 20 })}</button>` +
      `<a href="app-posts.html" class="hidden h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 sm:flex">${icon('file-text', { size: 18 })} ${t('appNav.posts')}</a>` +
      `</div>` +
      `<div class="flex items-center gap-2">` +
      `<a href="index.html" class="hidden h-10 items-center gap-2 rounded-lg border border-themed px-3 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800 sm:flex">${icon('globe', { size: 16 })} ${t('brand')}</a>` +
      langDropdown('tx-app-lang') +
      `<button type="button" data-action="toggle-dark" class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800" aria-label="${t('common.theme')}">${icon(dark ? 'sun' : 'moon', { size: 18 })}</button>` +
      `<div class="relative" id="tx-notif"><button type="button" data-action="toggle-menu" data-menu="#tx-notif-menu" class="relative flex h-10 w-10 items-center justify-center rounded-full border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800" aria-label="${t('appNav.notifications')}">${icon('bell', { size: 18 })}<span class="absolute top-1.5 right-1.5 flex h-2 w-2"><span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-error-400 opacity-75"></span><span class="relative inline-flex h-2 w-2 rounded-full bg-error-500"></span></span></button>` +
      `<div id="tx-notif-menu" class="surface-card absolute right-0 mt-3 w-80 rounded-xl border shadow-theme-lg hidden z-50"><div class="flex items-center justify-between border-b border-themed px-4 py-3"><p class="text-sm font-semibold text-heading">${t('appNav.notifications')}</p></div><ul class="max-h-72 divide-themed overflow-y-auto">${notifs}</ul></div></div>` +
      `<div class="relative" id="tx-profile"><button type="button" data-action="toggle-menu" data-menu="#tx-profile-menu" class="ml-1 flex items-center gap-3"><span class="hidden text-right lg:block"><span class="block text-sm font-medium text-heading">${esc(
        (user && user.name) || 'Convidado'
      )}</span><span class="block text-xs text-muted">${esc((user && user.role) || '—')}</span></span>${avatar((user && user.name) || '?', 'md')}${icon('chevron-down', {
        size: 16,
        className: 'text-muted',
      })}</button>` +
      `<div id="tx-profile-menu" class="surface-card absolute right-0 mt-3 w-56 rounded-xl border shadow-theme-lg hidden z-50"><div class="border-b border-themed px-4 py-3"><p class="text-sm font-medium text-heading">${esc(
        (user && user.name) || 'Convidado'
      )}</p><p class="text-xs text-muted">${esc((user && user.email) || '')}</p></div>` +
      `<ul class="py-1"><li><a href="app-configuracoes.html" class="flex items-center gap-2 px-4 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800">${icon('settings', { size: 16 })} ${t('appNav.settings')}</a></li></ul>` +
      `<div class="border-t border-themed py-1"><button type="button" data-action="logout" class="flex w-full items-center gap-2 px-4 py-2 text-sm text-error-600 hover:bg-error-50 dark:hover:bg-error-500/10">${icon('logout', { size: 16 })} ${t('appNav.logout')}</button></div></div></div>` +
      `</div></div>`
    );
  }

  function renderAppFooter() {
    const year = new Date().getFullYear();
    return (
      `<div class="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">` +
      `<p class="text-xs text-muted">© ${year} ${t('brand')}. ${t('landing.footer.rights')}</p>` +
      `<div class="flex items-center gap-4 text-xs text-muted"><a href="sobre.html" class="hover:text-brand-500">${t('nav.about')}</a><a href="contato.html" class="hover:text-brand-500">${t('nav.contact')}</a><a href="arquivo.html" class="hover:text-brand-500">${t('nav.archive')}</a></div></div>`
    );
  }

  // ============================================================
  // Cookie banner + toasts
  // ============================================================
  function renderCookieBanner() {
    const ui = UIState.get();
    if (!ui.showCookieBanner) return '';
    return (
      `<div class="fixed inset-x-0 bottom-0 z-[90] p-4"><div class="surface-card mx-auto flex max-w-3xl flex-col gap-4 rounded-2xl border p-5 shadow-theme-xl sm:flex-row sm:items-center">` +
      `<span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">${icon('cookie', { size: 22 })}</span>` +
      `<div class="flex-1"><p class="text-sm font-semibold text-heading">${t('cookie.title')}</p>` +
      `<p class="mt-0.5 text-xs text-muted">${t('cookie.desc')} <a href="#" class="font-medium text-brand-500 hover:text-brand-600">${t('cookie.policy')}</a></p></div>` +
      `<div class="flex shrink-0 items-center gap-2">` +
      `<button type="button" data-action="decline-cookies" class="focus-ring rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">${t('cookie.decline')}</button>` +
      `<button type="button" data-action="accept-cookies" class="focus-ring rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600">${t('cookie.accept')}</button>` +
      `</div></div></div>`
    );
  }
  function updateCookieBanner() {
    const el = document.getElementById('tx-cookie');
    if (el) el.innerHTML = renderCookieBanner();
  }

  const TOAST_STYLES = {
    success: { border: 'border-success-200 dark:border-success-500/30', icon: 'check', color: 'text-success-500' },
    error: { border: 'border-error-200 dark:border-error-500/30', icon: 'x', color: 'text-error-500' },
    warning: { border: 'border-warning-200 dark:border-warning-500/30', icon: 'bell', color: 'text-warning-500' },
    info: { border: 'border-blue-light-200 dark:border-blue-light-500/30', icon: 'bell', color: 'text-blue-light-500' },
  };
  function notify(message, type, duration) {
    type = type || 'info';
    duration = duration || 4000;
    const s = TOAST_STYLES[type] || TOAST_STYLES.info;
    const stack = document.getElementById('tx-toast-stack');
    if (!stack) {
      console.log('[notify]', message);
      return;
    }
    const el = document.createElement('div');
    el.className =
      'pointer-events-auto flex w-80 items-start gap-3 rounded-lg border bg-white p-4 shadow-theme-md dark:bg-gray-dark ' + s.border;
    el.innerHTML =
      '<span class="' + s.color + '">' + icon(s.icon, { size: 20 }) + '</span>' +
      '<div class="flex-1"><p class="text-sm font-medium text-heading">' + esc(message) + '</p></div>' +
      '<button type="button" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">' + icon('x', { size: 16 }) + '</button>';
    el.querySelector('button').addEventListener('click', () => el.remove());
    stack.appendChild(el);
    setTimeout(() => el.remove(), duration);
  }

  // ============================================================
  // DOM update helpers
  // ============================================================
  function updateNavbar() {
    const el = document.getElementById('tx-navbar');
    if (el) el.innerHTML = renderPublicNavbar();
  }
  function updateFooter() {
    const el = document.getElementById('tx-footer');
    if (el) el.innerHTML = renderPublicFooter();
  }
  function updateSidebar() {
    const el = document.getElementById('tx-sidebar');
    if (!el) return;
    el.style.width = UIState.get().sidebarCollapsed ? '90px' : '280px';
    el.innerHTML = renderSidebar();
  }
  function updateTopbar() {
    const el = document.getElementById('tx-topbar');
    if (el) el.innerHTML = renderTopbar();
  }
  function updateAppFooter() {
    const el = document.getElementById('tx-app-footer');
    if (el) el.innerHTML = renderAppFooter();
  }
  function updateSidebarMobile() {
    const el = document.getElementById('tx-sidebar');
    const overlay = document.getElementById('tx-sidebar-overlay');
    if (!el) return;
    const open = UIState.get().sidebarMobileOpen;
    el.classList.toggle('translate-x-0', open);
    el.classList.toggle('-translate-x-full', !open);
    if (overlay) overlay.classList.toggle('hidden', !open);
  }

  // ============================================================
  // Event delegation
  // ============================================================
  function closeAllMenus(except) {
    document.querySelectorAll('[id$="-menu"]').forEach((m) => {
      if (m !== except) m.classList.add('hidden');
    });
  }

  function handleClick(e) {
    const trigger = e.target.closest('[data-action], [data-tab], [data-page], [data-modal-close], [data-drawer-close]');

    if (!trigger || ((trigger.getAttribute('data-action') || '').indexOf('toggle-menu') === -1 && trigger.getAttribute('data-action') !== 'toggle-lang')) {
      closeAllMenus();
    }
    if (!trigger) return;

    if (trigger.hasAttribute('data-tab')) {
      const wrap = trigger.closest('[data-tabs]');
      if (typeof global.onTabChange === 'function') global.onTabChange(Number(trigger.getAttribute('data-tab')), wrap);
      return;
    }
    if (trigger.hasAttribute('data-page')) {
      const page = Number(trigger.getAttribute('data-page'));
      if (typeof global.onPageChange === 'function') global.onPageChange(page);
      return;
    }
    if (trigger.hasAttribute('data-modal-close')) {
      closeModal(trigger.closest('[data-modal]'));
      return;
    }
    if (trigger.hasAttribute('data-drawer-close')) {
      closeDrawer(trigger.closest('[data-drawer]'));
      return;
    }

    const action = trigger.getAttribute('data-action');
    switch (action) {
      case 'toggle-dark':
        UIState.toggleDarkMode();
        if (SHELL === 'public') updateNavbar();
        else if (SHELL === 'app') updateTopbar();
        if (typeof global.onThemeChange === 'function') setTimeout(global.onThemeChange, 50);
        break;
      case 'toggle-lang':
      case 'toggle-menu': {
        e.stopPropagation();
        const sel = trigger.getAttribute('data-menu');
        const menu = sel && document.querySelector(sel);
        closeAllMenus(menu);
        if (menu) menu.classList.toggle('hidden');
        break;
      }
      case 'set-lang':
        e.stopPropagation();
        closeAllMenus();
        if (global.I18n) global.I18n.setLang(trigger.getAttribute('data-lang'));
        break;
      case 'toggle-mobile-menu': {
        const menu = document.getElementById('tx-mobile-menu');
        if (menu) menu.classList.toggle('hidden');
        break;
      }
      case 'toggle-sidebar':
        UIState.toggleSidebar();
        updateSidebar();
        break;
      case 'toggle-sidebar-responsive':
        if (window.innerWidth < 1024) UIState.toggleSidebarMobile();
        else {
          UIState.toggleSidebar();
          updateSidebar();
        }
        break;
      case 'close-sidebar-mobile':
        UIState.toggleSidebarMobile(false);
        break;
      case 'logout':
        Auth.logout();
        window.location.href = 'login.html';
        break;
      case 'accept-cookies':
        UIState.acceptCookies();
        updateCookieBanner();
        break;
      case 'decline-cookies':
        UIState.declineCookies();
        updateCookieBanner();
        break;
      case 'open-cookie-banner':
        UIState.openCookieBanner();
        updateCookieBanner();
        break;
    }
  }

  function handleSubmit(e) {
    const navSearch = e.target.closest('[data-nav-search]');
    if (navSearch) {
      e.preventDefault();
      const term = (navSearch.q.value || '').trim();
      if (!term) return;
      window.location.href = `busca.html?q=${encodeURIComponent(term)}`;
      return;
    }
    const news = e.target.closest('[data-newsletter]');
    if (news) {
      e.preventDefault();
      const email = (news.email.value || '').trim();
      if (!/.+@.+\..+/.test(email)) return;
      notify(t('newsletter.success'), 'success');
      news.reset();
    }
  }

  // ============================================================
  // Init
  // ============================================================
  function buildPublicShell(inner) {
    return (
      `<div class="flex min-h-screen flex-col" style="background-color:var(--tx-body-bg)">` +
      `<header id="tx-navbar" class="surface-header sticky top-0 z-40 border-b border-themed backdrop-blur"></header>` +
      `<main id="tx-main" class="flex-1">${inner}</main>` +
      `<footer id="tx-footer" class="border-t border-themed surface-card"></footer>` +
      `<div id="tx-cookie"></div>` +
      `<div id="tx-toast-stack" class="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2"></div>` +
      `</div>`
    );
  }

  function buildAppShell(inner) {
    const wide = document.body.getAttribute('data-wide') === 'true';
    return (
      `<div class="flex h-screen overflow-hidden" style="background-color:var(--tx-body-bg)">` +
      `<aside id="tx-sidebar" class="surface-sidebar fixed left-0 top-0 z-50 flex h-screen flex-col overflow-y-hidden border-r px-4 transition-transform duration-300 -translate-x-full lg:static lg:translate-x-0" style="width:280px"></aside>` +
      `<div id="tx-sidebar-overlay" class="fixed inset-0 z-40 bg-gray-900/50 lg:hidden hidden" data-action="close-sidebar-mobile"></div>` +
      `<div class="relative flex flex-1 flex-col overflow-x-hidden overflow-y-auto">` +
      `<header id="tx-topbar" class="surface-header sticky top-0 z-30 flex w-full border-b"></header>` +
      `<main class="flex-1"><div class="${wide ? 'h-full p-3 md:p-4' : 'mx-auto max-w-screen-2xl p-4 md:p-6 2xl:p-10'}">${inner}</div></main>` +
      (wide ? '' : `<footer id="tx-app-footer" class="surface-header border-t px-4 py-4 md:px-6 2xl:px-10"></footer>`) +
      `</div>` +
      `<div id="tx-cookie"></div>` +
      `<div id="tx-toast-stack" class="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2"></div>` +
      `</div>`
    );
  }

  function buildBlankShell(inner) {
    return inner + `<div id="tx-toast-stack" class="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-2"></div>`;
  }

  function init() {
    const app = document.getElementById('app');
    if (!app) return;

    if (SHELL === 'app' || document.body.getAttribute('data-guard') === 'true') {
      if (!Auth.requireAuth()) return;
    }

    const inner = app.innerHTML;
    if (SHELL === 'app') app.outerHTML = buildAppShell(inner);
    else if (SHELL === 'blank') app.outerHTML = buildBlankShell(inner);
    else app.outerHTML = buildPublicShell(inner);

    global.UIToast = notify;
    global.notify = notify;

    const renderChrome = () => {
      if (SHELL === 'public') {
        updateNavbar();
        updateFooter();
        updateCookieBanner();
      } else if (SHELL === 'app') {
        updateSidebar();
        updateTopbar();
        updateAppFooter();
        updateSidebarMobile();
        updateCookieBanner();
      }
    };
    renderChrome();

    document.addEventListener('i18n:changed', () => {
      renderChrome();
      if (typeof global.renderPage === 'function') global.renderPage();
    });

    UIState.subscribe(() => {
      if (SHELL === 'app') updateSidebarMobile();
    });

    document.addEventListener('click', handleClick);
    document.addEventListener('submit', handleSubmit);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllMenus();
        document.querySelectorAll('[data-modal]:not(.hidden)').forEach((m) => m.classList.add('hidden'));
        document.querySelectorAll('[data-drawer]:not(.hidden)').forEach((m) => m.classList.add('hidden'));
        if (UIState.get().sidebarMobileOpen) UIState.toggleSidebarMobile(false);
      }
    });

    // Cookie banner shows up on the first visit (no choice persisted yet).
    if (SHELL !== 'blank' && !UIState.get().cookiesAccepted) {
      setTimeout(() => {
        UIState.openCookieBanner();
        updateCookieBanner();
      }, 800);
    }

    if (global.I18n) global.I18n.whenReady(() => typeof global.renderPage === 'function' && global.renderPage());
    else if (typeof global.renderPage === 'function') global.renderPage();
  }

  // Expose helpers for pages.
  global.UI = {
    t,
    tArr,
    lang,
    esc,
    fmt,
    fmtCompact,
    fmtNumber,
    fmtDate,
    fmtDateTime,
    fmtTime,
    fmtMonth,
    fmtFileSize,
    fromNow,
    icon,
    notify,
    avatar,
    initials,
    badge,
    postPill,
    commentPill,
    kpiCard,
    emptyState,
    breadcrumb,
    pageHeader,
    switchToggle,
    pageNav,
    postCard,
    postBody,
    blockEditor,
    emptyBlock,
    commentThread,
    newsletter,
    authShell,
    tabs,
    modal,
    openModal,
    closeModal,
    drawer,
    openDrawer,
    closeDrawer,
  };
  global.Layout = { init, updateNavbar, updateFooter, updateSidebar, updateTopbar, updateCookieBanner };

  if (document.getElementById('app')) init();
  else document.addEventListener('DOMContentLoaded', init);
})(window);
