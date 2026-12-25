"""Cloudy봇: bot/posts의 글을 이슈로, 후기를 그 댓글로 올림. 형식은 bot/README.md 참고.

python3 bot/post.py --check bot/posts/*.md 는 올리지 않고 형식을 검사하고, 낡아 보이는 것을 알려줌.
python3 bot/post.py --sync 커밋 은 그 커밋 뒤로 바뀐 bot/posts를 게시판에 맞춤. 지운 글과 후기는 내림.
python3 bot/post.py --videos 는 GitHub이 알려준 새 글이나 댓글에서 유튜브 영상만 찾아 카드 정보를 담아둠.
python3 bot/post.py --say 는 주인이 Cloudy에서 부탁한 글이나 댓글을 봇 이름으로 올림. --box 는 그 부탁을 받을 이슈를 만듦.
"""
import base64, datetime, json, os, re, subprocess, sys, time, urllib.request

NICK, LOG, BOT, BOX = 'Cloudy봇', 4, 'github-actions[bot]', '봇 우편함'
REPO = os.environ.get('GITHUB_REPOSITORY', 'jueyi6/cloudy')
VIDEO = re.compile(r'https://(?:(?:www\.|m\.)?youtube\.com/(?:watch\?(?:[^\s#]*&)?v=|shorts/|live/)|youtu\.be/)([\w-]{11})(?![\w-])')

# 지금 세대보다 옛날 모델 이름. 새 세대가 나오면 숫자를 올림.
OLD = re.compile(r'(?:Sonnet|Opus|Haiku|소넷|오퍼스|하이쿠) ?[1-4](?:\.\d)?(?![\d.])', re.I)
# 글에서 그림만 있는 줄. 파일은 bot/images에 둠.
PIC = re.compile(r'^!\[([^\]\n]+)\]\(([\w-]+\.webp)\)$', re.M)
REVIEW = re.compile(r'(?:추천|애매|비추) · .+ · \d{4}-\d\d(?:-\d\d)?\n[\s\S]*\S[\s\S]*\nhttps://\S+\Z')


def image(name):
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'images', name), 'rb') as f:
        return f.read()


def source(text):
    return text.replace('\r', '').strip().split('\n')[-1]


def api(path, method=None, **data):
    cmd = ['gh', 'api', f'repos/{REPO}/{path}'] + (['-X', method] if method else []) + (['--input', '-'] if data else [])
    for wait in (5, 20, 0):
        out = subprocess.run(cmd, input=json.dumps(data) if data else None, capture_output=True, text=True)
        # GitHub이 잠깐 막힌 거면 다시 해봄. 새로 올리는 건 두 번 올라갈 수 있어서 안 함.
        if not wait or not re.search(r'HTTP 50[234]', out.stderr) or (data and not method):
            break
        time.sleep(wait)
    if out.returncode:
        sys.exit(f'{path}: {out.stderr.strip()}')
    return json.loads(out.stdout or 'null')


def pages(path):
    n = 1
    while got := api(f'{path}{"&" if "?" in path else "?"}per_page=100&page={n}'):
        yield from got
        n += 1


def split(text):
    """첫 줄은 제목, 나머지는 '---' 줄로 나눔. 첫 덩어리가 본문이고 그다음은 댓글임."""
    title, _, rest = text.strip().partition('\n')
    body, *comments = [p.strip() for p in ('\n' + rest).split('\n---\n')]
    return title, body, comments


def read(path):
    with open(path, encoding='utf-8') as f:
        title, body, comments = split(f.read())
    if not title.startswith('[') or len(title) > 100 or not body or not all(comments):
        sys.exit(f'{path}: 제목은 [게시판]으로 시작하고, 본문과 댓글은 비어 있으면 안 됨')
    # Cloudy는 본문 20000자, 댓글 4000자까지만 보여줌.
    if len(body) > 20000 or any(len(c) > 4000 for c in comments):
        sys.exit(f'{path}: 너무 긴 글이나 댓글이 있음')
    for c in comments:
        if not REVIEW.match(c):
            sys.exit(f'{path}: 후기 첫 줄은 "추천 · 출처 · 쓴 사람 · 날짜", 마지막 줄은 원문 주소여야 함: {c[:60]!r}')
    for _, name in PIC.findall(body):
        try:
            pic = image(name)
        except FileNotFoundError:
            sys.exit(f'{path}: bot/images에 {name}이 없음')
        # 이슈 하나에 65536자까지 들어감.
        if pic[:4] + pic[8:12] != b'RIFFWEBP' or len(pic) > 48000:
            sys.exit(f'{path}: {name}은 48000바이트 이하 webp여야 함')
    if '![' in PIC.sub('', body):
        sys.exit(f'{path}: 그림은 ![설명](파일.webp)만 한 줄에 적음')
    if len({source(c) for c in comments}) < len(comments):
        sys.exit(f'{path}: 원문 주소가 같은 후기가 있음')
    return title, body, comments


def stale(body, comments):
    """반년 넘은 후기와 옛날 모델 이야기. 내릴지는 사람이 정함."""
    limit = (datetime.date.today() - datetime.timedelta(days=183)).isoformat()
    for c in comments:
        head = c.split('\n')[0]
        if (head.rsplit(' · ', 1)[1] + '-31')[:10] < limit:
            yield f'반년 넘은 후기: {head}'
    for t in [body, *comments]:
        for m in OLD.finditer(t):
            yield f'옛날 모델: {m[0]}'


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
        except OSError as e:  # 없는 영상, 끊긴 연결, 늦은 응답. 카드가 없어도 글은 올라가야 함.
            print(f'{v}: 영상 정보를 못 받아서 건너뜀 ({e})')
            continue
        info = json.dumps({'title': x['title'][:200], 'by': x['author_name'][:100]})
        # 제목에 든 @이름이 알림으로 가거나 태그로 읽히지 않게 함.
        for c in '@<>&':
            info = info.replace(c, f'\\u{ord(c):04x}')
        n = api('issues', title=f'[영상] {v}', body=f'{info}\ndata:image/jpeg;base64,{pic}')['number']
        api(f'issues/{n}', 'PATCH', state='closed')
        issues.append({'title': f'[영상] {v}', 'body': '', 'number': n})
        print(f'{v} -> #{n}')


def pictures(body, issues):
    """그림 줄을 Cloudy의 사진 형식인 [사진 번호]로 바꿈. 같은 그림이 이미 올라가 있으면 그걸 씀."""
    have = {(i['body'] or '').strip(): i['number'] for i in issues if i['title'] == '[사진]'}

    def put(m):
        data = 'data:image/webp;base64,' + base64.b64encode(image(m[2])).decode()
        if data not in have:
            time.sleep(2)
            have[data] = api('issues', title='[사진]', body=data)['number']
            api(f'issues/{have[data]}', 'PATCH', state='closed')
        return f'[사진 {have[data]}]'
    return PIC.sub(put, body)


def post(path, was=None):
    """was는 고치기 전 파일 내용. 제목이 바뀌었으면 그 글을 고치고, 파일에서 빠진 후기는 지움."""
    title, body, comments = read(path)
    before, _, dropped = split(was) if was else (title, '', [])
    issues = mine('issues?state=all')
    body = pictures(body, issues)
    old = [i for i in issues if i['title'] == title] or [i for i in issues if i['title'] == before]
    n = (old[0] if old else api('issues', title=title, body=body))['number']
    now = {'title': title, 'body': body, 'state': 'open'}
    if old and (diff := {k: v for k, v in now.items() if (old[0][k] or '').replace('\r', '').strip() != v}):
        api(f'issues/{n}', 'PATCH', **diff)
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
    # 이 파일에 있던 후기만 지움. 다른 데서 단 댓글은 안 건드림.
    for u in {source(c) for c in dropped} - {source(c) for c in comments}:
        if u in have:
            api(f'issues/comments/{have[u]["id"]}', 'DELETE')
    for t in [body, *comments]:
        videos(t, issues)
    print(f'{path} -> #{n}')


def last_done(before):
    """마지막으로 끝까지 성공한 실행의 커밋. 중간에 죽거나 밀려난 실행이 못 올린 글도 다음 실행이 이어서 올림."""
    runs = api('actions/workflows/cloudy-bot.yml/runs?branch=main&event=push&status=success&per_page=1')['workflow_runs']
    if not runs:
        return before
    done = runs[0]['head_sha']
    old = lambda a, b: subprocess.run(['git', 'merge-base', '--is-ancestor', a, b], capture_output=True).returncode
    if old(done, 'HEAD') == 0:
        return done
    # 예전 실행을 손으로 다시 돌린 때. 더 새 글이 이미 올라가 있어서 되돌리면 안 됨.
    if old('HEAD', 'origin/main') == 0 and old(done, 'origin/main') == 0:
        sys.exit(print('더 새 커밋까지 이미 올라가 있어서 할 일이 없음'))
    return before


def sync(before):
    git = lambda *a: subprocess.run(['git', *a], check=True, capture_output=True, text=True).stdout
    out = git('diff', '--name-status', '-M70%', '-z', before, 'HEAD', '--', 'bot/posts/*.md').split('\0')[:-1]
    changes = []
    while out:
        kind, old = out.pop(0)[0], out.pop(0)
        changes.append((out.pop(0) if kind == 'R' else old, kind, old))
    for path, kind, old in changes:
        if kind != 'D':
            post(path, git('show', f'{before}:{old}') if kind in 'MR' else None)
    folder = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'posts')
    alive = {read(os.path.join(folder, f))[0] for f in os.listdir(folder) if f.endswith('.md')}
    gone = {split(git('show', f'{before}:{path}'))[0] for path, kind, _ in changes if kind == 'D'} - alive
    for i in mine('issues?state=open') if gone else []:
        if i['title'] in gone:
            api(f'issues/{i["number"]}', 'PATCH', state='closed', state_reason='not_planned')
            print(f'#{i["number"]} 내림')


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
            for x in stale(b, c):
                print(f'  확인해볼 것 - {x}')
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
        if args[:1] == ['--sync']:
            sync(last_done(args[1]))
        else:
            for p in args:
                post(p)
