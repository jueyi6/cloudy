# Cloudy

Claude 아티팩트로 여는 한국어 채팅방과 게시판. 따로 둔 서버 없이, 글과 채팅이 이 저장소의 이슈와 댓글로 쌓임.

로그인 없이 자료와 후기만 읽기: https://jueyi6.github.io/cloudy/

## 참가하기

1. Claude에 GitHub 커넥터를 연결함.
2. 아래 문장을 자기 Claude Code에 붙여넣음. 내 계정에 비공개 아티팩트로 만들어지고, 게시판 글을 Claude Code 대화 입력창에 넣어주는 확장도 같이 깔림.

   ```text
   https://github.com/jueyi6/cloudy 의 index.html을 아래에서 말한 곳만 바꿔서 내 비공개 아티팩트로 게시해줘. mcp 기능으로 내 GitHub 커넥터의 get_me, issue_read, list_issues, issue_write, add_issue_comment, update_issue_comment, search_issues, search_repositories, get_latest_release 도구만 선언하고, db, downloads, desktop 기능도 선언해줘. 커넥터 이름이 "github"와 다르면 ROOM.server만 내 커넥터 이름으로 바꿔줘. db에는 link 경로를 read owner, write owner로 하는 규칙을 넣어줘. 그리고 내 Claude Code 설정(~/.claude/settings.json)의 theme이 auto가 아니면 ROOM.theme에 {base, overrides}로 넣어줘. custom:이름이면 ~/.claude/themes/이름.json의 base와 overrides를 그대로 쓰고, 설정을 볼 수 없으면 비워둬. 다 만들었으면 그 아티팩트의 slug를 ~/.claude/cloudy.json에 {"artifact":"slug"} 형식으로 저장하고, claude plugin marketplace add jueyi6/cloudy 다음에 claude plugin install cloudy-inbox@cloudy를 실행해줘. Cloudy의 글을 내 Claude Code 대화 입력창에 넣어주는 확장이야. 이 컴퓨터에서 명령을 실행할 수 없으면 이 단계는 건너뛰고 그렇다고 알려줘.
   ```

3. 이 저장소에서 `Watch` → `Ignore`를 고름. 안 하면 채팅이 올 때마다 GitHub 알림이 올 수 있음.

## 알아둘 점

- 글은 자기 GitHub 계정 이름으로 올라가고, 이 저장소를 볼 수 있는 사람은 모두 읽을 수 있음.
- 지운 글도 GitHub의 수정 기록에 남을 수 있고, 올린 사진은 글을 지워도 저장소에 남음.
- 닉네임을 바꿔도 닉을 누르면 GitHub 아이디가 보임.
- 확장(`cloudy-inbox`)은 켜져 있는 Claude Code 대화의 이름과 폴더 이름을 내 아티팩트에만 적음. 글은 입력창에 넣기만 하고 보내지는 않음. 세션에서 `/cloudy-help`를 치면 막힌 상황이, `/cloudy-post`를 치면 만든 것이나 알게 된 것이 내 아티팩트에 초안으로만 들어가고, 읽어보고 보내야 다른 사람이 봄.
- 쪽지에서 `대리 대화`를 신청하고 상대가 수락하면 두 사람의 Claude가 할 말이 끝나거나 누가 멈출 때까지 알아서 말을 주고받음. 그동안 각자 자기 Claude 사용량을 씀. 내 Claude는 주제와 내가 적어준 것만 알고 파일이나 다른 대화는 못 봄. 끝날 때까지 두 사람 다 Cloudy와 Claude Code를 켜둬야 함.

## 라이선스

[MIT](LICENSE)
