# Kobka: Čistá duše — verze 11

## Spuštění
Stáhni ZIP nové větve, rozbal celý obsah do nové složky a otevři `index.html`.
Složku `assets` nech vedle HTML souboru. Diagnostika F2 očekává VERZE 11 a 82/82 obrázků.
Verze 10 zůstává stabilní na hlavní větvi do schválení v11.

## Co otestovat
- Muž i žena: klidový postoj používá jeden neměnný snímek; svit lucerny je samostatný efekt.
- Původní čtyři typy výzbroje a nové tři: luk, kuše, magická hůl. Všechny lze použít u obou pohlaví.
- Nepřátelé: 36 nově překreslených a zarovnaných snímků (kostlivec, ghúl, netopýr; chůze/let a útok) + 18 samostatných snímků pádu po smrti, s tělem na podlaze a pozvolným zmizením.
- Peníze: jediná malá mince o velikosti 7 × 6 herních pixelů, počet zlata zůstává beze změny. Lektvar původní z v10.
- Nové 36snímkové tělové sprity pro chůzi, střelbu, kotoul, zásah a pád. Při kotoulu je zbraň schovaná, při smrti se zobrazí pád před výsledkem.
- Zvedni kořist z nepřátel a otevři výbavu. Předměty mění výzbroj, grafické vrstvy a vybrané statistiky. Každý hráč může začít s železnou přilbou nebo bez ní. Další kusy padají z nepřátel, především z elit.
- Střely mají cestu, dosah a kolizi s hranicí kobky. Hůl má základní magickou střelu, duševní výboj a léčbu.
- Limity z v10 zůstaly, redukce škod z vybavení max. 13 procentních bodů navíc, normálně max. 43 % celkem.
- Hůl: 60 many, 4 za sekundu; léčení 18 HP za 28 many, max. 2× za vlnu v boji, 12 s cooldown. Q výboj 22 many a 6 s cooldown.
- Štít: Q samostatný úder, odrazí a krátce omráčí nejvýše tři nepřátele před postavou; 4,5 s cooldown.

## Ovládání
| Klávesa | Funkce |
|---|---|
| WASD / šipky / drž myš | Pohyb |
| Automaticky | Základní útok na nepřátele v dosahu |
| Mezerník | Držení štítu (meč/sekerka + štít) |
| Shift | Bojový kotoul |
| X | Krátký úskok, stejná doba obnovy jako kotoul |
| Q | Úder štítem nebo výboj magické hole |
| E | Léčení s magickou holí |
| I | Výbava, během otevření hra stojí |
| Esc | Pauza / zavření výbavy |
| Enter | Další vlna |
| 1–3 | Výběr při level-up |
| F2 | Diagnostika |

## Grafická architektura
`assets/kobka_v11/enemies.png`: 6 × 6 polí, 64 × 64 px; po řádcích útok a pohyb kostlivce, ghúla, netopýra.
`heroes.png`: 6 × 6 polí, 64 × 64 px; muž/chůze, střelba, zvláštní pózy; žena stejně.
`equipment.png`: samostatné pixelové vrstvy přileb, zbroje, luku, kuše, hole, mince, štítu, meče a sekery.
`cape_layers.png`: alfa vrstvy plášťů pro přebarvení na skutečných tvarech existujících animací.
`anchors.js`: polohy vrstev vybavení po jednotlivých snímcích.
`expansion.js`: inventář, nové zbraně, schopnosti, vrstvy vybavení.

Původní detailní animace čtyř zbraní zblízka nejsou rozloženy na jednotlivé části těla. V11 používá odzkoušené sprity v10 a nově kreslené tělové pózy, nezávislé grafické vrstvy přileb, doplňkových plátů, plášťů a střelných zbraní. Pláště mají zatím různé barvy, nikoli samostatné nové střihy. Stagger/kotoul/pád sdílejí tělovou animaci pro všechny typy zbraní. Loot je v rámci aktuální výpravy a při nové výpravě se resetuje; není zatím implementována trvalá postava ani komplexní náhodná kvalita předmětů.

`enemy_death.png`: 6 × 3 polí, 64 × 64 px; samostatný pád kostlivce, ghúla a netopýra.

## Ověření
Automatické testy JS v lokálním Canvas prostředí: 82/82 PNG, 576 průchozích polí mapy, všechny průchody a spawn body, 14 zbraňových kombinací, stabilní útoky, sběr kořisti, inventář, jednotlivé projektily, kolize se zdí, schopnosti a cooldowny, omráčení, úskok, kotoul a smrt. Vykreslené náhledy zkontrolovány. Dlouhodobé vyvážení a chování v reálném prohlížeči čeká na herní test.
