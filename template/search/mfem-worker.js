{% filter replace('postMessage(', 'deliver(')
        | replace('oReq.send();', "oReq.onerror = documentationUnavailable; oReq.send();")
        | replace('this.add(doc)', 'this.add(indexDocument(doc))')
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

// Keep MkDocs' tokenizer and scoring. Use the presentation parser for explicit
// Boolean expressions, quoted phrases and related MFEM terms.
function deliver(message) {
  if (typeof importScripts === "function") self.postMessage(message);
  else document.dispatchEvent(new CustomEvent("mfem-document-results", {detail: message}));
}

function documentationUnavailable() {
  deliver({unavailable: true});
}

// XMLHttpRequest also fires load for error pages. Don't leave the UI waiting
// if a deploy or a temporary failure produces invalid search data.
var loadJSON = onJSONLoaded;
onJSONLoaded = function () {
  try {
    if (this.status !== 200) return documentationUnavailable();
    loadJSON.call(this);
  } catch {
    documentationUnavailable();
  }
};

async function queryDocuments({id, term, scope, partial}) {
  try {
    const {findDocuments} = await import("../js/documentation-query.js");
    deliver({id, results: findDocuments(term, scope, documents, search, partial)});
  } catch (error) {
    deliver({id, results: [], error: error.message});
  }
}

if (typeof importScripts === "function") {
  const handleMkDocs = self.onmessage;
  self.onmessage = event => event.data.term ? queryDocuments(event.data) : handleMkDocs(event);
}
