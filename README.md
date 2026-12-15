# cerca-suoni

App web per trovare la sorgente di un suono (api, gocciolamenti, motori, scricchiolii) misurando il livello con il microfono e riconoscendo il tipo di suono con YAMNet.

La **sentinella notturna** ascolta tutta la notte a schermo nero e salva ogni evento (picchi e suoni continui) con una clip WAV di 5 secondi nel telefono (IndexedDB); al mattino il rapporto mostra gli eventi per ora e permette di riascoltarli.

Lo **stetoscopio** manda in cuffia il suono del microfono filtrato sulla banda scelta e amplificato fino a +30 dB, con limitatore e volume massimo bloccato. **Registra il fondo** toglie dalle misure il rumore di fondo, banda per banda.

Aperta da HTTPS (es. GitHub Pages) è una **PWA**: su Android, Chrome propone "Installa app". Dopo la prima apertura con internet funziona offline, compreso il modello di riconoscimento.

- `index.html` – l'app
- `manifest.webmanifest`, `icons/` – installazione
- `sw.js` – service worker per l'uso offline (cambia `VERSIONE` a ogni rilascio)
