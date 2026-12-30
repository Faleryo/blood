# place

Montre quels dossiers et fichiers prennent le plus de place, du plus gros au plus petit. Environ
200 lignes, sur `std` seul.

```
$ place /tmp/essai
    4,8 Ko  a/
     300 o  h
      10 o  lien
       0 o  b/
Total : 5,1 Ko
```

Dans cet essai, `b/` contient un second nom du fichier de `a/` (lien dur) : il n'est compte qu'une
fois. `lien` est un lien symbolique, mesure sans etre suivi.

## Ce que l'exemple montre

- `@derive(cli.Command)` : une option `-n` avec une valeur par defaut et un dossier en argument.
- `needs { std.sys.Fs }` : la mesure declare qu'elle lit le disque, et les tests lui donnent un
  faux disque en memoire avec `provide { std.sys.MemFs }`.
- `std.sys.Fs.lstat` : les liens symboliques ne sont pas suivis, on ne sort pas du disque mesure
  (`Stat.dev`), et un fichier a plusieurs noms (`Stat.nlink > 1`) est compte une seule fois.
- Un dossier illisible ne fait pas echouer la mesure : il est compte dans « Non lus », comme un
  nom de fichier qui n'est pas du texte (`std.sys.Fs.list_lossless`).
- Si le dossier demande est un lien, c'est le dossier vise qui est mesure (`std.path.resolve`).
- Les sommes plafonnent (`std.u64.saturating_add`) au lieu d'arreter le programme.

Pour un vrai outil (interface interactive, parcours en parallele, export), voir
[`apps/bdu`](../../apps/bdu/README.md).

## Essayer

Depuis ce dossier, avec `blood` dans le `PATH` :

```sh
blood test
blood check && blood lint
blood build -o /tmp/place
/tmp/place -n 10 "$HOME"
```

Verifie avec Blood 0.0.26 sur Linux arm64 : 6 tests, et le meme total que `du -sb` sur un dossier
d'essai contenant un lien dur et un lien symbolique. Essayes aussi sur le programme compile : un
dossier atteint par un lien vers un autre disque, un nom de fichier non UTF-8, et trois fichiers
creux de 7 Eo.
