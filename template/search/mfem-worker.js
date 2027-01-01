// MkDocs ships Lunr as a classic script. Run the same website search as on the
// page, asking it to take over if this browser cannot import modules in workers.
const engine = import("./website.js")
  .then(({createWebsiteEngine}) => createWebsiteEngine(result => self.postMessage(result)))
  .catch(() => null);

self.onmessage = async event => {
  const search = await engine;
  if (search) return search(event.data);
  self.postMessage({fallback: true});
};
