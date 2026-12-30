# particules

Une page avec 1 500 points qui derivent. Pose le doigt (ou le bouton gauche de la souris) : ils
viennent tourner autour, sans le toucher. Ils rebondissent sur les bords.

La physique est ecrite en Blood (`main.blood`, `std` seul) et compilee en WebAssembly. Le
JavaScript de `web/index.html` ne fait que charger le module, dessiner dans un `<canvas>` et
transmettre le doigt. La page ne charge rien depuis Internet : sa politique de securite le refuse.

## Ce que l'exemple montre

- `@export` et `ffi: Ffi { symbols: [...] }` : chaque fonction exportee doit etre nommee dans
  `package.blood`, sinon la compilation refuse (`ffi.symbols does not admit C symbol`).
- Une tranche de structures `@repr(C)` arrive cote JavaScript en deux valeurs, une adresse et un
  nombre. La page alloue l'etat une fois avec `blood_alloc`, puis le relit dans la memoire du
  module avec un `Float32Array`. Le module n'a aucun import.
- La logique vit dans des fonctions ordinaires, testees en natif par `blood test`. Une fonction
  `@export` ne s'appelle pas depuis une autre fonction, meme dans un test (`service_wiring`).
- Les entrees absurdes sont bornees dans le Blood : `dt` enorme, nul ou illisible, doigt hors du
  cadre. En WebAssembly, un depassement d'entier ne donne que `RuntimeError: unreachable`.
- Un seul fichier a ouvrir : `outils/fabrique.js` met le module en base64 dans la page, parce
  qu'un navigateur refuse `fetch` sur une page ouverte en `file://`.

## Compiler

Il faut `blood`, Clang, `wasm-ld` (paquet `lld`) et node dans le `PATH`.

```sh
blood test && blood check && blood lint
bash construire.sh
node outils/essai.js
```

`construire.sh` ecrit `web/particules.wasm`, puis `particules.html`, le fichier autonome.
`outils/essai.js` charge le module, simule 600 pas et verifie que tout reste dans le cadre.

## Ouvrir

Ouvrir `particules.html` dans un navigateur. Sinon, servir le dossier `web` avec n'importe quel
petit serveur local et ouvrir sa page d'accueil.

## Regler

Les constantes en haut de `main.blood` : nombre de points (`COUNT`), portee du doigt (`REACH`,
`CORE`), force (`PULL`, `SWIRL`, `PUSH`), vitesse au repos (`CRUISE`).

Verifie avec Blood 0.0.26 sur Linux arm64 : 16 tests, module de 12 968 octets, page autonome de
23 565 octets, 600 pas dans node sans que la memoire du module grandisse, et la page ouverte en
`file://` dans Chromium sans ecran a la taille d'un telephone.
