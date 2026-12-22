[작업물] 보이지 않는 도시들 - 프롬프트 세 문장으로 만든 3D 도시 55개
https://p.migdal.pl/invisible-cities-opus-5.5/

위 주소에서 바로 돌아다닐 수 있음.

이탈로 칼비노 소설 "보이지 않는 도시들"에 나오는 도시 55개를 전부 3D 모형으로 만든 것. 클로드 코드에서 Opus 5.5가 만듦.

프롬프트는 이게 전부
```
Make a three.js (pnpm) visualization of all Invisible Cities by Italo Calvino. Don't ask questions, it is a one-shot task. You have 6h of work, use it until it becomes a masterpiece.
```
(칼비노의 보이지 않는 도시들을 전부 three.js로 시각화해. 질문하지 말고 한 번에 끝내. 6시간 줄 테니 걸작이 될 때까지 써.)

재밌는 부분
- 클로드는 6시간 중 절반쯤 썼다고 했는데, 실제로는 1시간 25분 만에 끝냄. 서브에이전트 6개를 동시에 돌린 시간을 다 더하면 7시간쯤
- API 값으로 치면 74달러쯤
- 같은 프롬프트를 준 GPT-6 Astra는 53분, 10달러쯤. 만든 사람은 Opus가 만든 쪽에 훨씬 감탄함

만든 과정과 GPT 버전
https://quesma.com/blog/invisible-cities-one-shot/

코드
https://github.com/stared/invisible-cities-opus-5.5
