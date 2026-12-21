"""Play four real game builds under their Pages paths on loopback."""
from pathlib import Path
from tempfile import TemporaryDirectory
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright

with TemporaryDirectory() as d, sync_playwright() as pw:
    for repo in Path('playtest').iterdir():
        (Path(d)/repo.name).symlink_to((repo/'dist').resolve())
    (Path(d)/'tg-arcade').symlink_to(Path('dist').resolve())
    server=ThreadingHTTPServer(('127.0.0.1',0), partial(SimpleHTTPRequestHandler,directory=d))
    Thread(target=server.serve_forever,daemon=True).start()
    base='http://127.0.0.1:'+str(server.server_port)
    b=pw.chromium.launch(channel='chrome')
    page=b.new_page(viewport={'width':360,'height':780},reduced_motion='reduce')
    page.set_default_timeout(8000)
    errors=[]
    page.on('pageerror',lambda e: (errors.append(str(e)),print(e)))
    def check():
        print(page.url)
        assert not errors,errors
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    # Drive the browser speech events deterministically without sending scripts off-device.
    page.add_init_script('''window.calls=[]
    window.localVoices=[]
    Object.defineProperty(window,'speechSynthesis',{value:{
      getVoices:()=>localVoices,
      speak:u=>calls.push(u),cancel:()=>calls.push('stopped')
    }})
    Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class {constructor(t){this.text=t}}})''')
    page.add_init_script("""window.sounds=[]
    const nativeAudio=window.Audio
    window.Audio=class extends nativeAudio {constructor(){super();sounds.push(this)}}""")
    page.goto(base+'/tg-arcade/')
    page.click('a[href="studio/index.html"]')
    assert page.locator('main button').count()==9
    page.click('#parcel')
    page.wait_for_function("document.querySelector('audio').currentTime>0")
    page.get_by_role('button',name='Music',exact=True).click()
    assert page.locator('main button:visible').count()==1
    check()
    page.goto(base+'/tg-arcade/')
    page.click('a[href="rocket-post/index.html"]')
    def played(name):
        page.wait_for_function("name=>sounds.some(a=>a.src.endsWith('/'+name+'.wav')&&a.currentTime>0&&a.duration>1)",arg=name)
        check()
    page.click('#panel .gold')
    played('welcome')
    page.click('#theme')
    played('brass')
    for parcel in range(3):
        page.click('#panel .gold')
        played('question')
        page.locator('.labels button').nth(parcel).click()
        played('paid')
        for stage in range(3):
            if stage==0 and parcel==0:
                page.click('#launch')
                played('return')
            for _ in range(7):
                coords=page.locator('#sky svg').get_attribute('aria-label').split()
                if coords[1].rstrip(',')==coords[-1]:break
                page.click('#left')
            page.click('#launch')
            played(['parcel','check','sign'][stage])
            page.click('#panel .gold')
        played('bye')
        assert ('Perfect delivery' if parcel else 'Safe landing') in page.locator('#panel h2').inner_text()
    page.click('#exit')
    page.wait_for_url(base+'/tg-arcade/')
    def radio(desk):
        desk.locator('#air').click()
        played('welcome')
        desk.locator('#exit').click()
        assert page.evaluate('sounds.every(a=>a.paused)')
        assert desk.locator('#ask').is_visible()

    def tune_in(selector,caption):
        studio=page.locator(selector).first
        def frame(speaker):
            img=studio.locator('.film > img')
            assert img.is_visible() and img.evaluate('(i)=>i.decode().then(()=>i.naturalWidth>0)')
            assert studio.locator('.cut img').evaluate('(i)=>i.decode().then(()=>i.naturalWidth>0)')
            assert speaker in studio.locator('.copy small').inner_text().upper()
        frame('VERA')
        studio.locator('#next').click()
        frame('D.O.T.')
        assert caption in studio.locator('p').inner_text()
        studio.locator('#next').click()
        frame('VERA')
        check()
    assert page.locator('img[src="studio/pair.webp"]').evaluate('(i)=>i.decode().then(()=>i.naturalWidth>0)')
    page.click('[href*="bay=1"]')
    desk=page.locator('#news gazette-studio')
    radio(desk)
    desk.locator('#listen').click()
    assert 'No local' in desk.locator('#status').inner_text()
    page.evaluate("localVoices.push({lang:'en-ZA',localService:true},{lang:'en-GB',localService:true})")
    desk.locator('#listen').click()
    assert page.evaluate("calls[0].voice.lang==='en-ZA'")
    page.evaluate("calls[0].onend()")
    page.wait_for_function("calls.length===2")
    assert page.evaluate("calls[1].voice.lang==='en-GB'")
    desk.locator('#listen').click()
    assert page.evaluate("calls.at(-1)==='stopped'")
    page.reload()
    desk.locator('#ask').click()
    assert 'Plot 1' in desk.locator('p').inner_text()
    assert page.evaluate('moves.length===0')
    desk.locator('#next').click()
    check()
    tune_in('#news gazette-studio','Naledi')
    for i in range(8):
        page.locator('#plans button').nth(i%5).click()
        page.click('#build')
        if i==0:
            assert 'heron feather' in page.locator('#news gazette-studio p').inner_text()
            tune_in('#news gazette-studio','Plot 1')
    check()
    page.click('a[href*="tg-the-last-editor"]')
    assert page.locator('#district svg').is_visible()
    check()
    for i in range(7):
        page.wait_for_function('locked===false')
        page.locator('#desk .choice').first.click()
    page.click('a[href*="tg-the-council"]')
    check()
    council=page.url
    for i in range(5):
        if page.locator('a[href*="tg-civilisation-3000"]').count():break
        page.locator('button.ballot').first.click()
    page.click('a[href*="tg-civilisation-3000"]')
    check()
    assert page.locator('#brief details svg').first.is_visible()
    desk=page.locator('#brief gazette-studio').first
    desk.locator('#ask').click()
    assert 'wetland' in desk.locator('p').inner_text()
    desk.locator('#next').click()
    radio(desk)
    tune_in('#brief gazette-studio','heron feather')
    assert not page.locator('[data-year="2450"]').count()
    for i in range(2):
        page.locator('#brief .action').first.click()
        page.locator('#brief .grid button').first.click()
        page.click('#go')
        if page.locator('dialog[open]').count():page.keyboard.press('Escape')
    tune_in('#brief gazette-studio','charter failed')
    assert page.evaluate('s.log[1].legacy.join()===bayEffect().join()')
    page.reload()
    assert page.evaluate('s.t===2 && !localStorage.civ3000 && !localStorage.edition89 && !localStorage["sustaincity.1"]')
    check()
    failed=page.url
    assert failed.endswith('3')
    page.goto(council)
    for vote in [0,1,2,0,1]:
        page.locator('button.ballot').nth(vote).click()
    page.click('a[href*="tg-civilisation-3000"]')
    assert page.url==failed[:-1]+'0'
    assert page.evaluate('s.t===0 && bayEffect()[1]===6')
    check()
    page.goto(failed)
    assert page.evaluate('s.t===2 && bayChair===3')
    page.goto(base+'/tg-civilisation-3000/?bay=garbage')
    assert page.evaluate('s.t===0 && !bayCode')
    check()
    server.shutdown()
