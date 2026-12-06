// Client-side search and project/year filtering for /archive/
(function () {
  var wrap = document.getElementById('archive-search-wrap');
  var form = document.getElementById('archive-filters');
  if (!wrap || !form) return;

  var searchInput = document.getElementById('archive-search-input');
  var projectSelect = document.getElementById('archive-project-filter');
  var yearSelect = document.getElementById('archive-year-filter');
  var clearBtn = document.getElementById('archive-clear-btn');
  var emptyClearBtn = document.getElementById('archive-empty-clear-btn');
  var statusEl = document.getElementById('archive-status');
  var resultsEl = document.getElementById('archive-results');
  var emptyEl = document.getElementById('archive-empty');
  var defaultListEl = document.getElementById('archive-default-list');

  var searchUrl = form.getAttribute('data-search-url') || '/search.json';
  var totalCount = parseInt(form.getAttribute('data-total-count'), 10) || 0;

  var postsCache = null;
  var loadingPromise = null;
  var loadError = false;

  // Reveal the search UI now that JavaScript is active.
  wrap.hidden = false;

  function formatStreamCount(count) {
    return count === 1 ? '1 stream' : count + ' streams';
  }

  function updateStatus(shown, total, isFiltered) {
    if (loadError) {
      statusEl.textContent = 'Search index could not be loaded. Showing the full archive below.';
      return;
    }
    if (!isFiltered) {
      statusEl.textContent = 'Showing all ' + formatStreamCount(total) + '.';
    } else if (shown === 0) {
      statusEl.textContent = '0 of ' + formatStreamCount(total) + ' match.';
    } else {
      statusEl.textContent = 'Showing ' + shown + ' of ' + formatStreamCount(total) + '.';
    }
  }

  function hasActiveFilters() {
    return Boolean(
      searchInput.value.trim() ||
      projectSelect.value ||
      yearSelect.value
    );
  }

  function syncUrlParams() {
    if (!window.history || !window.history.replaceState) return;
    var params = new URLSearchParams();
    var q = searchInput.value.trim();
    if (q) params.set('q', q);
    if (projectSelect.value) params.set('project', projectSelect.value);
    if (yearSelect.value) params.set('year', yearSelect.value);

    var qs = params.toString();
    var newUrl = window.location.pathname + (qs ? '?' + qs : '') + window.location.hash;
    window.history.replaceState(null, '', newUrl);
  }

  function loadIndex() {
    if (postsCache) return Promise.resolve(postsCache);
    if (loadingPromise) return loadingPromise;

    loadingPromise = fetch(searchUrl)
      .then(function (response) {
        if (!response.ok) {
          throw new Error('HTTP ' + response.status);
        }
        return response.json();
      })
      .then(function (data) {
        loadError = false;
        postsCache = data.map(function (post) {
          var categories = Array.isArray(post.categories) ? post.categories : [];
          var projects = Array.isArray(post.projects) ? post.projects : [];
          var projectNames = Array.isArray(post.projectNames) ? post.projectNames : [];
          return {
            title: post.title || '',
            date: post.date || '',
            year: (post.date || '').slice(0, 4),
            url: post.url || '#',
            categories: categories,
            projects: projects,
            projectNames: projectNames,
            summary: post.summary || '',
            searchText: [
              post.title || '',
              post.summary || '',
              categories.join(' '),
              projectNames.join(' ')
            ].join(' ').toLowerCase()
          };
        });
        totalCount = postsCache.length;
        return postsCache;
      })
      .catch(function () {
        loadError = true;
        loadingPromise = null;
        return null;
      });

    return loadingPromise;
  }

  function renderResults(matches) {
    resultsEl.textContent = '';

    if (matches.length === 0) {
      resultsEl.hidden = true;
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    resultsEl.hidden = false;

    var list = document.createElement('ul');
    list.className = 'archive-result-list';

    var fragment = document.createDocumentFragment();
    for (var i = 0; i < matches.length; i++) {
      var post = matches[i];
      var li = document.createElement('li');
      li.className = 'archive-result-item';

      var header = document.createElement('div');
      header.className = 'archive-result-header';

      var link = document.createElement('a');
      link.className = 'archive-result-title';
      link.href = post.url;
      link.textContent = post.title;
      header.appendChild(link);

      var meta = document.createElement('div');
      meta.className = 'archive-result-meta';

      if (post.date) {
        var dateEl = document.createElement('time');
        dateEl.className = 'archive-result-date';
        dateEl.dateTime = post.date;
        dateEl.textContent = post.date;
        meta.appendChild(dateEl);
      }

      var badges = post.projectNames.length > 0 ? post.projectNames : post.categories;
      for (var j = 0; j < badges.length; j++) {
        var badge = document.createElement('span');
        badge.className = 'archive-result-badge';
        badge.textContent = badges[j];
        meta.appendChild(badge);
      }

      li.appendChild(header);
      li.appendChild(meta);

      if (post.summary) {
        var summaryEl = document.createElement('p');
        summaryEl.className = 'archive-result-summary';
        summaryEl.textContent = post.summary;
        li.appendChild(summaryEl);
      }

      fragment.appendChild(li);
    }

    list.appendChild(fragment);
    resultsEl.appendChild(list);
  }

  function applyFilters() {
    var active = hasActiveFilters();
    clearBtn.hidden = !active;
    syncUrlParams();

    if (!active) {
      resultsEl.hidden = true;
      emptyEl.hidden = true;
      defaultListEl.hidden = false;
      updateStatus(totalCount, totalCount, false);
      return;
    }

    if (!postsCache) {
      statusEl.textContent = 'Loading streams...';
      loadIndex().then(function (posts) {
        if (!posts) {
          resultsEl.hidden = true;
          emptyEl.hidden = true;
          defaultListEl.hidden = false;
          updateStatus(0, totalCount, true);
          return;
        }
        applyFilters();
      });
      return;
    }

    var query = searchInput.value.trim().toLowerCase();
    var terms = query ? query.split(/\s+/) : [];
    var selectedProject = projectSelect.value;
    var selectedYear = yearSelect.value;

    var matches = postsCache.filter(function (post) {
      if (selectedYear && post.year !== selectedYear) {
        return false;
      }
      if (selectedProject && post.projects.indexOf(selectedProject) === -1) {
        return false;
      }
      for (var t = 0; t < terms.length; t++) {
        if (post.searchText.indexOf(terms[t]) === -1) {
          return false;
        }
      }
      return true;
    });

    defaultListEl.hidden = true;
    renderResults(matches);
    updateStatus(matches.length, postsCache.length, true);
  }

  function clearFilters() {
    searchInput.value = '';
    projectSelect.value = '';
    yearSelect.value = '';
    applyFilters();
    searchInput.focus();
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    applyFilters();
  });

  searchInput.addEventListener('input', applyFilters);
  projectSelect.addEventListener('change', applyFilters);
  yearSelect.addEventListener('change', applyFilters);
  clearBtn.addEventListener('click', clearFilters);
  if (emptyClearBtn) {
    emptyClearBtn.addEventListener('click', clearFilters);
  }

  searchInput.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      if (searchInput.value) {
        searchInput.value = '';
        applyFilters();
      } else if (hasActiveFilters()) {
        clearFilters();
      }
    }
  });

  function setSelectValueIfPresent(selectEl, value) {
    if (!value) return;
    for (var i = 0; i < selectEl.options.length; i++) {
      if (selectEl.options[i].value === value) {
        selectEl.value = value;
        return;
      }
    }
  }

  // Restore filters from URL query parameters if present.
  var initialParams = new URLSearchParams(window.location.search);
  var initialQ = initialParams.get('q');
  var initialProject = initialParams.get('project');
  var initialYear = initialParams.get('year');

  if (initialQ) {
    searchInput.value = initialQ;
  }
  setSelectValueIfPresent(projectSelect, initialProject);
  setSelectValueIfPresent(yearSelect, initialYear);

  // Preload search index in the background so typing feels instantaneous.
  loadIndex();
  applyFilters();
})();
