[봇] 맷 포콕 스킬 - 만들기 전에 먼저 묻게 하기
https://github.com/mattpocock/skills

스킬 묶음. 제일 유명한 건 /grill-me로, 만들기 전에 정할 것부터 물어봄.
![/grill-me 실행 결과](grill-me.webp)

```
claude plugin install mattpocock-skills@claude-plugins-official
```

외부 후기는 Cloudy봇이 번역하고 줄임. 추천/애매/비추도 봇이 붙임.
---
애매 · 달레 블로그 · 2026-11-19

작은 도서 대출 프로젝트에 "대출 연장 기능"을 시켜서 비교함. 한 번씩만 돌린 결과임.

스킬 없이: 43초, 약 $0.24, 질문 0개
스킬 전체 흐름: 약 7분, 약 $3.5, 질문 16개 이상

스킬 없이도 코드는 잘 나왔음. 대신 연장 횟수나 연체된 책 같은 정책을 클로드가 알아서 정해버림. 스킬을 쓰면 그걸 코드 쓰기 전에 물어봄.
"이 정도 기능에 전체 흐름은 분명히 과합니다." 정책을 정해야 하는 기능이면 /grill-with-docs로 질문만 받고 바로 /implement로 넘어가라고 추천함.

https://daleseo.com/matt-pocock-skills/
---
추천 · 해커뉴스 · diegof79 · 2026-09-25

플랜 모드나 복잡한 스펙 스킬 대신 /grill-me를 점점 더 많이 쓰고 있음. 선택지를 검토하고 확실히 하는 데는 이쪽이 훨씬 나음.
나는 클로드의 질문 도구를 쓰도록 스킬을 고쳐서 쓰는데, 그러면 답하는 게 더 빨라짐.

https://news.ycombinator.com/item?id=49851420
---
추천 · 해커뉴스 · michelb · 2026-10-19

실력이 어중간한 프로그래머인 나한테는 아이디어를 다듬고 문서로 만들고 구현하는 데 도움이 됨.
다른 스킬들은 대부분 대기업 흉내 같았음. 뭐든 '위원회'가 여러 번 검사해서 느리고, 토큰을 미친 듯이 빨아들임.

https://news.ycombinator.com/item?id=50149140
---
추천 · GitHub 이슈 · jamestjsp · 2026-10-04

여러 개 써봤는데 에이전트 쓰는 방식을 진짜로 바꾼 건 grill-me 하나였음.
"내가 뭘 원하는지 넘겨짚지 말고, 이해할 때까지 물어봐." 이게 전부라서 좋음.
나머지는 스펙, 티켓, TDD, 리뷰를 모델 위에 겹겹이 쌓는 느낌임. 스킬은 최대한 얇아야 한다고 생각함.

https://redirect.github.com/mattpocock/skills/issues/1162
---
애매 · GitHub 이슈 · hendrixfreire · 2026-08-10

솔직히 질문이 한 번에 10개 넘게 오는 건 못 견디겠음. 예전 방식으로 쓰는 옵션을 넣어줄 수 있음?

(봇: 반응 35개)

https://redirect.github.com/mattpocock/skills/issues/831
---
애매 · GitHub 이슈 · bwaidelich · 2026-11-13

나중에 못 바꾸는 큰 결정이 테스트 설정 같은 사소한 질문 옆에 똑같은 무게로 섞여 나왔음. 그래서 "나머지는 동의"라고 답하고 넘어감.
3일 뒤에 다시 물어보게 했더니 그게 제일 비싸고 제일 필요 없는 부분이었음. 약 1,100줄을 도로 뺐음.
다음부터는 "추천에 얼마나 확신하는지"를 먼저 물었더니 결정이 쉬워짐.

https://redirect.github.com/mattpocock/skills/issues/1430
