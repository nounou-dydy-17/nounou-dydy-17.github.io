#!/usr/bin/env python3
"""Met a jour la liste des albums du site (fichier albums-data.js).

A utiliser si votre hebergement n'est PAS en PHP : double-cliquez (ou lancez
`python3 mettre-a-jour-albums.py`) apres avoir ajoute des dossiers de photos
dans le dossier "photos", puis envoyez le tout sur votre hebergement.
Si votre hebergement gere le PHP, ce script est inutile : albums.php le fait seul.
"""
import json, os, re
from urllib.parse import quote

ici = os.path.dirname(os.path.abspath(__file__))
base = os.path.join(ici, "photos")
albums = []
for nom in sorted(os.listdir(base)) if os.path.isdir(base) else []:
    d = os.path.join(base, nom)
    if not os.path.isdir(d):
        continue
    fichiers = sorted((f for f in os.listdir(d) if re.search(r"\.(jpe?g|png|webp|gif)$", f, re.I)), key=str.lower)
    if not fichiers:
        continue
    date, titre = "", nom
    m = re.match(r"^(\d{4}(?:-\d{2}(?:-\d{2})?)?)[ _-]+(.+)$", nom)
    if m:
        date, titre = m.group(1), m.group(2)
    albums.append({"title": titre.replace("_", " ").strip(), "date": date,
                   "folder": "photos/" + quote(nom), "photos": [quote(f) for f in fichiers]})
# Albums sans date (ex. "Activités", "Ballades") en premier, par ordre alphabétique,
# puis les albums datés, du plus récent au plus ancien.
sans_date = sorted((a for a in albums if not a["date"]), key=lambda a: a["title"].lower())
dates = sorted((a for a in albums if a["date"]), key=lambda a: (a["date"], a["title"]), reverse=True)
albums = sans_date + dates
with open(os.path.join(ici, "albums-data.js"), "w", encoding="utf-8") as out:
    out.write("window.ALBUMS_DATA = " + json.dumps({"albums": albums}, ensure_ascii=False, indent=1) + ";\n")
print(f"{len(albums)} album(s) : {sum(len(a['photos']) for a in albums)} photo(s).")
