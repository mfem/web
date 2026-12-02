{% include 'search/worker.js' %}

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
