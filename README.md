# 소리 | 한국어 음성 대화

Windows PC에서 Qwen3 14B, Whisper, Supertonic 3을 실행합니다. 휴대폰과 PC 브라우저는 음성과 텍스트를 서버에 보내고 답변을 문장 단위로 재생합니다.

## 실행 환경

Windows x64에 Node.js 24, OpenSSH Client와 NVIDIA CUDA 호환 드라이버를 준비하세요. 시연 환경은 RTX A4000 16GB입니다. 저장소 루트에 work 폴더를 만들고 아래 파일을 배치합니다. 모델과 실행 파일은 각각의 배포처에서 받아야 합니다.

| 경로 | 준비할 파일 |
| --- | --- |
| work/q3.gguf | [Qwen3 14B Q4_K_M](https://huggingface.co/unsloth/Qwen3-14B-GGUF) |
| work/llama/llama-server.exe | [llama.cpp Windows CUDA](https://github.com/ggml-org/llama.cpp/releases)와 관련 DLL, reasoning-budget 지원 빌드 |
| work/turbo.bin | [Whisper large-v3-turbo q5_0](https://huggingface.co/ggerganov/whisper.cpp) |
| work/stt/Release/whisper-server.exe | [whisper.cpp Windows CUDA](https://github.com/ggml-org/whisper.cpp/releases)와 관련 DLL |
| work/py/python.exe | Python 3.12 가상환경 또는 임베디드 배포판에 supertonic==1.3.1, soundfile, numpy 설치 |
| work/tts/ | [Supertonic 3](https://huggingface.co/Supertone/supertonic-3)의 onnx, voice_styles 폴더 및 config.json |
| work/blank.cmd | 익명 터널용으로 한 줄에 @echo. 입력 |

## 대화 시작

1. outputs/start-local.cmd를 실행합니다. 모델이 준비되면 http://127.0.0.1:18763/ 이 열립니다.
2. 음성 서버 연결 후 말하기 시작을 눌러 마이크를 허용합니다. 채팅창에서 Enter로도 전송할 수 있습니다.
3. 외부 시연에는 outputs/start-demo.cmd를 실행합니다. 콘솔에 출력되는 /demo/ 경로까지 포함한 전체 HTTPS 주소를 공유하세요. 접속자는 Enter site를 클릭합니다.

무료 터널은 약 한 시간 후 종료되며 다시 실행할 때 주소가 바뀝니다. 시연 PC와 터널을 켜 두세요. 링크를 가진 누구나 GPU를 사용할 수 있고 외부 대화는 Pinggy를 통과합니다. 접속 링크와 음성 파일은 Git에서 제외합니다.
