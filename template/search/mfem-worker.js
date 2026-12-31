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

function inScope(location, scope) {
  const page = location.split("/")[0];
  if (scope === "docs") return true;
  if (scope === "all") return !/^(seminar|workshop\d*|videos)$/.test(page);
  if (scope === "guides") return page === "howto" || page === "tutorial";
  return page === scope;
}

async function queryDocuments({id, term, scope}) {
  try {
    const {presentationQuery, matchText} = await import("../js/seminar-query.js");
    const expression = /["|&]|(?:^|\s)(?:and\b|or\b|not\b|-\w|\()/i.test(term);
    const query = presentationQuery(term);
    const results = [];
    const native = expression || query.related || term.length < 3 ? [] :
      search(term).filter(doc => inScope(doc.location, scope));
    if (!native.length) {
      // Lunr can miss a C++ identifier next to punctuation, e.g. a->SetAssemblyLevel(...).
      for (const doc of Object.values(documents)) {
        if (!inScope(doc.location, scope)) continue;
        const match = matchText(query, doc.title + " " + doc.text);
        if (!match) continue;
        const title = matchText(query, doc.title);
        results.push({title: doc.title, location: doc.location, summary: match.snippet,
                      score: match.score + (title ? 100 : 0), related: !!match.related});
      }
      results.sort((a, b) => a.related - b.related || b.score - a.score);
    } else {
      for (const doc of native) {
        const summary = matchText(query, doc.text)?.snippet || doc.summary;
        results.push({title: doc.title, location: doc.location, summary});
      }
    }
    deliver({id, results});
  } catch (error) {
    deliver({id, results: [], error: error.message});
  }
}

if (typeof importScripts === "function") {
  const handleMkDocs = self.onmessage;
  self.onmessage = event => event.data.term ? queryDocuments(event.data) : handleMkDocs(event);
}
