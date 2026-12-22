(function () {
  var INDEX_URL = '/search-index.json';
  var cache = null;

  function normalize(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[Ａ-Ｚａ-ｚ０-９]/g, function (ch) {
        return String.fromCharCode(ch.charCodeAt(0) - 0xfee0);
      })
      .replace(/\s+/g, ' ')
      .trim();
  }

  function tokens(q) {
    return normalize(q).split(' ').filter(Boolean);
  }

  function loadIndex() {
    if (cache) return Promise.resolve(cache);
    return fetch(INDEX_URL)
      .then(function (res) {
        if (!res.ok) throw new Error('search index');
        return res.json();
      })
      .then(function (data) {
        cache = Array.isArray(data) ? data : [];
        return cache;
      })
      .catch(function () {
        cache = [];
        return cache;
      });
  }

  function scoreItem(item, parts) {
    var hay = normalize(
      [item.title, item.description, item.category, item.slug, item.keywords].join(' '),
    );
    var hit = 0;
    for (var i = 0; i < parts.length; i += 1) {
      if (hay.indexOf(parts[i]) < 0) return 0;
      hit += 1;
      if (normalize(item.title).indexOf(parts[i]) >= 0) hit += 2;
      if (normalize(item.category).indexOf(parts[i]) >= 0) hit += 1;
    }
    return hit;
  }

  function search(index, q) {
    var parts = tokens(q);
    if (!parts.length) return [];
    return index
      .map(function (item) {
        return { item: item, score: scoreItem(item, parts) };
      })
      .filter(function (row) {
        return row.score > 0;
      })
      .sort(function (a, b) {
        return b.score - a.score;
      })
      .map(function (row) {
        return row.item;
      });
  }

  function renderResults(panel, items, q) {
    if (!panel) return;
    if (!q) {
      panel.hidden = true;
      panel.innerHTML = '';
      return;
    }
    panel.hidden = false;
    if (!items.length) {
      panel.innerHTML = '<p class="search-panel__empty">「' + escapeHtml(q) + '」に合う記事は見つかりませんでした。</p>';
      return;
    }
    panel.innerHTML =
      '<p class="search-panel__count">' +
      items.length +
      '件</p><ul class="search-panel__list">' +
      items
        .slice(0, 12)
        .map(function (item) {
          return (
            '<li><a href="' +
            item.url +
            '"><span class="search-panel__cat">' +
            escapeHtml(item.category) +
            '</span><span class="search-panel__title">' +
            escapeHtml(item.title) +
            '</span></a></li>'
          );
        })
        .join('') +
      '</ul>';
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function bindForm(form, panel, indexPromise) {
    var input = form.querySelector('[data-search-input]');
    if (!input) return;
    var run = function () {
      var q = input.value;
      indexPromise.then(function (index) {
        renderResults(panel, search(index, q), q.trim());
      });
    };
    input.addEventListener('input', function () {
      document.querySelectorAll('[data-search-input]').forEach(function (other) {
        if (other !== input) other.value = input.value;
      });
      run();
    });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var q = input.value.trim();
      indexPromise.then(function (index) {
        var hits = search(index, q);
        if (hits.length === 1) {
          location.href = hits[0].url;
          return;
        }
        renderResults(panel, hits, q);
        if (hits.length) panel.scrollIntoView({ block: 'nearest' });
      });
    });
  }

  var indexPromise = loadIndex();
  var panel = document.querySelector('[data-search-panel]');
  document.querySelectorAll('[data-search-form]').forEach(function (form) {
    bindForm(form, panel, indexPromise);
  });

  var params = new URLSearchParams(location.search);
  var initial = params.get('q');
  if (initial) {
    var headerInput = document.getElementById('header-q');
    var homeInput = document.getElementById('home-q');
    if (headerInput) headerInput.value = initial;
    if (homeInput) homeInput.value = initial;
    indexPromise.then(function (index) {
      renderResults(panel, search(index, initial), initial);
    });
  }

  document.addEventListener('click', function (ev) {
    if (!panel || panel.hidden) return;
    if (ev.target.closest('[data-search-form]') || ev.target.closest('[data-search-panel]')) return;
    panel.hidden = true;
  });
})();
