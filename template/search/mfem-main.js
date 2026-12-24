{# Decode indexed heading entities before MkDocs escapes the result title. #}
{% filter replace('search/worker.js', 'search/mfem-worker.js')
        | replace('escapeHtml(title)', "escapeHtml(title.replace(/&nbsp;/g, '\\u00a0').replace(/&amp;/g, '&'))") %}
{% include 'search/main.js' %}
{% endfilter %}
