// Fetch the engine's dependencies together on an uncached first search.
import "./mfem-topics.js";
import "./seminar-query.js";
import {createSearch} from "./presentation-engine.js";

const search = createSearch(result => self.postMessage(result));
self.onmessage = event => search(event.data);
