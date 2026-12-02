{% filter replace('this.add(doc)', 'this.add(indexDocument(doc))')
        | replace('index.search(query)', 'index.search(normalizeQuery(query))') %}
{% include 'search/worker.js' %}
{% endfilter %}

function addDFEMAlias(text) {
  return /∂FEM/i.test(text) ? text + ' dfem' : text;
}

// Add the ASCII spelling to the index while keeping the displayed text intact.
function indexDocument(doc) {
  return {location: doc.location, title: addDFEMAlias(doc.title), text: addDFEMAlias(doc.text)};
}

function normalizeQuery(query) {
  // Escape C++ scope operators; a single colon still selects a Lunr field.
  return query.replace(/∂FEM/gi, 'dfem').replace(/::/g, '\\:\\:');
}

// Preserve the cosine scoring used by MkDocs 1.0.4 on this site's search.
(function (loadSearch) {
  onScriptsLoaded = function () {
    if (lunr.version === '2.3.9') {
      lunr.Vector.prototype.similarity = function (other) {
        return this.dot(other) / (this.magnitude() * other.magnitude()) || 0;
      };
    }
    loadSearch();
  };
})(onScriptsLoaded);
