from html.parser import HTMLParser
from pathlib import Path
from shutil import copy2, copytree
from urllib.parse import unquote, urljoin, urlsplit

root = Path('_site')
root.mkdir()
for version in ('main', 'mit', 'mit-new', 'sjtu'):
    target = root if version == 'main' else root / version
    target.mkdir(exist_ok=True)
    for item in Path(version).iterdir():
        if item.name in ('assets', 'images', 'posters', 'htmls', 'data', 'projects') or (item / 'index.html').is_file():
            copytree(item, target / item.name)
        elif item.suffix in ('.html', '.css', '.js', '.xml', '.svg', '.txt') and item.name != 'test.html':
            copy2(item, target)
copytree('academic/academic-site/_site', root / 'academic')
copytree('spacelab/dist', root / 'spacelab')


class Links(HTMLParser):
    def handle_starttag(self, tag, attrs):
        if tag == 'link' and dict(attrs).get('rel') == 'canonical':
            return
        for attr, value in attrs:
            if attr not in ('href', 'src', 'poster') or not value or value.startswith('#'):
                continue
            url = urlsplit(urljoin('https://jglulab.github.io/' + relative, value))
            if url.hostname in ('localhost', '127.0.0.1'):
                raise ValueError((relative, value))
            if url.hostname != 'jglulab.github.io':
                continue
            path = unquote(url.path).lstrip('/')
            if prefix and not (path + '/').startswith(prefix):
                raise ValueError((relative, value))
            if not (root / path).is_file() and not (root / path / 'index.html').is_file():
                raise FileNotFoundError((relative, value))


for name in ('', 'academic', 'mit', 'mit-new', 'sjtu', 'spacelab'):
    prefix = name + '/' if name else ''
    english = 'en/index.html' if name in ('', 'academic') else 'index_en.html'
    for entry in ('index.html', english):
        if not (root / prefix / entry).stat().st_size:
            raise ValueError(prefix + entry)
    for page in (root / prefix).rglob('*.html'):
        relative = page.relative_to(root).as_posix()
        if not name and relative.split('/')[0] in ('academic', 'mit', 'mit-new', 'sjtu', 'spacelab'):
            continue
        if page.name != 'test.html':
            Links().feed(page.read_text())
print('Checked all six sites')
