"""Fabrique le dictionnaire du jeu, dans frontend/public/dictionary.

Les définitions viennent du Wiktionnaire (CC BY-SA 4.0), par deux jeux de données publics :
- les mots et leurs formes : https://huggingface.co/datasets/verbarium/french-dictionary-clean-enriched
- les expressions : https://huggingface.co/datasets/FrancescoPeriti/Dbnary-fr

    pip install pyarrow
    python3 scripts/build-dictionary.py dossier-des-données

Le dossier contient lemmas.csv, forms.csv et les fichiers .parquet.
"""

import csv
import json
import re
import shutil
import sys
from collections import defaultdict
from pathlib import Path

import pyarrow.parquet as parquet

ROOT = Path(__file__).parent.parent
OUTPUT = ROOT / 'frontend/public/dictionary'
EXTRA = ROOT / 'scripts/dictionary-extra.json'
CONNECTORS = ROOT / 'scripts/dictionary-connectors.json'

BUCKETS = 512
MIN_FREQUENCY = 2.0
MAX_SENSES = 4
MAX_LENGTH = 260

# Trop courants pour retrouver une expression : « faire » en ouvrirait des centaines.
COMMON = set(
    """à au aux en y un une le la les l de du des d et ou où ni si que qu qui quoi ne n pas plus se s me m te t son sa ses
    mon ma mes ton ta tes leur leurs notre nos votre vos je j tu il elle on nous vous ils elles ce c cet cette ces ça
    par pour sur sous dans avec sans être avoir faire mettre prendre aller venir donner tenir passer comme tout tous
    toute toutes très bien""".split()
)

# Ces expressions ne servent pas à qui lit le journal : espèces, lieux, métiers très techniques.
TECHNICAL = re.compile(
    r'botanique|zoologie|ornithologie|mycologie|entomologie|ichtyologie|biolog|géographie|astronomie|chimie|'
    r'minéralogie|géologie|anatomie|nosologie|médecine|armement|héraldique|mathématique|physique|informatique|'
    r'électr|histoire|toponymie|régional|québec|belgique|suisse|acadie|louisiane|afrique|marine|viticulture|œnologie|'
    r'échecs|sport|football|rugby|musique|danse|équitation|chasse|pêche|cuisine|fromage|imprimerie|photographie|'
    r'linguistique|grammaire|typographie|chemin de fer|ferroviaire|automobile|aéronautique|paléontologie|vulgaire|'
    r'injurieux|sexualité|argot|désuet|vieilli|archa|rare|anglicisme|bois|religion|bouddhisme|islam|mammalogie|'
    r'agriculture|élevage|horticulture|arboriculture|construction|architecture|maçonnerie|couture spéc|jeu',
    re.IGNORECASE,
)
REGISTERS = {'familier': 'familier', 'populaire': 'populaire', 'soutenu': 'soutenu', 'littéraire': 'littéraire', 'ironique': 'ironique'}
LABELS = re.compile(r'^(?:\s*\(([^()]*)\)\s*:?)')
USELESS = re.compile(
    r'^(variante|autre orthographe|orthographe|pluriel|féminin|forme pronominale|synonyme de|commune|ancien|voir |→|nom usuel|'
    r'espèce|participe|variation orthographique|abréviation|ellipse)',
    re.IGNORECASE,
)


def normalize(text: str) -> str:
    return ' '.join(text.replace('’', "'").lower().split())


def get_words(text: str) -> list[str]:
    return re.findall(r'[\w-]+', text)


def get_bucket(key: str) -> int:
    """Le même calcul est fait dans frontend/src/dictionary/bucket.ts."""
    result = 0
    for letter in key:
        result = (result * 31 + ord(letter)) % BUCKETS
    return result


def split_labels(definition: str) -> tuple[list[str], str]:
    labels = []
    while match := LABELS.match(definition):
        labels.append(match.group(1))
        definition = definition[match.end():]
    return labels, definition.strip()


def tidy(definition: str) -> str:
    definition = re.sub(r'\s*— Note d’usage.*', '', definition).strip()
    return definition[:1].upper() + definition[1:]


def keep_short(senses: list[str]) -> list[str]:
    senses = list(dict.fromkeys(sense for sense in senses if len(sense) > 2))
    return ([sense for sense in senses if len(sense) <= MAX_LENGTH] or [sense[:MAX_LENGTH] + '…' for sense in senses[:1]])[:MAX_SENSES]


def read_words(folder: Path) -> dict[str, list]:
    entries = defaultdict(list)
    with open(folder / 'lemmas.csv') as file:
        for row in csv.DictReader(file):
            word = normalize(row['lemma'])
            if float(row['zipf_frequency'] or 0) < MIN_FREQUENCY or row['lemma'][:1].isupper():
                continue
            senses = keep_short([tidy(sense) for sense in json.loads(row['definitions'])])
            if not senses:
                continue
            nature = row['pos_fr']
            if nature == 'nom' and row['gender'] in ('m', 'f'):
                nature += ' masculin' if row['gender'] == 'm' else ' féminin'
            entries[word].append([nature, senses])
    return entries


def read_forms(folder: Path, entries: dict) -> dict[str, list[str]]:
    forms = defaultdict(set)
    with open(folder / 'forms.csv') as file:
        for row in csv.DictReader(file):
            form, lemma = normalize(row['form']), normalize(row['lemma'])
            # Lexique écrit « oeuvre » là où le Wiktionnaire écrit « œuvre ».
            if lemma not in entries and lemma.replace('oe', 'œ') in entries:
                form, lemma = form.replace('oe', 'œ'), lemma.replace('oe', 'œ')
            if form != lemma and lemma in entries:
                forms[form].add(lemma)
    add_missing_plurals(entries, forms)

    return {form: sorted(lemmas) for form, lemmas in forms.items()}


def add_missing_plurals(entries: dict, forms: dict) -> None:
    known = set().union(*forms.values())
    for word, natures in entries.items():
        is_noun = any(nature.startswith(('nom', 'adjectif')) for nature, _ in natures)
        if word in known or not is_noun or word[-1] in 'sxz':
            continue
        plural = word + 'x' if word.endswith(('eau', 'eu')) or word in ('bijou', 'chou', 'genou', 'caillou', 'hibou', 'joujou', 'pou') else word + 's'
        if plural not in entries and plural not in forms:
            forms[plural].add(word)


def read_expressions(folder: Path) -> dict[str, list]:
    senses = defaultdict(list)
    for path in sorted(folder.glob('*.parquet')):
        for row in parquet.read_table(path, columns=['target', 'definition']).to_pylist():
            title = row['target'].replace('’', "'").strip()
            labels, definition = split_labels(row['definition'])
            label = ' '.join(labels)
            is_name = any(word[:1].isupper() for word in get_words(title)[1:])
            if ' ' not in title or is_name or TECHNICAL.search(label) or USELESS.match(definition):
                continue
            register = next((name for key, name in REGISTERS.items() if key in label.lower()), None)
            definition = tidy(definition)
            senses[normalize(title)].append(f'({register}) {definition}' if register else definition)
    entries = {title: [['expression', kept]] for title, found in senses.items() if (kept := keep_short(found))}
    # Des expressions du jeu que le Wiktionnaire n'a pas, avec leur source dans le jeu.
    for title, definition in json.loads(EXTRA.read_text()).items():
        entries[normalize(title)] = [['expression', [definition]]]
    return entries


def add_connectors(expressions: dict, words: dict) -> None:
    """Les connecteurs, expliqués avec les mots du pont. Le Wiktionnaire n'a ni « bien que » ni « à moins que »."""
    for title, definition in json.loads(CONNECTORS.read_text()).items():
        key = normalize(title)
        entries = (expressions if ' ' in key else words).setdefault(key, [])
        connector = ['connecteur', [definition]]
        # « Or » et « car » sont aussi des noms : on ne sait pas lequel elle a touché, le nom reste devant.
        is_noun = any(nature.startswith('nom') for nature, _ in entries)
        entries.insert(len(entries) if is_noun else 0, connector)


def index_expressions(expressions: dict, forms: dict) -> dict[str, list[str]]:
    """Range chaque expression sous ses mots importants : on la retrouve en touchant un seul mot."""
    index = defaultdict(set)
    for title in expressions:
        words = set(get_words(title))
        for word in words - COMMON:
            for lemma in forms.get(word, [word]):
                index[lemma].add(title)
    return {word: sorted(titles) for word, titles in index.items()}


def main() -> None:
    csv.field_size_limit(10**9)
    folder = Path(sys.argv[1])
    words = read_words(folder)
    forms = read_forms(folder, words)
    expressions = read_expressions(folder)
    add_connectors(expressions, words)

    buckets = [{'entries': {}, 'forms': {}, 'expressions': {}} for _ in range(BUCKETS)]
    for part, content in (
        ('entries', {**expressions, **words}),
        ('forms', forms),
        ('expressions', index_expressions(expressions, forms)),
    ):
        for key, value in sorted(content.items()):
            buckets[get_bucket(key)][part][key] = value

    shutil.rmtree(OUTPUT, ignore_errors=True)
    OUTPUT.mkdir(parents=True)
    for number, bucket in enumerate(buckets):
        (OUTPUT / f'{number}.json').write_text(json.dumps(bucket, ensure_ascii=False, separators=(',', ':')))
    print(f'{len(words)} mots, {len(forms)} formes, {len(expressions)} expressions')


if __name__ == '__main__':
    main()
