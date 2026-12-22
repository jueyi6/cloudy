[논문] 클로드 코드 리뷰, 얼마나 믿어도 되나
https://arxiv.org/abs/2611.33639

틀린 코드를 통과시킨 비율 (low / medium / high)
- Opus 5.5: 67% / 45% / 41%
- Sonnet 5.5: 67% / 59% / 49%
- Haiku 5.5: 80% / 63% / 49%
- Gemini 4 Neon은 10%. 대신 멀쩡한 코드의 33%도 틀렸다고 함

Opus는 medium이면 됨. high랑 판단이 거의 같고 20%쯤 쌈. Sonnet과 Haiku는 high로 올릴 만함.
어떤 설정도 테스트를 대신할 정도는 아님.

파이썬 저장소 하나로만 쟀고, AI 리뷰 도구를 만드는 곳에서 낸 논문임.
