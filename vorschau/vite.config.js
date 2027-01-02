import {defineConfig} from 'vite'
import {fileURLToPath} from 'node:url'

// Die Wurzel ist das Projektverzeichnis, nicht dieser Ordner.
//
// Grund: die Vorschau soll die Seite mit demselben CSS, denselben
// Schriften und denselben Skripten zeigen wie die echte Website. Steht
// die Wurzel eine Ebene höher, findet /css/style.css genau das, was auch
// auf klostergaerten.ch ausgeliefert wird - ohne Kopien.
//
// Genau deshalb muss die fertige Vorschau auch auf derselben Adresse
// liegen wie die Website: /css/ und /js/ gibt es nur dort.
const WURZEL = fileURLToPath(new URL('..', import.meta.url))

// Zwei Ordner, mit Absicht getrennt:
//
//   vorschau/         die Quelle, ein npm-Projekt wie studio/
//   vorschau-fertig/  der gebaute Stand, kommt mit ins Repository
//
// Der gebaute Stand gehört ins Repository, weil GitHub Pages nur Dateien
// ausliefert und nichts selbst baut. Dasselbe gilt schon heute für
// assets/js/gsap.min.js.
const ZIEL = fileURLToPath(new URL('../vorschau-fertig', import.meta.url))

export default defineConfig(({command}) => ({
  root: WURZEL,

  // Unter dieser Adresse liegt die gebaute Vorschau später.
  //
  // Nur beim Bauen. Seit Vite 8 gilt base auch beim Arbeiten auf diesem
  // Rechner - dann lägen /css/style.css und /js/bausteine.js plötzlich
  // unter /vorschau-fertig/, und die Vorschau fände sie nicht mehr.
  base: command === 'build' ? '/vorschau-fertig/' : '/',

  server: {
    port: 3334,
    open: '/vorschau/',

    // Beim lokalen Arbeiten liegt alles unter der Wurzel, nicht unter base.
    origin: 'http://localhost:3334',
  },

  build: {
    outDir: ZIEL,
    emptyOutDir: true,
    rollupOptions: {
      input: fileURLToPath(new URL('./index.html', import.meta.url)),
    },
  },
}))
