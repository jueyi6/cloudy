"""Cloudy봇: bot/posts의 글을 이슈로, 후기를 그 댓글로 올림. 형식은 bot/README.md 참고.

python3 bot/post.py --check bot/posts/*.md 는 올리지 않고 형식만 검사함.
"""
import json, os, subprocess, sys, time

NICK, LOG, BOT = 'Cloudy봇', 4, 'github-actions[bot]'
REPO = os.environ.get('GITHUB_REPOSITORY', 'jueyi6/cloudy')


def api(path, **data):
    cmd = ['gh', 'api', f'repos/{REPO}/{path}'] + (['--input', '-'] if data else [])
    out = subprocess.run(cmd, input=json.dumps(data) if data else None, capture_output=True, text=True)
    if out.returncode:
        sys.exit(f'{path}: {out.stderr.strip()}')
    return json.loads(out.stdout)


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
    return title, body, comments


def mine(path):
    return [x for x in pages(path) if x['user']['login'] == BOT]


def post(path):
    title, body, comments = read(path)
    old = [i for i in mine('issues?state=all') if i['title'] == title]
    n = (old[0] if old else api('issues', title=title, body=body))['number']
    # 중간에 끊긴 실행을 다시 돌리면 남은 댓글부터 이어서 올림.
    for c in comments[len(mine(f'issues/{n}/comments')):]:
        time.sleep(2)
        api(f'issues/{n}/comments', body=c)
    print(f'{path} -> #{n}')


if __name__ == '__main__':
    args = sys.argv[1:]
    if args[:1] == ['--check']:
        for p in args[1:]:
            t, b, c = read(p)
            print(f'{p}: {t} (댓글 {len(c)}개)')
    else:
        if not any(c['body'].startswith('/nick ') for c in mine(f'issues/{LOG}/comments')):
            api(f'issues/{LOG}/comments', body=f'/nick {NICK}')
        for p in args:
            post(p)
