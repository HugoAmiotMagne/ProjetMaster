"""Génère l'event storming des process actuels (avant FitFridge) en .drawio et en .svg.

Usage : python generate.py   (écrit event-storming.drawio et event-storming.svg à côté du script)
Le contenu est décrit une seule fois dans SECTIONS ; modifier ici puis relancer.
"""

from pathlib import Path
from xml.sax.saxutils import escape

# Chaque section : titre, puis une liste d'étapes (acteur, événement au passé, point chaud ou None, politique ou None).
SECTIONS = [
    ("1. Fixer ses besoins", [
        ("Sportif", "Objectif choisi (masse, sèche…)", None, None),
        ("Sportif", "Besoins calculés sur un site en ligne", "Résultats différents selon les sites, refaits à chaque changement de poids", None),
        ("Sportif", "Macros notées dans le téléphone", None, None),
        ("Coach", "Plan alimentaire envoyé (PDF)", "Plan générique : ne tient pas compte de ce qu'il y a dans le frigo", None),
    ]),
    ("2. Planifier la semaine", [
        ("Sportif", "Recettes cherchées (Insta, YouTube)", "Recettes sans macros ou macros approximatives", None),
        ("Sportif", "Repas de la semaine notés", None, None),
        ("Sportif", "Frigo vérifié de mémoire", "On oublie ce qui reste au fond du frigo et des placards", None),
        ("Sportif", "Liste de courses écrite (papier / Notes)", "Doublons et oublis, liste non triée par rayon", None),
    ]),
    ("3. Faire les courses", [
        ("Sportif", "Courses faites", None, None),
        ("Sportif", "Étiquettes des produits lues", "Long : comparer protéines et Nutri-Score produit par produit", None),
        ("Sportif", "Article oublié découvert en caisse", None, None),
        ("Sportif", "Courses rangées", "Aucune date de péremption notée", None),
    ]),
    ("4. Cuisiner au quotidien", [
        ("Sportif", "Séance terminée", None, "Dès que la séance est finie : manger dans l'heure"),
        ("Sportif", "Frigo ouvert", None, None),
        ("Sportif", "Plat choisi", "« Je ne sais pas quoi faire avec ça » : commande livrée ou pâtes", None),
        ("Sportif", "Repas cuisiné", None, None),
        ("Sportif", "Batch cooking du dimanche fait", None, None),
    ]),
    ("5. Suivre sa nutrition", [
        ("Sportif", "Portion pesée", None, None),
        ("Sportif", "Repas saisi dans une appli de comptage", "Saisie longue : abandon au bout de 2 semaines", None),
        ("Sportif", "Bilan hebdo envoyé au coach (captures)", None, "Dès que le bilan arrive : le coach ajuste"),
        ("Coach", "Plan ajusté", None, None),
    ]),
    ("6. Fin de vie des aliments", [
        ("Sportif", "Aliment périmé découvert", "Gaspillage : argent et protéines perdus", None),
        ("Sportif", "Aliment jeté", None, None),
        ("Sportif", "Aliment rajouté à la prochaine liste", None, None),
    ]),
]

EVENT = ("#E8B0A4", "#C0705F")
ACTOR = ("#D2B48C", "#A0783C")
HOTSPOT = ("#EAB0C8", "#C0607F")
POLICY = ("#C9B8E8", "#7F60B0")

W, H, AH, GAP = 210, 84, 38, 52
SEC_H = 330
LEFT = 10

out = Path(__file__).parent


def layout():
    """Retourne la liste des boîtes et des flèches avec leurs coordonnées."""
    boxes, arrows, titles, links = [], [], [], []
    y = 10
    for title, steps in SECTIONS:
        titles.append((title, LEFT, y))
        ay, ey = y + 34, y + 34 + AH + 10
        prev = None
        for i, (actor, event, hot, policy) in enumerate(steps):
            x = LEFT + i * (W + GAP)
            boxes.append(("actor", actor, x, ay, W, AH))
            boxes.append(("event", event, x, ey, W, H))
            if prev is not None:
                arrows.append((prev, ey + H / 2, x, ey + H / 2))
            prev = x + W
            by = ey + H + 36
            if policy:
                boxes.append(("policy", policy, x, by, W, 70))
                links.append((x + W / 2, ey + H, by))
                by += 70 + 14
            if hot:
                boxes.append(("hotspot", hot, x, by, W, 70))
                links.append((x + W / 2, ey + H if not policy else by - 14, by))
        y += SEC_H
    legend_y = y
    return boxes, arrows, titles, links, legend_y


STYLE = {"event": EVENT, "actor": ACTOR, "hotspot": HOTSPOT, "policy": POLICY}


def drawio(boxes, arrows, titles, links, legend_y):
    cells, n = [], 2

    def nid():
        nonlocal n
        n += 1
        return f"c{n}"

    for title, x, y in titles:
        cells.append(f'<mxCell id="{nid()}" value="{escape(title)}" style="text;fontStyle=1;fontSize=18;align=left;" vertex="1" parent="1"><mxGeometry x="{x}" y="{y}" width="500" height="28" as="geometry"/></mxCell>')
    for kind, label, x, y, w, h in boxes:
        fill, stroke = STYLE[kind]
        bold = "fontStyle=1;" if kind == "event" else ""
        size = 13 if kind == "event" else 11
        cells.append(f'<mxCell id="{nid()}" value="{escape(label, {chr(34): "&quot;"})}" style="rounded=1;arcSize=6;whiteSpace=wrap;html=1;fillColor={fill};strokeColor={stroke};fontSize={size};{bold}" vertex="1" parent="1"><mxGeometry x="{x}" y="{y}" width="{w}" height="{h}" as="geometry"/></mxCell>')
    for x1, y1, x2, y2 in arrows:
        cells.append(f'<mxCell id="{nid()}" style="endArrow=open;strokeColor=#666666;" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="{x1}" y="{y1}" as="sourcePoint"/><mxPoint x="{x2}" y="{y2}" as="targetPoint"/></mxGeometry></mxCell>')
    for x, y1, y2 in links:
        cells.append(f'<mxCell id="{nid()}" style="endArrow=none;dashed=1;strokeColor=#888888;" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="{x}" y="{y1}" as="sourcePoint"/><mxPoint x="{x}" y="{y2}" as="targetPoint"/></mxGeometry></mxCell>')
    for i, (kind, label) in enumerate(LEGEND):
        fill, stroke = STYLE[kind]
        x = LEFT + i * 250
        cells.append(f'<mxCell id="{nid()}" value="" style="rounded=0;fillColor={fill};strokeColor={stroke};" vertex="1" parent="1"><mxGeometry x="{x}" y="{legend_y}" width="24" height="24" as="geometry"/></mxCell>')
        cells.append(f'<mxCell id="{nid()}" value="{escape(label)}" style="text;align=left;fontSize=14;" vertex="1" parent="1"><mxGeometry x="{x + 32}" y="{legend_y - 2}" width="210" height="28" as="geometry"/></mxCell>')
    body = "".join(cells)
    return (
        '<mxfile host="generate.py"><diagram name="Event storming FitFridge">'
        '<mxGraphModel dx="1600" dy="900" grid="0" page="0" background="#D9D9D9"><root>'
        '<mxCell id="0"/><mxCell id="1" parent="0"/>' + body + "</root></mxGraphModel></diagram></mxfile>"
    )


LEGEND = [("event", "Événement (passé)"), ("actor", "Acteur"), ("policy", "Politique : « dès que… »"), ("hotspot", "Point chaud : souci actuel")]


def wrap(text, width_chars):
    words, lines, cur = text.split(), [], ""
    for w in words:
        if len(cur) + len(w) + 1 > width_chars and cur:
            lines.append(cur)
            cur = w
        else:
            cur = f"{cur} {w}".strip()
    lines.append(cur)
    return lines


def svg(boxes, arrows, titles, links, legend_y):
    max_x = max(x + w for _, _, x, _, w, _ in boxes) + 20
    height = legend_y + 50
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{max_x}" height="{height}" viewBox="0 0 {max_x} {height}" font-family="Helvetica, Arial, sans-serif">',
        '<defs><marker id="a" markerWidth="10" markerHeight="10" refX="9" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10" fill="none" stroke="#666"/></marker></defs>',
        f'<rect width="{max_x}" height="{height}" fill="#D9D9D9"/>',
    ]
    for title, x, y in titles:
        parts.append(f'<text x="{x}" y="{y + 20}" font-size="18" font-weight="bold" fill="#222">{escape(title)}</text>')
    for x, y1, y2 in links:
        parts.append(f'<line x1="{x}" y1="{y1}" x2="{x}" y2="{y2}" stroke="#888" stroke-dasharray="3,3"/>')
    for x1, y1, x2, y2 in arrows:
        parts.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="#666" marker-end="url(#a)"/>')
    for kind, label, x, y, w, h in boxes:
        fill, stroke = STYLE[kind]
        parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="5" fill="{fill}" stroke="{stroke}"/>')
        size = 13 if kind == "event" else 11.5
        weight = "bold" if kind == "event" else "normal"
        color = "#8a5a12" if kind == "actor" else "#3a2020"
        lines = wrap(label, 26 if kind == "event" else 32)
        line_h = size + 4
        start = y + h / 2 - (len(lines) - 1) * line_h / 2 + size / 3
        for i, line in enumerate(lines):
            parts.append(f'<text x="{x + w / 2}" y="{start + i * line_h}" font-size="{size}" font-weight="{weight}" fill="{color}" text-anchor="middle">{escape(line)}</text>')
    for i, (kind, label) in enumerate(LEGEND):
        fill, stroke = STYLE[kind]
        x = LEFT + i * 250
        parts.append(f'<rect x="{x}" y="{legend_y}" width="24" height="24" fill="{fill}" stroke="{stroke}"/>')
        parts.append(f'<text x="{x + 32}" y="{legend_y + 17}" font-size="14" fill="#222">{escape(label)}</text>')
    parts.append("</svg>")
    return "\n".join(parts)


if __name__ == "__main__":
    data = layout()
    (out / "event-storming.drawio").write_text(drawio(*data), encoding="utf-8")
    (out / "event-storming.svg").write_text(svg(*data), encoding="utf-8")
    print("event-storming.drawio et event-storming.svg générés")
