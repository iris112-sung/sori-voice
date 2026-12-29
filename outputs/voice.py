import sys, json, base64, io, re, os
from pathlib import Path
os.environ["HF_HUB_OFFLINE"]="1"
from supertonic import TTS
import soundfile as sf
import numpy as np
engine=TTS(model_dir=Path(__file__).resolve().parent.parent/'work'/'tts',auto_download=False,intra_op_num_threads=6,inter_op_num_threads=1)
voices={v:engine.get_voice_style(v) for v in ('F1','F2','F3','M1','M2')}
def speak(job):
    text=re.sub(r'https?://\S+','링크',job['text'])
    text=re.sub(r'[*#_~`<>]|[\U0001F000-\U0001FAFF]','',text).strip()
    text=re.sub(r'\bAI','에이아이',text,flags=re.I).replace('GPU','지피유').replace('%',' 퍼센트')
    if not text: raise ValueError()
    wav,_=engine.synthesize(text,voices[job['voice']],lang='ko',speed=job['speed'],total_steps=8,silence_duration=.22,max_chunk_length=95)
    data=io.BytesIO()
    samples=wav.reshape(-1)
    samples=samples/max(1,np.max(abs(samples))/.96)
    sf.write(data,samples,engine.sample_rate,format='WAV',subtype='PCM_16')
    return base64.b64encode(data.getvalue()).decode()
for line in sys.stdin.buffer:
    try:
        job=json.loads(line)
        print(json.dumps(dict(id=job['id'],audio=speak(job))),flush=True)
    except Exception as err:
        print(repr(err),file=sys.stderr,flush=True)
        print(json.dumps(dict(id=job['id'],error=True)),flush=True)
