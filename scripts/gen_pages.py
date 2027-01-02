# Writes index.html for /holidays/ (English) and ../brueckentage/index.html (German) from one template.
# Run from the folder that holds both repos side by side: python3 holidays/scripts/gen_pages.py
T = {
 'en': dict(path='/holidays/', title='Holidays 2027: plan long weekends with less leave · a bit of alles',
   desc='Free long weekend planner: public holidays for 25 countries across Europe, North America, Asia, the Middle East and Oceania, plus the best days to take off for the most time off.',
   h1='Holidays 2027', sub='Plan long weekends with less leave', other='de'),
 'de': dict(path='/brueckentage/', title='Brückentage 2027: mit wenig Urlaub viel frei · a bit of alles',
   desc='Kostenloser Brückentage-Planer: alle Feiertage 2027 für dein Bundesland (und 24 weitere Länder) und die besten Tage für deinen Urlaub, um möglichst viele freie Tage zu bekommen.',
   h1='Brückentage 2027', sub='Mit wenig Urlaub möglichst viel frei', other='en'),
}
def page(l):
    t = T[l]
    en_cur = ' aria-current="true"' if l=='en' else ''
    de_cur = ' aria-current="true"' if l=='de' else ''
    return f'''<!doctype html>
<html lang="{l}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{t['title']}</title>
  <meta name="description" content="{t['desc']}">
  <link rel="canonical" href="https://abitofalles.com{t['path']}">
  <link rel="alternate" hreflang="en" href="https://abitofalles.com/holidays/">
  <link rel="alternate" hreflang="de" href="https://abitofalles.com/brueckentage/">
  <link rel="alternate" hreflang="x-default" href="https://abitofalles.com/holidays/">
  <meta name="theme-color" content="#fbf4e6">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/icon-32.png">
  <link rel="apple-touch-icon" href="/assets/icon-180.png">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://abitofalles.com{t['path']}">
  <meta property="og:title" content="{t['h1']}">
  <meta property="og:description" content="{t['sub']}">
  <meta property="og:image" content="https://abitofalles.com/assets/og.jpg">
  <link rel="preload" href="/fonts/pacifico-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/css/fonts.css">
  <link rel="stylesheet" href="/holidays/css/app.css">
  <script data-goatcounter="https://abitofalles.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>
  <script defer src="https://cloud.umami.is/script.js" data-website-id="abd8c523-556a-48eb-8044-1c32606c2705" data-domains="abitofalles.com" data-exclude-search="true"></script>
  <script type="module" src="/holidays/js/app.js"></script>
</head>
<body>
  <div class="wrap">
    <header class="top">
      <a class="home" href="/"><img src="/assets/logo.webp" width="40" height="40" alt=""><span>a bit of alles</span></a>
      <nav class="lang" aria-label="Language">
        <a href="/holidays/" data-lang-link="en" lang="en" hreflang="en"{en_cur}>EN</a>
        <a href="/brueckentage/" data-lang-link="de" lang="de" hreflang="de"{de_cur}>DE</a>
      </nav>
    </header>

    <main>
      <h1 id="title">{t['h1']}</h1>
      <p class="subtitle" data-t="subtitle">{t['sub']}</p>

      <section class="controls" aria-label="Settings">
        <div class="field"><label for="country" data-t="country"></label><select id="country"></select></div>
        <div class="field"><label for="state" data-t="state"></label><select id="state"></select></div>
        <div class="field"><label for="year" data-t="year"></label><select id="year"></select></div>
        <div class="field">
          <label for="budget" data-t="budget"></label>
          <input id="budget" type="number" min="0" max="60" step="1" inputmode="numeric" aria-describedby="budget-error">
          <p id="budget-error" class="error" aria-live="polite"></p>
        </div>
        <div class="field weekend-field">
          <span class="label" id="weekend-label" data-t="weekend"></span>
          <div class="chips" id="weekend" role="group" aria-labelledby="weekend-label"></div>
          <p class="hint" data-t="weekendHint"></p>
        </div>
      </section>

      <p id="status" class="status" aria-live="polite"></p>

      <section class="plan" aria-live="polite" aria-atomic="true">
        <div>
          <h2 data-t="planTitle"></h2>
          <p id="plan-text"></p>
          <p id="plan-left" class="left"></p>
        </div>
        <div class="actions">
          <button type="button" class="btn" id="calendar-all" data-t="calendarAll"></button>
          <button type="button" class="btn ghost" id="share" data-t="share"></button>
          <span id="share-status" class="status" aria-live="polite"></span>
        </div>
      </section>

      <h2 data-t="dealsTitle"></h2>
      <div class="legend" aria-hidden="true"><span class="l-holiday" data-t="legendHoliday"></span><span class="l-leave" data-t="legendLeave"></span><span class="l-weekend" data-t="legendWeekend"></span></div>
      <div id="deals" class="deals"></div>

      <section id="free-section">
        <h2 data-t="freeTitle"></h2>
        <ul id="free" class="free"></ul>
      </section>

      <section>
        <h2 id="holidays-title"></h2>
        <p class="hint" data-t="holidaysHint"></p>
        <ul id="holiday-list" class="holiday-list" style="margin-top:10px"></ul>
        <div id="country-note" class="country-note" hidden></div>
        <form id="add-form" class="add" novalidate>
          <div class="field"><label for="add-date" data-t="addDay"></label><input id="add-date" type="date" aria-describedby="add-error"></div>
          <div class="field"><label for="add-name" data-t="addName"></label><input id="add-name" type="text" maxlength="40"></div>
          <button type="submit" class="btn" data-t="add"></button>
          <p id="add-error" class="error" aria-live="polite"></p>
        </form>
        <p class="note" data-t="note"></p>
      </section>
    </main>

    <footer>
      <nav aria-label="Footer"><a href="/impressum.html">Impressum</a><a href="/datenschutz.html">Datenschutz</a></nav>
      <p data-t="dataCredit"></p>
      <p>Made by <a href="/">a bit of alles</a> · © 2026</p>
    </footer>
  </div>
  <noscript><p style="text-align:center">JavaScript is needed for this planner.</p></noscript>
</body>
</html>
'''
open('holidays/index.html','w').write(page('en'))
open('brueckentage/index.html','w').write(page('de'))
