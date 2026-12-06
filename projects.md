---
layout: default
title: Projects
permalink: /projects/
---

# Stream Projects

Everything here is built live, in the open. Streams are broadcast simultaneously on [Twitch](https://www.twitch.tv/fboucheros) and [YouTube](https://www.youtube.com/@behindmycloud); once the stream ends, the recording stays available on YouTube only. The full list of streams is in the journal; below are the streams grouped by the project we worked on. All projects are open-source.

![Stream Screenshots](/medias/Stream_Screenshots.png)

{% assign active_projects = site.data.projects | where: "active", true %}
{% assign past_projects = site.data.projects | where: "active", false %}
{% assign ordered_projects = active_projects | concat: past_projects %}
{% assign all_known_cats = "" | split: "" %}
{% for p in ordered_projects %}
{% for c in p.categories %}
{% assign c_down = c | downcase %}
{% assign all_known_cats = all_known_cats | push: c_down %}
{% endfor %}
{% endfor %}
{% assign active_toc = "" %}
{% assign past_toc = "" %}
{% assign projects_detail = "" %}
{% for project in ordered_projects %}
{% assign proj_cats = "" | split: "" %}
{% for c in project.categories %}
{% assign c_down = c | downcase %}
{% assign proj_cats = proj_cats | push: c_down %}
{% endfor %}
{% assign matched_posts = "" | split: "" %}
{% for post in site.posts %}
{% assign is_match = false %}
{% assign matched_any_known = false %}
{% for pc in post.categories %}
{% assign pc_down = pc | downcase %}
{% if proj_cats contains pc_down %}
{% assign is_match = true %}
{% break %}
{% endif %}
{% if project.include_unmatched and all_known_cats contains pc_down %}
{% assign matched_any_known = true %}
{% endif %}
{% endfor %}
{% if project.include_unmatched and is_match == false and matched_any_known == false %}
{% assign is_match = true %}
{% endif %}
{% if is_match %}
{% assign matched_posts = matched_posts | push: post %}
{% endif %}
{% endfor %}
{% assign stream_count = matched_posts | size %}
{% capture toc_item %}
<li><a href="#{{ project.id }}">{{ project.name | escape }}</a> <span class="project-count">({{ stream_count }} {% if stream_count == 1 %}stream{% else %}streams{% endif %})</span></li>
{% endcapture %}
{% if project.active %}
{% assign active_toc = active_toc | append: toc_item %}
{% else %}
{% assign past_toc = past_toc | append: toc_item %}
{% endif %}
{% capture detail_item %}
<div class="project-section">
<div class="project-header">
<h3 id="{{ project.id }}">{{ project.name | escape }}</h3>
<span class="project-meta">
{% if project.active %}<span class="project-badge">Active</span>{% endif %}
<span class="project-count">{{ stream_count }} {% if stream_count == 1 %}stream{% else %}streams{% endif %}</span>
<a href="#projectlist" class="project-top-link" title="Back to project list" aria-label="Back to project list">🔝</a>
</span>
</div>
<div class="project-description">
{{ project.description | markdownify }}
</div>
{% if project.image %}
<p><img class="project-image" src="{{ project.image }}" alt="{{ project.image_alt | default: project.name | escape }}" width="400" loading="lazy" /></p>
{% endif %}
{% if project.github %}
<p class="project-repo">🔗 <a href="{{ project.github }}">{{ project.github_label | default: project.github | escape }}</a></p>
{% endif %}
{% if stream_count > 0 %}
<table class="project-table">
<thead>
<tr>
<th class="project-date-col">Date</th>
<th>Title</th>
</tr>
</thead>
<tbody>
{% for post in matched_posts %}
<tr>
<td class="project-date-col">{{ post.date | date: "%F" }}</td>
<td><a href="{{ post.url | relative_url }}" class="post-link">{{ post.title | escape }}</a></td>
</tr>
{% endfor %}
</tbody>
</table>
{% endif %}
</div>
<hr />
{% endcapture %}
{% assign projects_detail = projects_detail | append: detail_item %}
{% endfor %}

<h2 id="projectlist">Projects</h2>

<h3>Active Projects</h3>
<ul class="project-toc">
{{ active_toc }}
</ul>

<h3>Past Projects</h3>
<ul class="project-toc">
{{ past_toc }}
</ul>

<h2>Projects Detail</h2>

{{ projects_detail }}
