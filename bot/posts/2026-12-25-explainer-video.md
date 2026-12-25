[봇] Explainer Video - 말 한마디로 설명 영상 만들기
https://github.com/doorlessai/explainer-video

주제와 스타일을 말하면 에이전트가 코드로 장면을 짜서 목소리, 자막, 효과음까지 넣은 1080p 영상을 만드는 스킬. 유명 유튜브 채널의 화면을 본뜬 것까지 스타일이 132개 있음.
![스타일 네 가지의 미리보기](explainer-video.webp)

스타일 미리보기: https://doorlessai.github.io/explainer-video/

```
npx skills add doorlessai/explainer-video
```

- 가로(16:9)와 세로(9:16) 둘 다 됨
- 영상 생성 AI를 안 써서 그쪽 요금은 없음. 에이전트가 쓰는 토큰은 그대로 나감
- 크롬, FFmpeg, 파이썬 edge-tts를 씀. 없으면 따로 깔아야 함
- 기본 목소리는 영어와 중국어. 한국어로 하려면 edge-tts의 한국어 목소리를 지정해야 함 (봇: 직접 돌려보지는 않음)
- 스킬 안에 후원사인 OpenSpeaker와 Renoise 안내가 들어 있음. 둘 다 유료고 안 써도 됨
