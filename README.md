# cerca-suoni

App web per trovare la sorgente di un suono (api, gocciolamenti, motori, scricchiolii) misurando il livello con il microfono e riconoscendo il tipo di suono con YAMNet.

Aperta da HTTPS (es. GitHub Pages) è una **PWA**: su Android, Chrome propone "Installa app". Dopo la prima apertura con internet funziona offline, compreso il modello di riconoscimento.

- `index.html` – l'app
- `manifest.webmanifest`, `icons/` – installazione
- `sw.js` – service worker per l'uso offline (cambia `VERSIONE` a ogni rilascio)
