#!/usr/bin/env python3
"""Najde v dlouhých textech věty se znaky textu od AI (docs/pravidla-psani.md, oddíl 3).

Použití:
  python3 scripts/text-tics.py 'content/trails/*.md'          # přehled počtů
  python3 scripts/text-tics.py content/chronicles/doom.md -v  # věty s očíslováním
  python3 scripts/text-tics.py ... --bloky                    # jen spoilerové bloky a rámečky (řádky „> “)

Je to vodítko, ne příkaz: každou větu posoudit v kontextu odstavce.
Přeskakuje nadpisy, tabulky, motta (*„…“*), tučné řádky a oddíly Přílohy, Zdroje, Literatura, Prameny.
"""
import glob
import os
import re
import sys

EVAL = (r'\b(genia\w*|geniáln\w*|mistrovsk\w*|mistrně|monumentáln\w*|mraziv\w*|fascinuj\w*|ohromuj\w*'
        r'|unikátn\w*|jedinečn\w*|hluboce|naprost\w*|neuvěřiteln\w*|úžasn\w*|brilantn\w*|fenomenáln\w*'
        r'|dokonale|dokonal[ýáéou]\w*|legendárn\w*|klíčov\w*|zásadn\w*|ikonick\w*|nesmírn\w*'
        r'|nezapomenuteln\w*|působiv\w*|strhuj\w*)\b')
PATTERNS = [
    ('nýbrž', r'\bnýbrž\b'),
    ('právě', r'\b[Pp]rávě (proto|tím|tady|zde|v tom|tak|toto|tohle|tento|tato)\b|\bA právě\b|^Právě\b'),
    ('nejde-o', r'\b([Nn]ejde (jen |pouze |tu |už |o ))|\b[Nn]ení to (jen|pouze|příběh|hra)|\bnejen\b'),
    ('stava-se', r'\bpřestáv\w* být\b|\bstáv\w* se\b|\bse stáv\w*\b'),
    ('spociva', r'spočívá v tom'),
    ('pta-se', r'\b[Pp]t(á|ají) se\b|\b[Kk]ladou otázku\b|\bse ptá\b'),
    ('obe-hry', r'\b[Oo]bě hry\b|\b[Oo]ba světy\b'),
    ('navic', r'\b[Nn]avíc\b'),
    ('eval', EVAL),
]
SKIP_SECTIONS = r'Přílohy|Zdroje|Literatura|Prameny'


def sentences(p):
    return [s for s in re.split(r'(?<=[.!?…])\s+(?=[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ*„(])', p) if s]


def scan(path, blocks=False):
    """Vrátí seznam (index odstavce, značky, věta)."""
    text = open(path, encoding='utf-8').read()
    out = []
    skip = False
    for i, para in enumerate(re.split(r'\n\s*\n', text)):
        s = para.strip()
        if not s:
            continue
        h = re.match(r'^(#{1,4}) ', s)
        if h:
            if len(h.group(1)) <= 2:
                skip = bool(re.search(SKIP_SECTIONS, s))
            continue
        if skip:
            continue
        if blocks:
            if s[0] != '>':
                continue
            s = '\n'.join(l[1:].strip() for l in s.split('\n')
                          if not re.match(r'^>\s*(\*\*[^*]+\*\*)?\s*$', l))
            if not s:
                continue
        elif s[0] in '|>!<' or s.startswith('---') or s.startswith('title:'):
            continue
        if s.startswith('*„') or s.startswith('*"'):
            continue  # motto
        if s.startswith('**') and s.endswith('**'):
            continue
        colons = len(re.findall(r':\s+[a-zá-ž]', s))
        for sen in sentences(s):
            flags = [n for n, r in PATTERNS if re.search(r, sen)]
            dashes = sen.count(' – ')
            if dashes % 2 == 1 or re.search(r' – a ', sen) or dashes >= 4:
                flags.append('pomlcka')
            if colons >= 2 and re.search(r':\s+[a-zá-ž]', sen):
                flags.append('dvojtecky')
            if flags:
                out.append((i, flags, sen))
    return out


def main(argv):
    blocks = '--bloky' in argv
    verbose = '-v' in argv
    args = [a for a in argv if not a.startswith('-')]
    files = sorted(f for a in args for f in glob.glob(a))
    total = 0
    for f in files:
        found = scan(f, blocks)
        total += len(found)
        if verbose:
            print(f'== {f}')
            for k, (_, flags, sen) in enumerate(found):
                print(f'[{k}] {",".join(flags)} | {sen}')
        else:
            print(f'{os.path.basename(f)}\t{len(found)}')
    print('celkem', total)


if __name__ == '__main__':
    main(sys.argv[1:])
