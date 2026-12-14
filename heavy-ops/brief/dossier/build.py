"""Convertit dossier.md en dossier.html accessible (sous-ensemble Markdown), puis Chrome l'imprime en PDF.

Usage : python -I build.py   (depuis heavy-ops/brief/dossier)
"""
import html
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"


def inline(text: str) -> str:
    text = html.escape(text, quote=False).replace("\\|", "|")
    text = re.sub(r"`([^`]+)`", r"<code>\1</code>", text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<![*\w])\*([^*]+)\*(?!\w)", r"<em>\1</em>", text)
    return text


def split_row(line: str) -> list[str]:
    cells = re.split(r"(?<!\\)\|", line.strip().strip("|"))
    return [c.strip() for c in cells]


def convert(md: str) -> str:
    lines = md.splitlines()
    out: list[str] = []
    i = 0
    title = ""
    while i < len(lines):
        line = lines[i]
        if not line.strip():
            i += 1
            continue
        m = re.match(r"^(#{1,4}) (.*)$", line)
        if m:
            level = len(m.group(1))
            text = m.group(2)
            if level == 1:
                title = text
            slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
            out.append(f'<h{level} id="{slug}">{inline(text)}</h{level}>')
            i += 1
            continue
        if line.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                rows.append(lines[i])
                i += 1
            header = split_row(rows[0])
            body = [split_row(r) for r in rows[2:]]
            t = ["<table>", "<thead><tr>" + "".join(f'<th scope="col">{inline(c)}</th>' for c in header) + "</tr></thead>", "<tbody>"]
            for r in body:
                t.append("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>")
            t.append("</tbody></table>")
            out.append("\n".join(t))
            continue
        if line.startswith("> "):
            quote = []
            while i < len(lines) and lines[i].startswith("> "):
                quote.append(lines[i][2:])
                i += 1
            out.append(f"<blockquote><p>{inline(' '.join(quote))}</p></blockquote>")
            continue
        img = re.match(r"^!\[(.*)\]\((.*)\)$", line)
        if img:
            alt, src = img.groups()
            caption = ""
            if i + 2 < len(lines) and lines[i + 2].startswith("*") and not lines[i + 1].strip():
                caption = lines[i + 2].strip().strip("*")
                i += 2
            out.append(f'<figure><img src="{html.escape(src)}" alt="{html.escape(alt)}"><figcaption>{inline(caption)}</figcaption></figure>')
            i += 1
            continue
        if re.match(r"^\s*(- |\d+\. )", line):
            items = []
            while i < len(lines) and re.match(r"^\s*(- |\d+\. )", lines[i]):
                indent = len(lines[i]) - len(lines[i].lstrip())
                ordered = bool(re.match(r"^\s*\d+\. ", lines[i]))
                text = re.sub(r"^\s*(- |\d+\. )", "", lines[i])
                items.append((indent, ordered, text))
                i += 1
            out.append(render_list(items))
            continue
        para = []
        while i < len(lines) and lines[i].strip() and not re.match(r"^(#|\||> |!\[|\s*- |\s*\d+\. )", lines[i]):
            para.append(lines[i].strip())
            i += 1
        out.append(f"<p>{inline(' '.join(para))}</p>")
    return title, "\n".join(out)


def render_list(items):
    html_out = []
    stack = []  # (indent, tag)
    for indent, ordered, text in items:
        tag = "ol" if ordered else "ul"
        while stack and indent < stack[-1][0]:
            html_out.append(f"</li></{stack.pop()[1]}>")
        if not stack or indent > stack[-1][0]:
            html_out.append(f"<{tag}>")
            stack.append((indent, tag))
        else:
            html_out.append("</li>")
        html_out.append(f"<li>{inline(text)}")
    while stack:
        html_out.append(f"</li></{stack.pop()[1]}>")
    return "".join(html_out)


CSS = """
@page { size: A4; margin: 18mm 16mm; }
body { font-family: Arial, Helvetica, sans-serif; font-size: 10.5pt; line-height: 1.45; color: #1a1a1a; }
h1 { font-size: 22pt; color: #0b3d2e; margin: 0 0 8pt; }
h2 { font-size: 15pt; color: #0b3d2e; border-bottom: 1.5pt solid #0b3d2e; padding-bottom: 3pt; margin-top: 20pt; break-after: avoid; }
h3 { font-size: 12pt; color: #14532d; margin-top: 14pt; break-after: avoid; }
table { border-collapse: collapse; width: 100%; margin: 8pt 0; font-size: 9pt; break-inside: auto; }
th, td { border: 0.6pt solid #8a8a8a; padding: 4pt 5pt; text-align: left; vertical-align: top; }
th { background: #e6efe9; }
tr { break-inside: avoid; }
code { font-family: Consolas, monospace; font-size: 8.8pt; background: #f1f1f1; padding: 0 2pt; }
blockquote { border-left: 3pt solid #0b3d2e; margin: 8pt 0; padding: 4pt 10pt; background: #f3f8f5; }
figure { margin: 10pt 0; break-inside: avoid; text-align: center; }
figure img { max-width: 100%; max-height: 95mm; border: 0.6pt solid #ccc; }
figcaption { font-size: 9pt; color: #333; margin-top: 3pt; }
ul, ol { margin: 4pt 0 6pt; padding-left: 16pt; }
"""


def main():
    title, body = convert((HERE / "dossier.md").read_text(encoding="utf-8"))
    page = f"""<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>{html.escape(title)}</title>
<meta name="author" content="Arnaud Guevaer">
<style>{CSS}</style>
</head>
<body>
<main>
{body}
</main>
</body>
</html>
"""
    out_html = HERE / "dossier.html"
    out_html.write_text(page, encoding="utf-8")
    out_pdf = HERE / "dossier-eco-conception-ilovepdf.pdf"
    subprocess.run(
        [
            CHROME,
            "--headless=new",
            "--disable-gpu",
            "--no-pdf-header-footer",
            "--generate-pdf-document-outline",
            f"--print-to-pdf={out_pdf}",
            out_html.as_uri(),
        ],
        check=True,
        timeout=120,
    )
    print(out_pdf, out_pdf.stat().st_size)


if __name__ == "__main__":
    sys.exit(main())
