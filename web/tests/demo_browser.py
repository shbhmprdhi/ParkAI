"""Run against a local production build with Python Playwright and Chromium."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as p, TemporaryDirectory() as tmp:
    browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM") or None, args=["--disable-gpu","--no-zygote"])
    page = browser.new_page(viewport={"width": 1350, "height": 980})
    page.set_default_timeout(5500)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(os.getenv("PARKAI_URL","http://127.0.0.1:3124"), wait_until="networkidle")

    def click(name):
        page.get_by_role("button", name=name, exact=True).click()

    def fits():
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")

    def save(label):
        with page.expect_download() as event:
            page.locator("button").filter(has_text=label).click()
        target = Path(tmp) / event.value.suggested_filename
        event.value.save_as(target)
        return target

    click("A01 available")
    click("Confirm demo entry")
    expect(page.locator(".parking-ticket h2")).to_have_text("DEMO-001")
    code = page.locator(".ticket-id").first.inner_text()
    assert code.startswith("PARKAI:1:D:")
    click("Confirm demo entry")
    expect(page.get_by_text("Duplicate ticket or open vehicle session.")).to_be_visible()
    page.reload(wait_until="networkidle")
    click("Operations")
    page.get_by_label("Ticket QR payload").fill(code.replace(":D:",":A:"))
    click("Find by QR payload")
    expect(page.locator(".parking-ticket")).to_have_count(0)
    page.get_by_label("Ticket QR payload").fill(code)
    click("Find by QR payload")
    expect(page.locator(".parking-ticket h2")).to_have_text("DEMO-001")
    # Feed the actual rendered ticket through the browser camera decoder.
    page.evaluate("""async () => {
      const source=document.querySelector('.ticket-qr');
      const clone=source.cloneNode(true);
      clone.setAttribute('width','420');clone.setAttribute('height','420');
      const image=new Image();
      image.src='data:image/svg+xml,'+encodeURIComponent(new XMLSerializer().serializeToString(clone));
      await image.decode();
      const canvas=document.createElement("canvas");canvas.width=canvas.height=420;
      const ctx=canvas.getContext("2d");
      window.testFeed=canvas.captureStream(5);
      window.testLoop=setInterval(()=>ctx.drawImage(image,0,0),100);
      navigator.mediaDevices.getUserMedia=async()=>window.testFeed;
    }""")
    page.locator("#checkout select").select_option("")
    click("Scan ticket QR")
    expect(page.locator(".parking-ticket h2")).to_have_text("DEMO-001")
    assert page.evaluate("clearInterval(window.testLoop);window.testFeed.getTracks()[0].readyState==='ended'")
    page.emulate_media(media="print")
    expect(page.locator(".ticket-qr")).to_be_visible()
    expect(page.locator("aside")).to_be_hidden()
    page.emulate_media(media="screen")
    click("Calculate fee")
    click("Record demo cash")
    click("Confirm demo exit")
    expect(page.locator(".parking-ticket")).to_contain_text("Closed")
    click("Data Vault")
    click("Prepare demo backup")
    manifest = save("Manifest JSON")
    data = save("Sessions JSONL")
    click("Operations")
    click("Reset demo records")
    click("Confirm demo reset")
    page.reload(wait_until="networkidle")
    expect(page.locator(".bay.free")).to_have_count(12)
    click("Data Vault")
    page.get_by_label("Manifest JSON").set_input_files(manifest)
    page.get_by_label("Sessions JSONL").set_input_files(data)
    click("Validate backup")
    page.get_by_label("Type RESTORE DEMO").fill("RESTORE DEMO")
    click("Restore into empty demo")
    expect(page.get_by_text("Demo snapshot restored to this tab.")).to_be_visible()
    click("Overview")
    expect(page.locator(".bay.occupied")).to_have_count(8)
    click("Switch to light theme")
    for width in [360, 390, 768, 1050, 1350]:
        page.set_viewport_size({"width":width,"height":850})
        for name in ["Operations","Reports","Data Vault","Settings","Access","Devices","Evidence","Overview"]:
            click(name)
            page.wait_for_timeout(75)
            fits()
    assert not errors, errors
    browser.close()
    print("Passed demo checkout, QR roundtrip, camera stop, print layout, restore and responsive navigation")
