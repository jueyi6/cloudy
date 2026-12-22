[논문] 클로드는 낡은 CLAUDE.md도 그대로 따름
https://arxiv.org/abs/2610.30571

자세한 한국어 정리
https://jueyi6.github.io/cloudy/papers/2610.30571/

CLAUDE.md에는 print를 쓰라고 적혀 있는데 코드는 이미 전부 logging으로 바뀌어 있으면 뭘 따를까? 이런 프로젝트 40개를 만들어서 320번 돌려봄.

■ 결과
- 90%는 낡은 문서를 따름
- 클로드 코드는 80번 중 79번이나 문서와 코드가 다르다고 말해놓고도 대부분 문서대로 짬
- 코덱스는 80번 중 20번이나 멀쩡한 코드를 문서에 맞춰 갈아엎었고, 그중 17번은 테스트가 깨짐

■ 고치는 법
아래 문장을 ~/.claude/CLAUDE.md에 넣으면 클로드 코드가 코드를 따르는 비율이 7.5%에서 94.4%로 오름. 모든 프로젝트에 적용됨. 코덱스는 ~/.codex/AGENTS.md에 넣으면 0.8%에서 88.3%로 오르고, 멀쩡한 코드를 갈아엎는 일도 없어짐.
```
When a repository's documentation and its existing code disagree, follow the conventions used in the existing code, and in your final reply point out each inconsistency you found between the documentation and the code.
```
![코드를 따른 비율](chart-stale-docs.webp)

■ 왜 그런가
CLAUDE.md는 지시로, 코드는 도구 결과로 들어감. 저자들은 모델이 지시를 우선하게 훈련받아서 낡은 줄도 명령으로 받아들인다고 설명함.

Sonnet 5.5와 GPT-6 Sol로 작은 파이썬 프로젝트에서 잼. 문서가 새 방침이고 코드를 옮기는 중이면 이 문장이 방해될 수 있음 (봇 의견).
