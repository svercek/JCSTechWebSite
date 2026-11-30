"""Convert one selected Word manuscript to a review-only JSON candidate."""
import argparse
import hashlib
import json
from pathlib import Path
from docx import Document
from docx.text.paragraph import Paragraph
from docx.text.hyperlink import Hyperlink
from docx.table import Table

def render_run(run):
    text = run.text
    if not text.strip(): return text
    lead, tail = text[:len(text)-len(text.lstrip())], text[len(text.rstrip()):]
    mark = '***' if run.bold and run.italic else '**' if run.bold else '*' if run.italic else ''
    return f'{lead}{mark}{text.strip()}{mark}{tail}'

def formatted(p):
    result = []
    for item in p.iter_inner_content():
        if isinstance(item, Hyperlink):
            text = ''.join(render_run(run) for run in item.runs)
            result.append(f'[{text}]({item.url})' if item.url else text)
        else: result.append(render_run(item))
    return ''.join(result).replace('****', '').strip()

def table_md(table):
    rows = [[c.text.replace('|', r'\|').replace('\n', ' ') for c in row.cells] for row in table.rows]
    return '\n'.join(['| ' + ' | '.join(rows[0]) + ' |', '| ' + ' | '.join(['---'] * len(rows[0])) + ' |', *['| ' + ' | '.join(row) + ' |' for row in rows[1:]]])

def convert(doc):
    blocks, count = [], 0
    for child in doc.element.body:
        if child.tag.endswith('}tbl'):
            blocks.append(table_md(Table(child, doc))); continue
        if not child.tag.endswith('}p'): continue
        p = Paragraph(child, doc)
        if not p.text.strip(): continue
        count += 1
        if count <= 2: continue
        style, text = p.style.name, formatted(p)
        if style == 'Code': text = '```text\n' + p.text.strip() + '\n```'
        elif style.startswith('Heading '): text = '#' * int(style.split()[-1]) + ' ' + p.text.strip()
        elif style == 'Quote': text = '\n'.join('> ' + line for line in text.splitlines())
        elif style == 'List Paragraph' and p._p.pPr is not None and p._p.pPr.numPr is not None: text = '- ' + text.replace('\n', '  \n  ')
        blocks.append(text)
    return '\n\n'.join(blocks)

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    repository = Path(__file__).resolve().parents[1]
    if args.output.resolve().is_relative_to(repository): parser.error('Output must be outside the website repository')
    doc = Document(args.source)
    paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
    if len(paragraphs) < 3: parser.error('Expected title, byline, and body')
    data = {'title': paragraphs[0], 'sourceByline': paragraphs[1], 'content': convert(doc), 'sourceSHA256': hashlib.sha256(args.source.read_bytes()).hexdigest(), 'draft': True}
    with args.output.open('x', encoding='utf-8') as f: json.dump(data, f, ensure_ascii=False, indent=2)
    print('Review-only candidate created; no publication performed.')
