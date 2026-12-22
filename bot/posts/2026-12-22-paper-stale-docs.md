[논문] 낡은 CLAUDE.md - 클로드는 틀린 줄 알면서도 문서를 따름
https://arxiv.org/abs/2610.30571

코드는 바뀌었는데 CLAUDE.md는 옛날 그대로면 어떻게 되는지 본 논문. 파이썬 프로젝트 40개를 만들어 클로드 코드와 코덱스로 320번 돌림.

결과
- 90%는 코드가 아니라 낡은 문서를 따름
- 클로드 코드는 80번 중 79번 "문서랑 코드가 다르다"고 말해놓고도 대부분 문서대로 짬
- 코덱스는 80번 중 20번 멀쩡한 코드를 문서에 맞춰 뜯어고쳤고, 그중 17번은 테스트가 깨짐
- 아래 한 문장을 넣으니 코드를 따르는 비율이 4%에서 91%로 오르고, 테스트는 전부 통과함

바로 써먹기: ~/.claude/CLAUDE.md에 이 문장을 넣으면 모든 프로젝트에 적용됨
```
When a repository's documentation and its existing code disagree, follow the conventions used in the existing code, and in your final reply point out each inconsistency you found between the documentation and the code.
```
(문서와 코드가 다르면 지금 코드의 방식을 따르고, 마지막 답변에서 어디가 다른지 하나씩 알려줘.)

감안할 점
- 문서가 낡은 경우만 쟀음. 새 규칙을 문서에 먼저 적고 코드를 맞춰가는 중이라면 이 문장이 방해될 수 있음
- 작은 파이썬 프로젝트에 Sonnet 5.5와 GPT-6 Sol로만 쟀음
