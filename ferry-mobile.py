from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 a=b.new_page(viewport=dict(width=360,height=780),reduced_motion="reduce")
 a.set_default_timeout(10000)
 errors=[]
 a.on('pageerror',lambda e: (print(e),errors.append(e)))
 def check():
  print(a.url, a.evaluate("document.documentElement.scrollWidth"))
  assert a.evaluate('document.documentElement.scrollWidth<=innerWidth') and not errors
 a.goto('http://127.0.0.1:8765/')
 a.locator('[href*="night=1"]').click()
 check()
 for n in range(8):
  a.locator('#plans button').nth(n%5).click()
  a.click('#build')
 a.locator('a.go').click()
 check()
 for n in range(2):
  a.click('#action')
  a.wait_for_function('phase==="repeat"',timeout=10000)
  for k in a.evaluate('seq'):a.locator('#pads button').nth(k).click()
  a.click('#action')
 check()
 a.click('#play')
 a.locator('#keys button').first.click()
 a.click('#share')
 a.wait_for_function("document.querySelector('#notice').textContent.length > 0")
 link=a.evaluate('location.href.split("#")[0]+Ferry.encode(rows)')
 a.click('#wipe')
 assert a.locator('#keys [aria-pressed=true]').count()==0
 a.click('#undo')
 a.select_option('#pick','0')
 a.click('#hint')
 check()
 a.goto(link)
 a.reload()
 assert a.evaluate('Ferry.encode(rows)===location.hash')
 check()
 a.goto('http://127.0.0.1:8765/sustaincity/')
 assert a.evaluate('moves.length')==0
 a.goto('http://127.0.0.1:8765/star-choir/')
 a.select_option('#pick','6')
 a.locator('#keys button').first.press('Space')
 assert a.locator('#keys [aria-pressed=true]').count()==1
 check()
