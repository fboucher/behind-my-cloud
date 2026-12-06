---
layout: default
title: Streams
permalink: /archive/
---

{%- assign postsByYear = site.posts | group_by_exp:"post", "post.date | date: '%Y'" -%}
{%- assign active_projects = site.data.projects | where: "active", true -%}
{%- assign past_projects = site.data.projects | where: "active", false -%}

<h2>Streams</h2>

<p>Every stream, newest first.</p>

<div id="archive-search-wrap" class="archive-search-wrap" hidden>
  <form id="archive-filters" class="archive-filters" role="search" aria-label="Filter streams" data-search-url="{{ '/search.json' | relative_url }}" data-total-count="{{ site.posts.size }}">
    <div class="archive-filter-field archive-filter-keyword">
      <label for="archive-search-input">Search</label>
      <input
        id="archive-search-input"
        type="search"
        placeholder="Keyword, topic, or category (e.g. Bicep, Blazor, n8n)..."
        autocomplete="off"
        spellcheck="false"
      >
    </div>

    <div class="archive-filter-field">
      <label for="archive-project-filter">Project</label>
      <select id="archive-project-filter">
        <option value="">All projects</option>
        <optgroup label="Active Projects">
          {%- for project in active_projects %}
          <option value="{{ project.id | escape }}">{{ project.name | escape }}</option>
          {%- endfor %}
        </optgroup>
        <optgroup label="Past Projects">
          {%- for project in past_projects %}
          <option value="{{ project.id | escape }}">{{ project.name | escape }}</option>
          {%- endfor %}
        </optgroup>
      </select>
    </div>

    <div class="archive-filter-field archive-filter-year">
      <label for="archive-year-filter">Year</label>
      <select id="archive-year-filter">
        <option value="">All years</option>
        {%- for curYear in postsByYear %}
        <option value="{{ curYear.name }}">{{ curYear.name }} ({{ curYear.items.size }})</option>
        {%- endfor %}
      </select>
    </div>

    <div class="archive-filter-actions">
      <button type="button" id="archive-clear-btn" class="archive-clear-btn" hidden>Clear</button>
    </div>
  </form>

  <p id="archive-status" class="archive-status" role="status" aria-live="polite"></p>
</div>

<div id="archive-results" class="archive-results" hidden></div>

<div id="archive-empty" class="archive-empty" hidden>
  <p class="archive-empty-title">No streams match your filters.</p>
  <p class="archive-empty-hint">Try a different keyword or clear the active project and year filters.</p>
  <button type="button" id="archive-empty-clear-btn" class="archive-clear-btn">Clear filters</button>
</div>

<div id="archive-default-list">
<nav class="archive-year-nav" aria-label="Jump to year">
{% for curYear in postsByYear %}<a href="#year-{{ curYear.name }}">{{ curYear.name }}</a>{% unless forloop.last %} <span class="archive-year-sep" aria-hidden="true">&middot;</span> {% endunless %}{% endfor %}
</nav>

{% for curYear in postsByYear %}
<h2 id="year-{{ curYear.name }}">{{ curYear.name }}</h2>
{% assign postsByYearMonth = curYear.items | group_by_exp:"post", "post.date | date: '%B'" %}
{% for curMonth in postsByYearMonth %}
<h3>{{ curMonth.name }}</h3>
<ul>
{% for post in curMonth.items %}
  <li><a href="{{ post.url | relative_url }}">{{ post.title }}</a></li>
{% endfor %}
</ul>
{% endfor %}
{% endfor %}
</div>

<script src="{{ '/js/archive-search.js' | relative_url }}" defer></script>
