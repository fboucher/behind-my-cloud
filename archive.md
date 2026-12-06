---
layout: default
title: Streams
permalink: /archive/
---

<h2>Streams</h2>

<p>Every stream, newest first.</p>

{% assign postsByYear = site.posts | group_by_exp:"post", "post.date | date: '%Y'" %}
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