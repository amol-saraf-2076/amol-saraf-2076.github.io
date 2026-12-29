"""Validate only public recorded synthetic dashboard content and responsive journey."""
from pathlib import Path
import os
import re
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
FILE = ROOT / "cloudcost-finops.html"
source = FILE.read_text()
assert "PUBLIC · RECORDED SYNTHETIC DATA" in source
assert "Immutable release:" not in source
assert not re.search(r"cloudcost-ai-private|github_pat_|ghp_|AKIA[A-Z0-9]{16}|[0-9a-f]{64}", source)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ["CHROMIUM_PATH"],headless=True)
    for label,opts in [
        ("laptop",{"viewport":{"width":1280,"height":900}}),
        ("android-phone-emulated",{**p.devices["Pixel 7"], "default_browser_type":"chromium"}),
    ]:
        opts.pop("default_browser_type",None)
        ctx=b.new_context(**opts)
        page=ctx.new_page()
        requests=[];errors=[]
        page.on("request",lambda req:requests.append(req.url) if req.url.startswith(("http:","https:")) else None)
        page.on("pageerror",lambda err:errors.append(str(err)))
        page.on("console",lambda msg:errors.append(msg.text) if msg.type=="error" else None)
        page.route("**/*",lambda route:route.abort() if route.request.url.startswith(("http:","https:")) else route.continue_())
        page.goto((ROOT/"cloudcost-ai.html").as_uri())
        assert page.get_by_role("link",name="Interactive FinOps report",exact=True).first.is_visible()
        # Prevent lazy image loading or other local-resource failures from being mistaken for report errors.
        page.get_by_role("link",name="Interactive FinOps report",exact=True).first.click()
        assert page.url==FILE.as_uri()
        assert page.locator("#daily tbody tr").count()==42
        assert page.locator("#daily tbody tr:visible").count()==14
        assert page.locator("#daily tbody tr.anomaly").count()==3
        assert page.locator(".metric [data-cents]").evaluate_all("(els)=>els.map(e=>Number(e.dataset.cents))")==[38700,165857,180000,32643]
        assert page.locator("#budget-ratio").inner_text()=="92.14%"
        page.select_option("#range","42")
        assert page.locator("#daily tbody tr:visible").count()==42
        page.select_option("#status","Hold")
        assert page.locator("#queue tbody tr:visible").count()==1
        page.select_option("#status","all")
        page.fill("#search","checkout")
        assert page.locator("#queue tbody tr:visible").count()==1
        page.fill("#search","")
        page.select_option("#sort","saving")
        assert page.locator("#queue tbody tr:visible").count()==3
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert page.locator("#queue").evaluate("e=>e.scrollWidth<=e.parentElement.clientWidth")
        assert not requests,requests
        assert not errors,errors
        page.get_by_role("link",name="Operational review",exact=True).click()
        assert page.url.endswith("cloudcost-dashboard-preview.html")
        print(label+" verified: navigation, recorded values, filters, layout, no external report requests")
        ctx.close()
    b.close()
