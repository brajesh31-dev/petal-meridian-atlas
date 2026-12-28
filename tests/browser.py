from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(root),**kwargs)
    def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
Thread(target=server.serve_forever,daemon=True).start()
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True)
        for width in (1280,390,320):
            for motion in ('no-preference','reduce'):
                ctx=browser.new_context(viewport={'width':width,'height':900},reduced_motion=motion,accept_downloads=True)
                page=ctx.new_page()
                page.goto(f'http://127.0.0.1:{server.server_port}/')
                page.wait_for_function("document.querySelector('#peak-a').textContent==='W18'")
                assert page.locator('#peak-b').inner_text()=='W19'
                assert page.locator('#shift').inner_text()=='+1 wk'
                assert page.locator('#records tr').count()==42
                page.wait_for_function("Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0)")
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                page.get_by_role('button',name='Week 19',exact=True).click()
                assert '2026: 91%' in page.locator('#week-detail').inner_text()
                page.get_by_label('Observation site').select_option('River Bend')
                assert page.locator('#peak-a').inner_text()=='W20'
                assert page.locator('#peak-b').inner_text()=='W21'
                page.get_by_role('button',name='Restore sample').click()
                assert page.locator('#peak-a').inner_text()=='W18'
                page.locator('#import').set_input_files({'name':'custom.csv','mimeType':'text/csv','buffer':b'site,year,week,bloom\nTest Site,2025,3,10\nTest Site,2025,5,80\nTest Site,2026,4,50\nTest Site,2026,6,90\n'})
                page.wait_for_function("document.querySelector('#file-status').textContent.includes('Imported 4 rows')")
                assert page.locator('#peak-a').inner_text()=='W05'
                assert page.locator('#peak-b').inner_text()=='W06'
                assert page.locator('#onset').inner_text()=='W04'
                page.get_by_label('Bloom threshold').press('End')
                assert page.locator('#onset').inner_text()=='W06'
                assert page.locator('#source-badge').inner_text()=='LOCAL IMPORT · UNVERIFIED DATA'
                page.locator('#import').set_input_files({'name':'invalid.csv','mimeType':'text/csv','buffer':b'site,year,week,bloom\nTest Site,2026,8,150\n'})
                page.wait_for_function("document.querySelector('#file-status').textContent.includes('Previous data preserved')")
                assert page.locator('#records tr').count()==4
                with page.expect_download() as download:
                    page.get_by_role('button',name='Export selection').click()
                content=Path(download.value.path()).read_text()
                assert content=='site,year,week,bloom\nTest Site,2025,3,10\nTest Site,2025,5,80\nTest Site,2026,4,50\nTest Site,2026,6,90\n'
                page.get_by_role('button',name='Restore sample').click()
                assert page.locator('#records tr').count()==42
                assert page.locator('#threshold-value').inner_text()=='30%'
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                print(f'PASS {width}px/{motion}: peak/threshold, chart, week selection, CSV import/export, invalid preservation, reset, image and no overflow')
                ctx.close()
        browser.close()
finally:server.shutdown()
