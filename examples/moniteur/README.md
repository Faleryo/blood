# moniteur

La memoire et le processeur d'une machine Linux, en direct dans le terminal. Une barre pour la
memoire, une pour le swap, une pour l'ensemble des coeurs, puis une ligne par coeur. `q` quitte.

```
 Moniteur du telephone

 Memoire  4,6 Go sur 7,0 Go  (65 %)
 ████████████████████████████████████████████▌░░░░░░░░░░░░░░░░░░░░░░░
 Swap     2,0 Go sur 3,9 Go  (50 %)
 ██████████████████████████████████▏░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░

 Processeur  57 %    charge  0.85  1.69  1.25
 ███████████████████████████████████████▎░░░░░░░░░░░░░░░░░░░░░░░░░░░░
   coeur 0  28 %  ███████████████▏░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
   coeur 1  25 %  █████████████▎░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
```

Linux seulement : les chiffres viennent de `/proc/meminfo`, `/proc/stat` et `/proc/loadavg`.

## Ce que l'exemple montre

- Un ecran `pkg/tui` sans bouton ni tache de fond : `tui.RunConfig { tick_ms: 250 }` redessine
  quatre fois par seconde, et le dessin relit `/proc` quand une seconde est passee.
- Le dessin est rejouable : il ne depend que de l'etat, et l'etat ne change que par `sample`.
- `tui.TestApp` : un test dessine l'ecran en memoire et verifie le texte et les barres, sans
  terminal.
- Chaque coeur garde le numero de sa ligne `cpuN` : sur un telephone, un coeur qui s'eteint
  disparait de `/proc/stat`, et les autres ne doivent pas se decaler.
- Les trois `Dep` qu'il faut dans `package.blood` des que le code nomme `terminal` et `ui.tokens`.
  Sans eux, `blood check` refuse avec `undeclared_dep`.

## Essayer

Depuis ce dossier, avec `blood` dans le `PATH` :

```sh
blood pkg lock
blood test
blood check && blood lint
blood build -o /tmp/moniteur
/tmp/moniteur
```

`blood pkg lock` telecharge `tui`, `terminal` et `ui.tokens` a la version du compilateur et ecrit
`package.lock`.

Verifie avec Blood 0.0.26 sur Linux arm64 : 7 tests, puis le programme lance dans un
pseudo-terminal de 70 colonnes sur 26 lignes (l'ecran se met a jour et `q` rend le code 0).
