// Service worker di Cerca Suoni: rende l'app usabile offline.
// - APP: i file dell'app. Serviti subito dalla cache e aggiornati in background.
//   Cambia VERSIONE a ogni rilascio per far scaricare la nuova app.
// - ML: libreria MediaPipe, WebAssembly e modello YAMNet (~10 MB). URL con versione
//   fissa, quindi non cambiano mai: cache-first, e non vengono riscaricati quando cambia VERSIONE.

const VERSIONE = 'v12';
const CACHE_APP = 'cerca-suoni-app-' + VERSIONE;
const CACHE_ML = 'cerca-suoni-ml-0.10.14-yamnet1';

const FILE_APP = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
];

const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-audio@0.10.14';
const FILE_ML = [
  MP + '/audio_bundle.mjs',
  MP + '/wasm/audio_wasm_internal.js',
  MP + '/wasm/audio_wasm_internal.wasm',
  'https://storage.googleapis.com/mediapipe-models/audio_classifier/yamnet/float32/1/yamnet.tflite',
];
const ORIGINI_ML = ['https://cdn.jsdelivr.net', 'https://storage.googleapis.com'];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    // I file dell'app sono indispensabili: se mancano l'installazione fallisce e verrà ritentata.
    const app = await caches.open(CACHE_APP);
    await app.addAll(FILE_APP.map(u => new Request(u, { cache: 'reload' })));
    // Il modello è scaricato subito, così funziona offline anche se non si è mai premuto Avvia.
    // Se un file non arriva, non blocchiamo l'installazione: verrà messo in cache al primo uso.
    const ml = await caches.open(CACHE_ML);
    await Promise.all(FILE_ML.map(async u => {
      if (await ml.match(u)) return;
      try {
        const r = await fetch(u, { mode: 'cors' });
        if (r.ok) await ml.put(u, r);
      } catch (e) { /* offline o errore di rete: riproveremo al primo uso */ }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const tenere = [CACHE_APP, CACHE_ML];
    for (const nome of await caches.keys())
      if (nome.startsWith('cerca-suoni-') && !tenere.includes(nome)) await caches.delete(nome);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (ORIGINI_ML.includes(url.origin)) {
    event.respondWith(daCacheML(req));
  } else if (url.origin === self.location.origin) {
    event.respondWith(daCacheApp(event, req));
  }
});

// Cache-first: il file ML è immutabile. Al primo uso lo scarichiamo e lo salviamo.
async function daCacheML(req) {
  const cache = await caches.open(CACHE_ML);
  const salvato = await cache.match(req.url);
  if (salvato) return salvato;
  // Chiediamo sempre in CORS, così la risposta è leggibile e riutilizzabile per ogni tipo di richiesta.
  const r = await fetch(req.url, { mode: 'cors', credentials: 'omit' });
  if (r.ok) await cache.put(req.url, r.clone());
  return r;
}

// Stale-while-revalidate: risposta immediata dalla cache, aggiornamento in background.
async function daCacheApp(event, req) {
  const cache = await caches.open(CACHE_APP);
  const chiave = req.mode === 'navigate' ? './' : req;
  const salvato = await cache.match(chiave, { ignoreSearch: req.mode === 'navigate' });
  const dallaRete = fetch(req).then(r => {
    if (r.ok && r.type === 'basic') cache.put(chiave, r.clone());
    return r;
  });
  if (salvato) {
    event.waitUntil(dallaRete.catch(() => {}));
    return salvato;
  }
  return dallaRete;
}
