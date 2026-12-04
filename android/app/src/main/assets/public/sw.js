/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.png",
    "revision": "0757d0537be475c612e2844554dae8b5"
  }, {
    "url": "pwa-512x512.png",
    "revision": "c0e0a47bbcb807a6a775115c8c381e00"
  }, {
    "url": "pwa-192x192.png",
    "revision": "7f6cac7e70acbaaa3cc46aa87360c7e8"
  }, {
    "url": "index.html",
    "revision": "40b37b44b0367b1841d1423c6d68da7b"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "eefbb8c1a760778bb16ee1905b8c92d1"
  }, {
    "url": "src/assets/images/recipe_rocky_road_1796328172149.jpg",
    "revision": "db8a36e4ff8d477622d761958c98f63a"
  }, {
    "url": "src/assets/images/recipe_nutella_cheesecake_1796328171489.jpg",
    "revision": "e3298d4e31da5004f86d58547d3e04b0"
  }, {
    "url": "src/assets/images/recipe_kunafa_chocolate_1796328171637.jpg",
    "revision": "e90ab759afc383ee647041d9846d0b7b"
  }, {
    "url": "src/assets/images/recipe_granola_nuts_1796328172444.jpg",
    "revision": "23dad1bb474c588ec0ccad916d80c72b"
  }, {
    "url": "src/assets/images/hero_grocery_crate_1796325306499.jpg",
    "revision": "2438a697202ef863115b9a9b2e45656f"
  }, {
    "url": "src/assets/images/cat_pantry_rice_1796325307355.jpg",
    "revision": "82b1f76278312b43bace88d80de6a2b9"
  }, {
    "url": "src/assets/images/cat_fresh_produce_1796325305981.jpg",
    "revision": "79a1a0981ae3316531c9d827754d1ee7"
  }, {
    "url": "src/assets/images/cat_dairy_bakery_1796325306413.jpg",
    "revision": "7c787607721ce5cecd693d3c36fff99e"
  }, {
    "url": "src/assets/images/cat_coffee_drinks_1796325307266.jpg",
    "revision": "c6e5892bae2b26a4cbc1b3ec83de3ada"
  }, {
    "url": "src/assets/images/bundle_family_box_1796325307680.jpg",
    "revision": "deb4f83358b0925f63d1c924e4d1ce5d"
  }, {
    "url": "assets/workbox-window.prod.es5-Bd17z0YL.js",
    "revision": null
  }, {
    "url": "assets/index-DeRw-j98.js",
    "revision": null
  }, {
    "url": "assets/index-DASVSpvt.css",
    "revision": null
  }, {
    "url": "assets/aistudio/tawfeerhyper_pages_1_to_64_84e7b3fd.json",
    "revision": null
  }, {
    "url": "assets/aistudio/image_2026-12-04_212305730_f519f391.png",
    "revision": null
  }, {
    "url": "assets/aistudio/e74abf74-2668-4bfe-b3e0-aa4e286067ac_f48487a0.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/6543bad1-3ff5-4fff-b759-6fe643ac4a0d_075f7471.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/3befc58b-7059-422a-a90b-5a00339ce0ad_9501d99c.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1417f5b7-8585-42a4-931d-7dc84a48d5e6_e27e48de.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/037bb117-77c6-4c05-9745-c3434abc009c_fb0e5e6e.jpg",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "eefbb8c1a760778bb16ee1905b8c92d1"
  }, {
    "url": "pwa-192x192.png",
    "revision": "7f6cac7e70acbaaa3cc46aa87360c7e8"
  }, {
    "url": "pwa-512x512.png",
    "revision": "c0e0a47bbcb807a6a775115c8c381e00"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "0757d0537be475c612e2844554dae8b5"
  }, {
    "url": "manifest.webmanifest",
    "revision": "f9478fca213c589ccb59fb7b96e62a1c"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
