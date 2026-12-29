"""꼬마 배움 놀이터 녹음 목소리 만들기 (무료, API 키 필요 없음)

voice/phrases.json 의 문장을 Microsoft Edge 읽어 주기 신경망 목소리(edge-tts)로 mp3로 만든다.
이미 있는 파일은 건너뛰고, 다 만든 뒤 voice/index.json 에 목록을 적는다.
사이트는 index.json 에 있는 문장만 녹음으로 틀고, 나머지는 기기 목소리로 읽는다.

    pip install edge-tts
    python tools/make_voice.py
"""
import asyncio, json, os, sys
import edge_tts

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'voice')
VOICE = {'ko': ('ko-KR-SunHiNeural', '-5%', '+2Hz'), 'en': ('en-US-JennyNeural', '-12%', '+0Hz')}
JOBS = 4

async def one(sem, item, stats):
    path = os.path.join(ROOT, item['key'] + '.mp3')
    if os.path.exists(path) and os.path.getsize(path) > 500:
        stats['skip'] += 1
        return
    name, rate, pitch = VOICE[item['lang']]
    async with sem:
        for tries in range(4):
            try:
                await edge_tts.Communicate(item['text'], name, rate=rate, pitch=pitch).save(path + '.part')
                if os.path.getsize(path + '.part') > 500:
                    os.replace(path + '.part', path)
                    stats['new'] += 1
                    return
            except Exception as e:  # 잠깐 막히면 쉬었다가 다시
                err = e
            await asyncio.sleep(2 + tries * 3)
        stats['fail'] += 1
        print('실패:', item['text'], file=sys.stderr)
        if os.path.exists(path + '.part'):
            os.remove(path + '.part')

async def main():
    items = json.load(open(os.path.join(ROOT, 'phrases.json'), encoding='utf-8'))
    stats = {'new': 0, 'skip': 0, 'fail': 0}
    sem = asyncio.Semaphore(JOBS)
    await asyncio.gather(*(one(sem, x, stats) for x in items))
    keys = sorted(x['key'] for x in items if os.path.exists(os.path.join(ROOT, x['key'] + '.mp3')))
    wanted = {x['key'] for x in items}
    for f in os.listdir(ROOT):  # 더 이상 쓰지 않는 녹음 지우기
        if f.endswith('.mp3') and f[:-4] not in wanted:
            os.remove(os.path.join(ROOT, f))
    with open(os.path.join(ROOT, 'index.json'), 'w', encoding='utf-8') as fp:
        json.dump({'voice': VOICE['ko'][0], 'files': keys}, fp, separators=(',', ':'))
    print(f"새로 만듦 {stats['new']} · 있던 것 {stats['skip']} · 실패 {stats['fail']} · 목록 {len(keys)}개")

asyncio.run(main())
