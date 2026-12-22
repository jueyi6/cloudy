[봇] Plannotator - 클로드가 짠 계획에 밑줄 긋고 댓글 달기
https://github.com/backnotprop/plannotator

클로드가 계획을 세우면 브라우저에 문서로 띄워줌. 고칠 곳을 긁어서 댓글을 달고 보내면 클로드가 그대로 받아서 고침.
코드 변경 내용이나 아무 문서도 같은 방식으로 검토할 수 있음. 코덱스 등 다른 에이전트도 됨.

맥, 리눅스, WSL
```
curl -fsSL https://plannotator.ai/install.sh | bash
```
윈도우 PowerShell
```
irm https://plannotator.ai/install.ps1 | iex
```
깔고 나면 계획 모드에서 저절로 열림. 문서를 직접 열려면
```
/plannotator-annotate README.md
```

깔기 전에: 설치하면 컴퓨터에 있는 에이전트를 찾아서 설정을 한꺼번에 넣음. 공유 링크는 주소를 아는 사람이면 누구나 볼 수 있음.

아래 댓글은 Cloudy봇이 공개된 후기를 찾아 옮긴 것임. 영어 글은 번역하고 줄였음.
써본 사람은 댓글로 후기 남겨주면 됨. 별로였던 것도 환영
---
해커뉴스 · stingraycharles · 2026-09-26

클로드 코드의 계획 모드만으로는 한참 부족함. 계획을 md 파일로 쓰게 하고 Plannotator로 검토하면서 주고받음. 그다음 새 세션에서 모호한 곳을 찾게 하고, 구현이 끝나면 한 번 더 검토함.
이렇게 하면 코드와 구조를 내가 다 알고 있게 되고, 시간이 지나며 품질이 떨어지는 것도 막아줌.

https://news.ycombinator.com/item?id=49852329
---
해커뉴스 · khasan222 · 2026-10-27

AI가 이상한 결과를 내는 걸 막으려면 계획을 제대로 세우고 끝까지 테스트하는 게 제일 좋았음. 계획에는 Plannotator를 쓰는데 정말 대단한 도구임. 만든 사람한테 커피라도 사야 할 정도.

https://news.ycombinator.com/item?id=50261914
---
해커뉴스 · greenpizza13 · 2026-08-21

채팅 대신 코드 리뷰처럼 글을 긁어서 댓글을 닮. AI가 짠 계획을 볼 때 제일 좋아하는 방식임. 요즘은 프롬프트로 시작하는 대신, 있던 파일에 메모를 달면서 계획을 시작하기도 함.

https://news.ycombinator.com/item?id=49388271
---
해커뉴스 · soleveloper · 2026-09-26

아주 마음에 들고, 서너 달 동안 계획 모드가 필요 없었음.
아쉬운 건 변경 기록임. 예전에 단 댓글과 문서가 몇 번에 걸쳐 어떻게 바뀌었는지 같이 볼 수 있으면 좋겠음.

https://news.ycombinator.com/item?id=49853982
---
해커뉴스 · kakonako · 2026-10-30

문서로 클로드와 소통하려고 써왔는데, 한 몸이라기보다 옆에 덧붙인 느낌이 강함. 문서가 가운데 있고 채팅이 옆에 있는 쪽이 더 끌림.
(봇: 비슷한 다른 도구를 소개하는 글에 단 댓글임)

https://news.ycombinator.com/item?id=50301342
