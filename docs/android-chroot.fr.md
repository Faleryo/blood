# Blood dans un chroot Debian arm64 sur un telephone Android

Notes de terrain du 30/12/2026. Tout ce qui suit a ete mesure avec Blood 0.0.26 (archive
`linux-arm64` de la page des versions) ; ce qui n'a pas ete essaye est liste a la fin.

## La machine

| | |
|---|---|
| Processeur | Snapdragon 888, 8 coeurs arm64 (`asimddp`, `atomics`, `aes`, `sha2`, `crc32`) |
| Memoire | environ 7 Go, dont 1,5 a 2 Go disponibles pendant les essais |
| Systeme | Debian 13 (trixie) arm64 dans un chroot, noyau Android 5.4, glibc 2.41 |
| Compilateur C | Clang 19.1.7 de Debian (`apt install clang lld`) |

## Installer

L'archive `blood-0.0.26-linux-arm64.tar.gz` pese 142 Mo, et 251 Mo une fois ouverte. Sa somme
SHA-256 se verifie avec `SHA256SUMS.txt`. `blood` et `std-store` restent dans le meme dossier ; il
suffit de mettre ce dossier dans le `PATH`.

Le processeur n'a pas eu besoin de `BLOOD_CPU=generic` : il a les instructions `dotprod`
(`asimddp` dans `/proc/cpuinfo`).

## Les durees

| Geste | Duree |
|---|---|
| `blood new hello`, puis premier `blood test` | 3,4 s |
| Premier `blood run` du meme projet | 1,4 s |
| `blood build` d'un outil de 200 lignes sur `std` seul ([`examples/place`](../examples/place/README.md)) | 41 s, binaire de 602 Ko |
| `blood build` d'un ecran `pkg/tui` de 300 lignes ([`examples/moniteur`](../examples/moniteur/README.md)) | 83 s, binaire de 910 Ko |

La boucle `test` / `check` / `lint` reste rapide. C'est la compilation finale qui coute, et elle se
lance une seule fois a la fin.

## Le stockage partage d'Android

Le dossier partage avec Android (`/sdcard`) est monte en FUSE : pas d'execution, pas de liens,
droits fixes.

- `blood new`, `blood test`, `blood check`, `blood lint`, `blood pkg lock` et `blood run` y
  fonctionnent : le cache de Blood vit dans `~/.cache/blood`, hors du projet.
- Le binaire de `blood build -o` doit aller dans un dossier qui autorise l'execution.
- Git y demande `safe.directory`, puis `core.fileMode false`, `core.symlinks false` et
  `core.ignorecase true`.

## Ce qui a surpris

- **`pkg/tui`, premier programme.** Le manifeste du README ne declarait que `tui`, alors que le
  programme nomme aussi `terminal` et `ui.tokens`. Avec 0.0.26, `blood check` refuse trois
  definitions (`undeclared_dep`) et `blood test` refuse le test. Avec les trois `Dep` directs et
  sans `Grant`, le test passe et `blood check` est vert. Le README de `pkg/tui` est corrige sur
  cette branche.
- **`blood test` ne suffit pas.** `blood test` ne verifie que le code atteint par les tests. Sur
  `examples/moniteur`, quatre tests passaient alors que `blood check` et `blood build` refusaient
  `main` pour une dependance non declaree. `blood check` avant de dire « fini ».
- **Essayer un ecran sans terminal.** `tui.TestApp` dessine en memoire. Pour le programme
  compile, un pseudo-terminal suffit (70 colonnes sur 26 lignes ici) : on lit ce qu'il ecrit, on
  envoie `q`, on verifie le code de sortie.

## Pas essaye

- L'interface native `pkg/ui` (elle demande un pilote Vulkan et `wgpu-native`).
- `pkg/http`, `pkg/sql` et `bsqlite`.
- La cible WebAssembly.
- Un compilateur plus recent que 0.0.26 : la commande `blood-dev build-example` citee par les
  autres exemples n'existe pas encore dans cette version.
