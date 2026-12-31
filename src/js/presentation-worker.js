import {createSearch} from "./presentation-engine.js";

const search = createSearch(result => self.postMessage(result));
self.onmessage = event => search(event.data);
