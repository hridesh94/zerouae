"""Loads every page with a stand-in Supabase and fails on script errors or sideways scrolling."""
import pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent / "public"
MOCK = """window.supabase={createClient(){const q={then:f=>f({data:[],error:null})};
for(const k of['select','order','eq','insert','update','delete'])q[k]=()=>q;
return{from:()=>q,rpc:async()=>({data:null}),auth:{getSession:async()=>({data:{session:null}}),
onAuthStateChange(){},signInWithOtp:async()=>({error:null})}}}}"""
failures = []

def route(r):
    if "supabase-js" in r.request.url:
        r.fulfill(body=MOCK, content_type="application/javascript")
    else:
        r.continue_()

with sync_playwright() as p:
    browser = p.chromium.launch()
    for name in ["index", "public-landing", "members-area", "admin-console"]:
        for width in (360, 1280):
            page = browser.new_page(viewport={"width": width, "height": 800})
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.route("**/*", route)
            page.goto((ROOT / f"{name}.html").as_uri())
            page.wait_for_timeout(1500)
            if name in ("members-area", "admin-console"):
                page.fill("#gateEmail", "a-rather-long-address@example.com")
                page.click("#gateSendBtn")
                page.wait_for_timeout(500)
                box = page.locator(".gate form").bounding_box()
                if box["x"] < 0 or box["x"] + box["width"] > width:
                    errors.append("sign-in card is wider than the screen")
            if page.evaluate("document.documentElement.scrollWidth > innerWidth"):
                errors.append("page scrolls sideways")
            print("FAIL" if errors else "ok  ", name, width, errors[:3])
            failures.extend(errors)
            page.close()
    browser.close()
sys.exit(1 if failures else 0)
