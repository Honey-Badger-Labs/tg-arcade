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
    page.goto(base+'/tg-arcade/')
    def tune_in(selector,caption):
        studio=page.locator(selector).first
        def frame(speaker):
            img=studio.locator('img')
            assert img.is_visible() and img.evaluate('(i)=>i.decode().then(()=>i.naturalWidth>0)')
            assert speaker in studio.locator('.copy small').inner_text().upper()
        frame('VERA')
        studio.locator('button').click()
        frame('D.O.T.')
        assert caption in studio.locator('p').inner_text()
        studio.locator('button').click()
        frame('VERA')
        check()
    assert page.locator('img[src="studio/pair.webp"]').evaluate('(i)=>i.decode().then(()=>i.naturalWidth>0)')
    page.click('[href*="bay=1"]')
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
