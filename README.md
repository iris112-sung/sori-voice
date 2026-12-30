# 소리 | 한국어 음성 대화

Windows PC에서 Qwen3 14B, Whisper, Supertonic 3을 실행합니다. 휴대폰과 PC 브라우저는 음성과 텍스트를 서버에 보내고 답변을 문장 단위로 재생합니다.

## 사용 화면

![PC 첫 화면. 왼쪽에는 말하기 시작 버튼이 있고 오른쪽에는 대화 기록과 메시지 입력창이 있습니다.](assets/screenshots/desktop.jpg)

**말하기 시작**을 누르거나 대화 기록 아래에 질문을 입력하세요. 소리가 답변을 읽는 동안 마이크를 눌러 끼어들 수 있습니다. 이전 답변은 **다시 듣기**로 재생하세요.

![고양이 이름을 묻자 소리가 솜이와 별이를 추천하고 음성으로 답하는 모습](assets/screenshots/conversation.jpg)

### 음성 설정과 모바일 대화

| 음성 설정 | 모바일 입력 |
| :--- | :--- |
| <img src="assets/screenshots/voice-controls.png" width="340" alt="연속 대화, 말끝 대기 시간, 목소리, 재생 속도 설정"> | <img src="assets/screenshots/mobile.jpg" width="270" alt="휴대폰에서 전송 전 수정을 켜고 간식 추천을 요청하는 화면"> |
| **연속 대화**를 켜면 답변이 끝날 때마다 마이크가 다시 켜집니다. 말끝 대기 시간은 문장을 마친 뒤 몇 초 후에 전송할지 정합니다. | **전송 전 수정**을 켜면 인식한 문장이 입력창에 표시됩니다. 내용을 확인한 뒤 **전송**을 누르세요. |

### 초대 링크로 접속하기

[시연 서버 연결 페이지](https://iris112-sung.github.io/sori-voice/)에서 공유받은 초대 링크를 붙여 넣고 **접속하기**를 누르세요. 전체 링크를 직접 열면 이 단계를 건너뜁니다.

<img src="assets/screenshots/invite.png" width="420" alt="전체 초대 링크 입력란과 접속하기 버튼">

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
