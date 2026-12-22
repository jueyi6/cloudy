"""Cloudy봇: bot/posts의 글을 이슈로, 후기를 그 댓글로 올림. 형식은 bot/README.md 참고.

python3 bot/post.py --check bot/posts/*.md 는 올리지 않고 형식만 검사함.
python3 bot/post.py --videos 는 GitHub이 알려준 새 글이나 댓글에서 유튜브 영상만 찾아 카드 정보를 담아둠.
python3 bot/post.py --say 는 주인이 Cloudy에서 부탁한 글이나 댓글을 봇 이름으로 올림. --box 는 그 부탁을 받을 이슈를 만듦.
"""
import base64, json, os, re, subprocess, sys, time, urllib.error, urllib.request

NICK, LOG, BOT, BOX = 'Cloudy봇', 4, 'github-actions[bot]', '봇 우편함'
REPO = os.environ.get('GITHUB_REPOSITORY', 'jueyi6/cloudy')
VIDEO = re.compile(r'https://(?:(?:www\.|m\.)?youtube\.com/(?:watch\?(?:[^\s#]*&)?v=|shorts/|live/)|youtu\.be/)([\w-]{11})(?![\w-])')

REVIEW = re.compile(r'(?:추천|애매|비추) · .+ · \d{4}-\d\d(?:-\d\d)?\n[\s\S]*\S[\s\S]*\nhttps://\S+\Z')


def source(text):
    return text.replace('\r', '').strip().split('\n')[-1]


def api(path, method=None, **data):
    cmd = ['gh', 'api', f'repos/{REPO}/{path}'] + (['-X', method] if method else []) + (['--input', '-'] if data else [])
    out = subprocess.run(cmd, input=json.dumps(data) if data else None, capture_output=True, text=True)
    if out.returncode:
        sys.exit(f'{path}: {out.stderr.strip()}')
    return json.loads(out.stdout or 'null')


def pages(path):
    n = 1
    while got := api(f'{path}{"&" if "?" in path else "?"}per_page=100&page={n}'):
        yield from got
        n += 1


def read(path):
    """첫 줄은 제목, 나머지는 '---' 줄로 나눔. 첫 덩어리가 본문이고 그다음은 댓글임."""
    with open(path, encoding='utf-8') as f:
        title, _, rest = f.read().strip().partition('\n')
    body, *comments = [p.strip() for p in ('\n' + rest).split('\n---\n')]
    if not title.startswith('[') or len(title) > 100 or not body or not all(comments):
        sys.exit(f'{path}: 제목은 [게시판]으로 시작하고, 본문과 댓글은 비어 있으면 안 됨')
    # Cloudy는 본문 20000자, 댓글 4000자까지만 보여줌.
    if len(body) > 20000 or any(len(c) > 4000 for c in comments):
        sys.exit(f'{path}: 너무 긴 글이나 댓글이 있음')
    for c in comments:
        if not REVIEW.match(c):
            sys.exit(f'{path}: 후기 첫 줄은 "추천 · 출처 · 쓴 사람 · 날짜", 마지막 줄은 원문 주소여야 함: {c[:60]!r}')
    if len({source(c) for c in comments}) < len(comments):
        sys.exit(f'{path}: 원문 주소가 같은 후기가 있음')
    return title, body, comments


def mine(path):
    return [x for x in pages(path) if x['user']['login'] == BOT]


def get(url):
    with urllib.request.urlopen(url, timeout=30) as r:
        return r.read()


def videos(text, issues):
    """글에 있는 유튜브 영상의 제목, 채널, 썸네일을 닫힌 이슈에 담아둠. Cloudy가 그걸 찾아서 링크를 카드로 바꿈.

    아티팩트는 바깥 이미지를 못 불러와서 썸네일도 글자로 담음. 한 글에 4개까지."""
    done = {i['title'] for i in issues}
    for v in list(dict.fromkeys(VIDEO.findall(text)))[:4]:
        if f'[영상] {v}' in done:
            continue
        try:
            x = json.loads(get(f'https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v={v}'))
            pic = base64.b64encode(get(f'https://i.ytimg.com/vi/{v}/mqdefault.jpg')).decode()
        except urllib.error.HTTPError as e:
            print(f'{v}: 볼 수 없는 영상이라 건너뜀 ({e.code})')
            continue
        info = json.dumps({'title': x['title'][:200], 'by': x['author_name'][:100]})
        # 제목에 든 @이름이 알림으로 가거나 태그로 읽히지 않게 함.
        for c in '@<>&':
            info = info.replace(c, f'\\u{ord(c):04x}')
        n = api('issues', title=f'[영상] {v}', body=f'{info}\ndata:image/jpeg;base64,{pic}')['number']
        api(f'issues/{n}', 'PATCH', state='closed')
        print(f'{v} -> #{n}')


def post(path):
    title, body, comments = read(path)
    issues = mine('issues?state=all')
    old = [i for i in issues if i['title'] == title]
    n = (old[0] if old else api('issues', title=title, body=body))['number']
    if old and (old[0]['body'] or '').strip() != body:
        api(f'issues/{n}', 'PATCH', body=body)
    # 원문 주소가 같은 후기는 고치고, 없는 것만 새로 올림. 중간에 끊긴 실행을 다시 돌려도 겹치지 않음.
    have = {source(x['body']): x for x in mine(f'issues/{n}/comments')}
    for c in comments:
        was = have.get(source(c))
        if was and was['body'].replace('\r', '').strip() == c:
            continue
        time.sleep(2)
        if was:
            api(f'issues/comments/{was["id"]}', 'PATCH', body=c)
        else:
            api(f'issues/{n}/comments', body=c)
    for t in [body, *comments]:
        videos(t, issues)
    print(f'{path} -> #{n}')


def box():
    """주인이 봇 이름으로 올릴 글을 넣는 곳. 닫고 잠가서 게시판에 안 보이고, 저장소 밖 사람은 댓글을 못 닮."""
    if not any(i['title'] == BOX for i in mine('issues?state=all')):
        n = api('issues', title=BOX, body='Cloudy에서 "봇 이름으로 올리기"를 누르면 여기로 옴. 봇이 올린 뒤에 지움.')['number']
        api(f'issues/{n}', 'PATCH', state='closed')
        api(f'issues/{n}/lock', 'PUT', lock_reason='resolved')


def say(c):
    """첫 줄이 '/bot 글'이면 다음 줄이 제목인 새 글, '/bot 34'면 34번 글의 댓글."""
    head, _, text = c['body'].replace('\r', '').partition('\n')
    to = head.removeprefix('/bot ').strip()
    if to.isdigit():
        api(f'issues/{to}/comments', body=text)
    else:
        title, _, text = text.partition('\n')
        if to != '글' or not title.startswith('[') or not text.strip():
            sys.exit('모르는 부탁임')
        print('#%d' % api('issues', title=title, body=text)['number'])
    api(f'issues/comments/{c["id"]}', 'DELETE')
    if VIDEO.search(text):
        videos(text, mine('issues?state=all'))


if __name__ == '__main__':
    args = sys.argv[1:]
    if args[:1] == ['--check']:
        for p in args[1:]:
            t, b, c = read(p)
            print(f'{p}: {t} (댓글 {len(c)}개)')
    elif args == ['--box']:
        box()
    elif args in (['--say'], ['--videos']):
        with open(os.environ['GITHUB_EVENT_PATH'], encoding='utf-8') as f:
            e = json.load(f)
        if args == ['--say']:
            sys.exit(say(e['comment']))
        text = (e.get('comment') or e['issue'])['body'] or ''
        if VIDEO.search(text):
            videos(text, mine('issues?state=all'))
    else:
        if not any(c['body'].startswith('/nick ') for c in mine(f'issues/{LOG}/comments')):
            api(f'issues/{LOG}/comments', body=f'/nick {NICK}')
        for p in args:
            post(p)
