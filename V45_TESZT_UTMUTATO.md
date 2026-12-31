# V45 – Értesítések, TESZT
A develop ág Cloudflare Pages projektjéhez külön KV szükséges:
1. Cloudflare Workers & Pages / KV: létrehozás: fufavirag-notices-test.
2. Csak a fufavirag-test Pages projekt Settings / Bindings / Add / KV namespace: FFV_NOTICE_TEST -> fufavirag-notices-test. A projekt develop-ot kiszolgáló környezetében. Újratelepítés szükséges.
3. https://fufavirag-test.pages.dev/api/notice : 200, {"notice":null} az első mentés előtt.
4. https://fufavirag-test.pages.dev/termekkezelo/ : Értesítések. Bejelentkezés a meglévő OAuth kapcsolattal, első körben csak S-Bence (GitHub ID 178099783, push joggal) menthet.
5. Ellenőrzés: egyedi tesztszöveg mentése, főoldal és kategóriák frissítése, kikapcsolás, majd eredeti állapot visszaállítása. KV terjedése más helyszíneken egy perc vagy több; nyitott lap 2 percenként kér új adatot, éjfélkor külön vált.
A KV nem érinti a termékeket és nem indít GitHub commitot mentéskor. A V44 sáv működik API hiba esetén, az aktuális lapon az utolsó sikeres távoli érték megmarad. Az éles main és OAuth worker változatlan. Az élesítéshez külön production Worker és KV szükséges, mert az éles webhely GitHub Pages; a teszt Pages Function nem fut ott.
