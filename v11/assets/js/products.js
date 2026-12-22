/* Товари, розділи й ціни. Це єдине місце, де їх треба міняти: головна, каталог,
   сторінки товарів, запит і кабінет читають дані звідси.

   Поля товару:
     id, n (назва), b (виробник), c (розділ), s (підрозділ), img і alt (файли з assets/img без розширення),
     k (короткий рядок під назвою), pr (ціна в гривнях), u (одиниця, за яку вказана ціна),
     fr: 1 (ціна «від»), a (площа однієї плити, м²), pk (скільки штук або м² в упаковці),
     mn (мінімальне замовлення), v і vl (група розмірів і підпис варіанта),
     aw, fire, ral (для фільтрів).
   Немає pr або pr: null, отже на сайті буде «Ціна за запитом».

   Після змін запустіть: node tools/build-pages.mjs */
(function () {
var D = {};
D.cats = [
  {"id": 506, "n": "Плити для стелі", "full": "Плити для підвісної стелі", "subs": [{"id": 613, "n": "Плити Armstrong і ANTARIS"}, {"id": 614, "n": "Скловолокно Ecophon"}, {"id": 615, "n": "Перфорований гіпсокартон"}]},
  {"id": 507, "n": "Підвісні системи", "full": "Підвісні системи й кріплення", "subs": [{"id": 616, "n": "DONN і Javelin"}, {"id": 617, "n": "KRAFT Nova"}, {"id": 618, "n": "KRAFT Fortis"}, {"id": 619, "n": "Підвіси й кріплення"}]},
  {"id": 501, "n": "Грильято", "full": "Грильято", "subs": [{"id": 601, "n": "Класичне грильято"}, {"id": 602, "n": "Грильято GLK"}, {"id": 603, "n": "Грильято «жалюзі»"}]},
  {"id": 502, "n": "Рейкові стелі", "full": "Рейкові стелі", "subs": [{"id": 604, "n": "Кубоподібна рейка"}, {"id": 605, "n": "Пластинчаста рейка"}, {"id": 606, "n": "Траверси"}]},
  {"id": 503, "n": "Сітчасті стелі", "full": "Сітчасті стелі KRAFT Mesh", "subs": [{"id": 607, "n": "Сітчасті плити"}, {"id": 608, "n": "Акустичне полотно"}]},
  {"id": 505, "n": "Акустичні панелі", "full": "Акустичні панелі", "subs": [{"id": 610, "n": "Панелі з деревної вовни"}, {"id": 611, "n": "Негорючі панелі A2"}, {"id": 612, "n": "Бафли та дизайнерські рішення"}, {"id": 624, "n": "Акустичні острови"}, {"id": 625, "n": "Текстильні й PET-панелі"}]},
  {"id": 508, "n": "Звукоізоляція", "full": "Звукоізоляція стін, підлоги й обладнання", "subs": [{"id": 620, "n": "Стіни й стеля"}, {"id": 621, "n": "Підлога"}, {"id": 622, "n": "Віброізоляція й підвіси"}, {"id": 623, "n": "Ущільнення й аксесуари"}]},
  {"id": 504, "n": "Освітлення", "full": "Освітлення", "subs": [{"id": 609, "n": "Світлодіодні профілі"}]}
];
D.desc = {"501": "Відкрита ґратка з оцинкованої сталі: ховає комунікації й лишає до них доступ. Будь-який колір RAL.", "502": "Кубоподібна й пластинчаста рейка KRAFT і траверси до неї, зокрема гнучка для стелі хвилею.", "503": "Касети з розтягнутої металевої сітки KRAFT Mesh під профіль T24, T15 або на прихованому кріпленні, і острови.", "504": "Світлодіодний профіль, що стає в лінію рейки KRAFT³.", "505": "Деревна вовна HERADESIGN, острови Ecophon, текстильні й PET-панелі. Знімають відлуння в залах, офісах і ресторанах.", "601": "", "602": "Касета 600 × 600 на профілі 15 або 10 мм.", "603": "Ламелі під кутом: стеля здається суцільною знизу і відкритою збоку.", "604": "Рейка 35 і 88 мм завширшки, висота до 105 мм.", "605": "Пластина 100–105 мм з Z- або L-вигином.", "606": "Несуча траверса під рейку, пряма або гнучка.", "607": "Сітчасті касети й острови KRAFT Mesh.", "608": "Акустичне полотно SOUNDTEX® під сітку.", "609": "", "610": "Панелі з деревної вовни з різною товщиною волокна.", "611": "Негорючі панелі класу A2-s1, d0.", "612": "Бафли й дизайнерські форми HERADESIGN.", "506": "Мінеральні плити Armstrong і ANTARIS, скловолокно Ecophon та перфорований гіпсокартон. Ціна за квадратний метр.", "507": "Профілі DONN і KRAFT, тяги, пружини та кріплення. Ціна за штуку, пачку або квадратний метр каркаса.", "508": "Вата, панелі й мати Isophon та Isover, віброізоляційні підвіси, стрічки й підрозетники.", "613": "Мінеральне волокно, 12–15 мм, кромка Board або Tegular.", "614": "Клас звукопоглинання A, товщина 15 мм.", "615": "Суцільна акустична стеля під фарбування.", "616": "Полиця 24 мм, оцинкована сталь, RAL 9003.", "617": "Українська система з полицею 24 мм.", "618": "Вузька полиця 15 мм для тонкої сітки.", "619": "Тяги, пружини, дюбелі й шурупи для монтажу каркаса.", "620": "Панелі та вата для стін, перегородок і стель.", "621": "Мати й підкладки під стяжку та ламінат.", "622": "Кріплення з еластомером і опори під обладнання.", "623": "Стрічки, герметик, мембрана, підрозетники й саморізи.", "624": "Вільно висять під стелею, поглинають звук обома боками.", "625": "Плити з вторинного текстилю й PET-волокна."};
D.info = {"501": "Осередок від 50 до 200 мм. Порахуємо касети, профілі й підвіси за вашим планом.", "504": "Підкажемо довжини профілю й живлення та порахуємо їх разом зі стелею.", "502": "Рейку, траверси й підвіси рахуємо комплектом під вашу площу.", "503": "Касети й профілі KRAFT Mesh рахуємо під вашу сітку стелі.", "505": "Підкажемо, скільки панелей потрібно, щоб зняти відлуння в залі.", "506": "Порахуємо плити, профілі й підвіси за вашим планом і додамо запас на підрізку.", "507": "Надішліть розміри приміщення, і менеджер порахує профілі, кутик та підвіси поштучно.", "508": "Опишіть, що саме чути, і менеджер підбере склад стіни, стелі чи підлоги."};
D.tile = {"501": "9464aafbaab5a4a1ce6e8880a9f79dc0", "502": "9ab67700a7cd0ce780002a72d8608214", "503": "8d512f720546374bea1014916619936f", "504": "9af718a011caf23a6732528021158fc2", "505": "18058561fa0c375999f54fb0cca6ec3e", "506": "p-trento-m", "507": "p-nova-36", "508": "p-stropmax-m"};
D.products = [
  // Плити для стелі
  {id: 1027, n: "Armstrong Trento 600 × 600", b: "ARMSTRONG", c: 506, s: 613, img: "p-trento-m", k: "13 мм · кромка Board · αw 0,55", pr: 355.4, u: "м²", alt: "p-trento", a: 0.36, aw: "0,55", fire: "A2"},
  {id: 1028, n: "Armstrong Filigran 600 × 600", b: "ARMSTRONG", c: 506, s: 613, img: "p-filigran-m", k: "13 мм · кромка Board · αw 0,55", pr: 355.4, u: "м²", alt: "p-filigran", a: 0.36, aw: "0,55", fire: "A2"},
  {id: 1029, n: "Armstrong Retail 600 × 600", b: "ARMSTRONG", c: 506, s: 613, img: "p-retail-600-m", k: "12 мм · кромка Board · αw 0,15", pr: 355.4, u: "м²", alt: "p-retail-600", v: "retail", vl: "600 × 600 мм", a: 0.36, aw: "0,15", fire: "A2"},
  {id: 1030, n: "Armstrong Retail 1200 × 600", b: "ARMSTRONG", c: 506, s: 613, img: "p-retail-1200-m", k: "12 мм · кромка Board · αw 0,15", pr: 362.3, u: "м²", alt: "p-retail-1200", v: "retail", vl: "1200 × 600 мм", a: 0.72, aw: "0,15", fire: "A2"},
  {id: 1031, n: "Armstrong Orbit 600 × 600", b: "ARMSTRONG", c: 506, s: 613, img: "p-orbit-600-m", k: "12 мм · кромка Board · αw 0,20", pr: 410.6, u: "м²", alt: "p-orbit-600", v: "orbit", vl: "600 × 600 мм", a: 0.36, aw: "0,20", fire: "B"},
  {id: 1032, n: "Armstrong Orbit 1200 × 600", b: "ARMSTRONG", c: 506, s: 613, img: "p-orbit-1200-m", k: "12 мм · кромка Board · αw 0,20", pr: 417.5, u: "м²", alt: "p-orbit-1200", v: "orbit", vl: "1200 × 600 мм", a: 0.72, aw: "0,20", fire: "B"},
  {id: 1033, n: "Armstrong Sahara 600 × 600", b: "ARMSTRONG", c: 506, s: 613, img: "p-sahara-m", k: "15 мм · кромка Tegular · αw 0,60", pr: 724.5, u: "м²", alt: "p-sahara", a: 0.36, aw: "0,60", fire: "A2"},
  {id: 1034, n: "Armstrong Feinstratos 1200 × 600", b: "ARMSTRONG", c: 506, s: 613, img: "p-feinstratos-m", k: "15 мм · кромка Tegular · αw 0,20", pr: 724.5, u: "м²", alt: "p-feinstratos", a: 0.72, aw: "0,20", fire: "A2"},
  {id: 1035, n: "ANTARIS tegular 15, 1200 × 600", b: "KNAUF", c: 506, s: 613, img: "p-antaris-m", k: "15 мм · кромка tegular · біла гладка", pr: 1110, u: "м²", alt: "p-antaris", a: 0.72},
  {id: 1036, n: "Ecophon Opta A T15/T24 600 × 600", b: "ECOPHON", c: 506, s: 614, img: "p-opta-a-600-m", k: "15 мм · кромка A · T15 або T24", pr: 767, u: "м²", alt: "p-opta-a-600", v: "opta", vl: "Кромка A, T15/T24, 600 × 600", a: 0.36, pk: 14.4, fire: "A2"},
  {id: 1037, n: "Ecophon Opta A T15/T24 1200 × 600", b: "ECOPHON", c: 506, s: 614, img: "p-opta-a-1200-m", k: "15 мм · кромка A · T15 або T24", pr: 767, u: "м²", alt: "p-opta-a-1200", v: "opta", vl: "Кромка A, T15/T24, 1200 × 600", a: 0.72, pk: 14.4, fire: "A2"},
  {id: 1038, n: "Ecophon Opta E T15 600 × 600", b: "ECOPHON", c: 506, s: 614, img: "p-opta-e-600-m", k: "15 мм · кромка E · T15", pr: 1079, u: "м²", alt: "p-opta-e-600", v: "opta", vl: "Кромка E, T15, 600 × 600", a: 0.36, pk: 9.36, fire: "A2"},
  {id: 1039, n: "Ecophon Opta E T24 600 × 600", b: "ECOPHON", c: 506, s: 614, img: "p-opta-e-600-m", k: "15 мм · кромка E · T24", pr: 1079, u: "м²", alt: "p-opta-e-600", v: "opta", vl: "Кромка E, T24, 600 × 600", a: 0.36, pk: 9.36, fire: "A2"},
  {id: 1040, n: "Ecophon Opta E T24 1200 × 600", b: "ECOPHON", c: 506, s: 614, img: "p-opta-e-1200-m", k: "15 мм · кромка E · T24", pr: 1079, u: "м²", alt: "p-opta-e-1200", v: "opta", vl: "Кромка E, T24, 1200 × 600", a: 0.72, pk: 11.52, fire: "A2"},
  {id: 1041, n: "Ecophon Opta E T15 1200 × 600", b: "ECOPHON", c: 506, s: 614, img: "p-opta-e-1200-m", k: "15 мм · кромка E · T15", pr: 1079, u: "м²", alt: "p-opta-e-1200", v: "opta", vl: "Кромка E, T15, 1200 × 600", a: 0.72, pk: 11.2, fire: "A2"},
  {id: 1042, n: "Gyptone / Rigitone, перфорований гіпсокартон", b: "RIGIPS", c: 506, s: 615, img: "p-gyptone-m", k: "Кругла, квадратна або хаотична перфорація · αw 0,75", pr: 1440, u: "м²", alt: "p-gyptone", aw: "0,75", ral: 1},
  // Підвісні системи
  {id: 1043, n: "DONN DX 24 основний, 3,7 м", b: "DONN", c: 507, s: 616, img: "p-donn-37", k: "Т-профіль 24 × 38 мм · 3700 мм · 20 шт в упаковці", pr: 252.1, u: "шт", v: "donn", vl: "Основний 3,7 м", pk: 20},
  {id: 1044, n: "DONN DX 24 поперечний, 1,2 м", b: "DONN", c: 507, s: 616, img: "p-donn-12", k: "Т-профіль 24 × 32 мм · 1200 мм · 60 шт в упаковці", pr: 79.6, u: "шт", v: "donn", vl: "Поперечний 1,2 м", pk: 60},
  {id: 1045, n: "DONN DX 24 поперечний, 0,6 м", b: "DONN", c: 507, s: 616, img: "p-donn-06", k: "Т-профіль 24 × 25 мм · 600 мм · 60 шт в упаковці", pr: 39.8, u: "шт", v: "donn", vl: "Поперечний 0,6 м", pk: 60},
  {id: 1046, n: "DONN пристінний кутик, 3 м", b: "DONN", c: 507, s: 616, img: "p-donn-l", k: "L-профіль · 3000 мм · 25 шт в упаковці", pr: 169.5, u: "шт", v: "donn", vl: "Пристінний 3 м", pk: 25},
  {id: 1047, n: "Armstrong Javelin, підвісна система", b: "ARMSTRONG", c: 507, s: 616, img: "p-javelin", k: "Комплект каркаса · ціна за м² стелі", pr: 295.36, u: "м²", sys: 1},
  {id: 1048, n: "KRAFT Nova T24 основний, 3,6 м", b: "KRAFT", c: 507, s: 617, img: "p-nova-36", k: "Т-профіль 24 × 38 мм · 3600 мм", pr: 114.3, u: "шт", v: "nova", vl: "Основний 3,6 м"},
  {id: 1049, n: "KRAFT Nova T24 поперечний, 1,2 м", b: "KRAFT", c: 507, s: 617, img: "p-nova-12", k: "Т-профіль 24 мм · 1200 мм", pr: 35.7, u: "шт", v: "nova", vl: "Поперечний 1,2 м"},
  {id: 1050, n: "KRAFT Nova T24 поперечний, 0,6 м", b: "KRAFT", c: 507, s: 617, img: "p-nova-06", k: "Т-профіль 24 мм · 600 мм", pr: 17.8, u: "шт", v: "nova", vl: "Поперечний 0,6 м"},
  {id: 1051, n: "KRAFT Nova пристінний кутик, 3 м", b: "KRAFT", c: 507, s: 617, img: "p-nova-l", k: "L-профіль · 3000 мм", pr: 65.2, u: "шт", v: "nova", vl: "Пристінний 3 м"},
  {id: 1052, n: "KRAFT Nova, підвісна система", b: "KRAFT", c: 507, s: 617, img: "p-nova", k: "Комплект каркаса · ціна за м² стелі", pr: 122.05, u: "м²", sys: 1},
  {id: 1053, n: "KRAFT Fortis GLK T15 основний, 3600 мм", b: "KRAFT", c: 507, s: 618, img: "p-fortis-36", k: "Т-профіль 15 × 38 мм · 3600 мм · RAL 9003", pr: 182.2, u: "шт", v: "fortis", vl: "Основний 3600 мм"},
  {id: 1054, n: "KRAFT Fortis GLK T15 поперечний, 1200 мм", b: "KRAFT", c: 507, s: 618, img: "p-fortis-12", k: "Т-профіль 15 мм · 1200 мм · RAL 9003", pr: 61.4, u: "шт", v: "fortis", vl: "Поперечний 1200 мм"},
  {id: 1055, n: "KRAFT Fortis GLK T15 поперечний, 600 мм", b: "KRAFT", c: 507, s: 618, img: "p-fortis-06", k: "Т-профіль 15 мм · 600 мм · RAL 9003", pr: 30.7, u: "шт", v: "fortis", vl: "Поперечний 600 мм"},
  {id: 1056, n: "KRAFT Fortis пристінний L, 3000 мм", b: "KRAFT", c: 507, s: 618, img: "p-fortis-l", k: "L-профіль 24 × 19 мм · RAL 9003", pr: 100.9, u: "шт", v: "fortis", vl: "Пристінний L"},
  {id: 1057, n: "KRAFT Fortis пристінний W, 3000 мм", b: "KRAFT", c: 507, s: 618, img: "p-fortis-w", k: "W-профіль 24 × 19 мм · RAL 9003", pr: 178.7, u: "шт", v: "fortis", vl: "Пристінний W"},
  {id: 1058, n: "Підвіс-тяга 1000 мм", b: "", c: 507, s: 619, img: "p-rod-1000", k: "Сталевий дріт · 1000 мм", pr: 14.0, u: "шт", v: "rod", vl: "1000 мм"},
  {id: 1059, n: "Підвіс-тяга 500 мм", b: "", c: 507, s: 619, img: "p-rod-500", k: "Сталевий дріт · 500 мм", pr: 7.0, u: "шт", v: "rod", vl: "500 мм"},
  {id: 1060, n: "Підвіс-тяга 250 мм", b: "", c: 507, s: 619, img: "p-rod-250", k: "Сталевий дріт · 250 мм", pr: 3.5, u: "шт", v: "rod", vl: "250 мм"},
  {id: 1061, n: "Підвіс-тяга 125 мм", b: "", c: 507, s: 619, img: "p-rod-125", k: "Сталевий дріт · 125 мм", pr: 1.8, u: "шт", v: "rod", vl: "125 мм"},
  {id: 1062, n: "Пружина для підвісу", b: "", c: 507, s: 619, img: "p-spring", k: "Зʼєднує дві тяги, регулює висоту", pr: 10.5, u: "шт"},
  {id: 1063, n: "Підвіс для грильято", b: "", c: 507, s: 619, img: "p-gr-hanger", k: "Тримає ґратку за профіль", pr: 15.8, u: "шт"},
  {id: 1064, n: "Баєрбах, упаковка", b: "", c: 507, s: 619, img: "p-pack", k: "Кріплення для каркаса · ціна за упаковку", pr: 325.0, u: "уп."},
  {id: 1065, n: "Дюбель 6 × 40, упаковка 100 шт", b: "", c: 507, s: 619, img: "p-dowel-100", k: "6 × 40 мм · 100 шт", pr: 78.0, u: "уп.", v: "dow", vl: "100 шт"},
  {id: 1066, n: "Дюбель 6 × 40, Польща, упаковка 200 шт", b: "", c: 507, s: 619, img: "p-dowel-200", k: "6 × 40 мм · 200 шт · Польща", pr: 156.0, u: "уп.", v: "dow", vl: "200 шт, Польща"},
  {id: 1067, n: "Шуруп 25 мм, упаковка", b: "", c: 507, s: 619, img: "p-screw-25", k: "25 мм · ціна за упаковку", pr: 390.0, u: "уп.", v: "scr", vl: "25 мм"},
  {id: 1068, n: "Шуруп 35 мм, упаковка", b: "", c: 507, s: 619, img: "p-screw-35", k: "35 мм · ціна за упаковку", pr: 520.0, u: "уп.", v: "scr", vl: "35 мм"},
  // Грильято
  {id: 1001, n: "Грильято класичне KRAFT", b: "KRAFT", c: 501, s: 601, img: "41d53373a4f5e52f2da8c624ff35a6a6", k: "Профіль 9 мм · осередок 50–200 мм", alt: "9464aafbaab5a4a1ce6e8880a9f79dc0", cut: 1, fire: "A1", ral: 1},
  {id: 1002, n: "Грильято GLK 15/15", b: "KRAFT", c: 501, s: 602, img: "e716465c84bef14bfbdce0fdec8a10f0", k: "Профіль 15 мм · касета 600 × 600", alt: "16f08d3ee135f6bc3141138cff2309c4", cut: 1, fire: "A1", ral: 1},
  {id: 1003, n: "Грильято GLK 15/10", b: "KRAFT", c: 501, s: 602, img: "f722995ef84da425ffb2fe76283138ad", k: "Профіль 10 мм · без обрамлення", alt: "16f08d3ee135f6bc3141138cff2309c4", cut: 1, fire: "A1", ral: 1},
  {id: 1004, n: "Грильято GLK «жалюзі»", b: "KRAFT", c: 501, s: 603, img: "d4f88bc58e6a8e4354a4630d510b07a8", k: "Осередок 50–100 × 300 мм", alt: "53af5da15a26b4482be241ce7316c25e", fire: "A1", ral: 1},
  // Рейкові стелі
  {id: 1005, n: "Кубоподібна рейка KRAFT³ 35 мм", b: "KRAFT", c: 502, s: 604, img: "da645a03d4dcf3a093408d7c594c6dba", k: "Ширина 35 мм · висота 35–105 мм", alt: "bca4e00cdda780dfa097278ad2b10fe1", fire: "A1", ral: 1},
  {id: 1006, n: "Кубоподібна рейка KRAFT³ 88 мм", b: "KRAFT", c: 502, s: 604, img: "2286489f7345256849adf3b21b1d2c78", k: "Ширина 88 мм · висота 35–80 мм", alt: "9ab67700a7cd0ce780002a72d8608214", fire: "A1", ral: 1},
  {id: 1007, n: "Пластинчаста рейка KRAFT, Z-вигин", b: "KRAFT", c: 502, s: 605, img: "988c765fc2c328ed11ca03d5ecab51ca", k: "Пластина 105 мм · Z-вигин", alt: "982541ac5d6ccbdb5828bef3b323440b", ral: 1},
  {id: 1008, n: "Пластинчаста рейка KRAFT, L-вигин", b: "KRAFT", c: 502, s: 605, img: "c4ebae38cc6aa9d31bf6e8c87e4dc3ba", k: "Пластина 100 мм · L-вигин", alt: "982541ac5d6ccbdb5828bef3b323440b", cut: 1, ral: 1},
  {id: 1009, n: "Універсальна траверса KRAFT", b: "KRAFT", c: 502, s: 606, img: "e8d587744f6e773c056775f5215cca90", k: "Крок замків 52 мм · довжина 3900 мм", alt: "988c765fc2c328ed11ca03d5ecab51ca", cut: 1},
  {id: 1010, n: "Гнучка траверса KRAFT", b: "KRAFT", c: 502, s: 606, img: "3de438dfea518997515bf47be633e988", k: "Гнеться руками під криву", alt: "225e652f6366eb803a495670ac52d274"},
  // Сітчасті стелі
  {id: 1011, n: "KRAFT Mesh Lay-On T24", b: "KRAFT", c: 503, s: 607, img: "16145a68d79157b16a83fef65054a305", k: "Профіль T24 · 600 × 600, 600 × 1200", alt: "8d512f720546374bea1014916619936f", fire: "A2", ral: 1},
  {id: 1012, n: "KRAFT Mesh Lay-In T15", b: "KRAFT", c: 503, s: 607, img: "38d2fa8e0ae349ffa0f66c13ba34cc31", k: "Профіль T15 · 600 × 600, 600 × 1200", alt: "e9167158ca7a08bedabdcc99d5cc1e4a", fire: "A2", ral: 1},
  {id: 1013, n: "KRAFT Mesh Clip-In", b: "KRAFT", c: 503, s: 607, img: "95abf46eb5e017a1528475b32332398a", k: "Защіпається в траверсу", alt: "8d512f720546374bea1014916619936f", cut: 1, fire: "A2", ral: 1},
  {id: 1014, n: "KRAFT Mesh Hook Lock", b: "KRAFT", c: 503, s: 607, img: "ef57817517b663fa1add1d6451d25f8d", k: "Прихований каркас на гачках", alt: "e9167158ca7a08bedabdcc99d5cc1e4a", cut: 1, fire: "A2", ral: 1},
  {id: 1015, n: "KRAFT Mesh Cloud", b: "KRAFT", c: 503, s: 607, img: "855059d8f4ebc9088684c9b8ea0c2f86", k: "Острови під перекриттям", alt: "8d512f720546374bea1014916619936f", cut: 1, fire: "A2", ral: 1},
  {id: 1016, n: "Акустичне полотно SOUNDTEX®", b: "KRAFT", c: 503, s: 608, img: "bdacd6e90dcaaef0f3803cf0e6017e04", k: "αw 0,75 · NRC 0,80", alt: "16145a68d79157b16a83fef65054a305", cut: 1, aw: "0,75"},
  // Акустичні панелі
  {id: 1069, n: "HERADESIGN® 1200 × 600, 15 мм", b: "HERADESIGN", c: 505, s: 610, img: "p-hera-15-m", k: "Деревна вовна · 15 мм", pr: 1579, u: "м²", alt: "p-hera-15", v: "hera", vl: "15 мм", a: 0.72, ral: 1},
  {id: 1070, n: "HERADESIGN® 1200 × 600, 25 мм", b: "HERADESIGN", c: 505, s: 610, img: "p-hera-25-m", k: "Деревна вовна · 25 мм", pr: 2210, u: "м²", alt: "p-hera-25", v: "hera", vl: "25 мм", a: 0.72, ral: 1},
  {id: 1071, n: "Акустичний острів Square Lite", b: "ECOPHON", c: 505, s: 624, img: "p-isl-sq", k: "1200 × 1200 × 40 мм · αw до 1,00", pr: 6100, u: "шт", v: "isl", vl: "Квадрат 1200 × 1200", aw: "0,75–1,00", ral: 1},
  {id: 1072, n: "Акустичний острів Circle Lite 1200", b: "ECOPHON", c: 505, s: 624, img: "p-isl-c12", k: "Ø 1200 мм · 40 мм · αw до 1,00", pr: 6800, u: "шт", v: "isl", vl: "Коло 1200", aw: "0,75–1,00", ral: 1},
  {id: 1073, n: "Акустичний острів Circle Lite 800…1000", b: "ECOPHON", c: 505, s: 624, img: "p-isl-c10", k: "Ø 800–1000 мм · 40 мм · αw до 1,00", pr: 6500, u: "шт", v: "isl", vl: "Коло 800…1000", aw: "0,75–1,00", ral: 1},
  {id: 1074, n: "Isophon Fiber20", b: "ISOPHON", c: 505, s: 625, img: "p-fiber20-m", k: "660 × 990 × 20 мм · текстильне волокно", pr: 480, u: "шт", alt: "p-fiber20", a: 0.6534},
  {id: 1075, n: "Isophon Felt, PET-панель", b: "ISOPHON", c: 505, s: 625, img: "p-felt", k: "2440 × 1220 × 9 мм · понад 30 кольорів", pr: 2980, u: "м²"},
  {id: 1018, n: "HERADESIGN® Superfine", b: "HERADESIGN", c: 505, s: 610, img: "0d93bcaf8ab0fbb6bc64cda617707ae8", k: "Волокно 1 мм · товщина 15–35 мм", alt: "8d10b3298cb28aac88fb4e03a2a710cc", fire: "B", aw: "0,85"},
  {id: 1019, n: "HERADESIGN® Fine", b: "HERADESIGN", c: 505, s: 610, img: "5d77a64a2ea97cb23512881c8ff8c4f3", k: "αw 0,85 · волокно 2 мм", alt: "18058561fa0c375999f54fb0cca6ec3e", fire: "B", ral: 1, aw: "0,85"},
  {id: 1020, n: "HERADESIGN® Macro", b: "HERADESIGN", c: 505, s: 610, img: "56184e2413a7df7deb9d1e69f5272750", k: "Волокно близько 3 мм · 25 мм", alt: "8d10b3298cb28aac88fb4e03a2a710cc", fire: "B", ral: 1, aw: "0,70"},
  {id: 1021, n: "HERADESIGN® Micro", b: "HERADESIGN", c: 505, s: 610, img: "a6b7b6618542ac65e0cd76e034d1c82a", k: "Дрібнопориста поверхня · αw 0,35", alt: "8d10b3298cb28aac88fb4e03a2a710cc", fire: "B", aw: "0,35"},
  {id: 1022, n: "HERADESIGN® Plano", b: "HERADESIGN", c: 505, s: 610, img: "e5e9db5630ef84939c4d5639eb0a4de6", k: "Гладка поверхня · αw 0,30–0,40", alt: "8d10b3298cb28aac88fb4e03a2a710cc", fire: "B", aw: "0,30–0,40"},
  {id: 1023, n: "HERADESIGN® Fine A2", b: "HERADESIGN", c: 505, s: 611, img: "e38a1b66acdf26540bd8a6f281888716", k: "Негорюча, A2-s1, d0 · волокно 2 мм", alt: "8d10b3298cb28aac88fb4e03a2a710cc", fire: "A2", aw: "0,75"},
  {id: 1024, n: "HERADESIGN® Superfine A2", b: "HERADESIGN", c: 505, s: 611, img: "103d7501bbbb1c97fc906947f9f8ad7e", k: "Негорюча, A2-s1, d0 · волокно 1 мм", alt: "8d10b3298cb28aac88fb4e03a2a710cc", fire: "A2", aw: "0,85"},
  {id: 1025, n: "HERADESIGN® Baffle", b: "HERADESIGN", c: 505, s: 612, img: "f331abfa11f9fa28f4b92886fe859372", k: "Вертикальні модулі у 2 або 3 шари", alt: "075edfd39d506b81a1335652624de115"},
  {id: 1026, n: "HERADESIGN® Creative", b: "HERADESIGN", c: 505, s: 612, img: "876db60282d232b7c7eef16e64cea700", k: "Модулі й візерунки в будь-якому RAL", alt: "22a71b20aa4f866f47f91749b1c464e6", ral: 1},
  // Звукоізоляція
  {id: 1076, n: "Isophon Panel Slim", b: "ISOPHON", c: 508, s: 620, img: "p-panel-slim", k: "660 × 990 × 40 мм · +10–12 дБ", pr: 1679, u: "шт", a: 0.6534},
  {id: 1077, n: "Комплект кріплення Panel Slim, стіновий", b: "ISOPHON", c: 508, s: 620, img: "p-kit-wall", k: "Шурупи, дюбелі, шайби", pr: 78.1, u: "шт", v: "kit", vl: "Стіновий"},
  {id: 1078, n: "Комплект кріплення Panel Slim, стельовий", b: "ISOPHON", c: 508, s: 620, img: "p-kit-ceil", k: "Шурупи, дюбелі, шайби й анкери", pr: 83.6, u: "шт", v: "kit", vl: "Стельовий"},
  {id: 1079, n: "Isover Premium, 50 мм", b: "ISOVER", c: 508, s: 620, img: "p-isover-premium-m", k: "1170 × 610 × 50 мм · αw 0,85 · 11,42 м² в упаковці", pr: 346, u: "м²", alt: "p-isover-premium", a: 0.7137, pk: 11.42, aw: "0,85", fire: "НГ"},
  {id: 1080, n: "Isover StropMax, 50 мм", b: "ISOVER", c: 508, s: 620, img: "p-stropmax-m", k: "1200 × 600 × 50 мм · αw 1,00 · 8,64 м² в упаковці", pr: 895, u: "м²", alt: "p-stropmax", a: 0.72, pk: 8.64, aw: "1,00", fire: "НГ"},
  {id: 1081, n: "Isophon Fiber, 45 мм", b: "ISOPHON", c: 508, s: 620, img: "p-fiber-m", k: "1200 × 610 × 45 мм · αw 0,85 · 3,66 м² в упаковці", pr: 355, u: "м²", alt: "p-fiber", a: 0.732, pk: 3.66, aw: "0,85"},
  {id: 1082, n: "Isover Acoustic, 50 мм", b: "ISOVER", c: 508, s: 620, img: "p-isover-acoustic-m", k: "1310 × 610 × 50 мм · 15,98 м² в упаковці", pr: 245, u: "м²", alt: "p-isover-acoustic", a: 0.7991, pk: 15.98},
  {id: 1083, n: "Rigips Pro Aku, 12,5 мм", b: "RIGIPS", c: 508, s: 620, img: "p-aku-m", k: "2000 × 1200 або 2600 × 1200 мм · 12,5 мм", pr: null, u: "м²", alt: "p-aku"},
  {id: 1084, n: "Isophon Floor, 10 мм", b: "ISOPHON", c: 508, s: 621, img: "p-floor-10-m", k: "1000 × 1000 × 10 мм · −36 дБ ударного шуму", pr: 283, u: "м²", alt: "p-floor-10", v: "floor", vl: "10 мм", a: 1},
  {id: 1085, n: "Isophon Floor, 20 мм", b: "ISOPHON", c: 508, s: 621, img: "p-floor-20-m", k: "1000 × 1000 × 20 мм · −39 дБ ударного шуму", pr: 580, u: "м²", alt: "p-floor-20", v: "floor", vl: "20 мм", a: 1},
  {id: 1086, n: "Isophon Acouflex, 4 мм", b: "ISOPHON", c: 508, s: 621, img: "p-acouflex", k: "Рулонна підкладка · 4 мм · від 5000 м²", pr: 106, u: "м²", v: "aco", vl: "4 мм", mn: 5000},
  {id: 1087, n: "Isophon Acouflex+, 5 мм", b: "ISOPHON", c: 508, s: 621, img: "p-acouflex-plus", k: "Рулон 20 × 1 м · 5 мм · −31 дБ під стяжкою", pr: 151, u: "м²", v: "aco", vl: "5 мм", pk: 20},
  {id: 1088, n: "Isophon Link, віброізоляційний підвіс", b: "ISOPHON", c: 508, s: 622, img: "p-link", k: "До 25 кг на підвіс · частота < 15 Гц", pr: 215, u: "шт", v: "link", vl: "Link"},
  {id: 1089, n: "Isophon Joint, віброізоляційне кріплення", b: "ISOPHON", c: 508, s: 622, img: "p-joint", k: "Номінально 15 кг · частота < 25 Гц", pr: 110, u: "шт", v: "link", vl: "Joint"},
  {id: 1090, n: "Isophon Link Direct Plus", b: "ISOPHON", c: 508, s: 622, img: "p-direct-plus", k: "Підвіс зі шпилькою · ціна від", pr: 230, u: "шт", v: "link", vl: "Direct Plus", fr: 1},
  {id: 1091, n: "Isophon Link Techno Gap", b: "ISOPHON", c: 508, s: 622, img: "p-techno-gap", k: "У розрив шпильки M6 або M8 · до 25 кг", pr: 280, u: "шт", v: "techno", vl: "Techno Gap"},
  {id: 1092, n: "Isophon Link Techno Direct", b: "ISOPHON", c: 508, s: 622, img: "p-techno-direct", k: "Під шпильку M6 · до 25 кг", pr: 210, u: "шт", v: "techno", vl: "Techno Direct"},
  {id: 1093, n: "Isopad Pro 60/30", b: "ISOPHON", c: 508, s: 622, img: "p-isopad-30", k: "100 × 100 × 30 мм · до 60 Н/см²", pr: 285, u: "шт", v: "pad", vl: "30 мм"},
  {id: 1094, n: "Isopad Pro 60/60", b: "ISOPHON", c: 508, s: 622, img: "p-isopad-60", k: "100 × 100 × 60 мм · до 60 Н/см²", pr: 595, u: "шт", v: "pad", vl: "60 мм"},
  {id: 1095, n: "Isophon Spacer, віброшайба, 20 шт", b: "ISOPHON", c: 508, s: 622, img: "p-spacer", k: "Ø 22 × 8 мм · 20 шт в упаковці", pr: 525, u: "уп."},
  {id: 1096, n: "Isophon Filz, стрічка 50 мм", b: "ISOPHON", c: 508, s: 623, img: "p-filz-50", k: "Ширина 50 мм · рулон 15 м", pr: 552, u: "рул.", v: "filz", vl: "50 мм"},
  {id: 1097, n: "Isophon Filz, стрічка 80 мм", b: "ISOPHON", c: 508, s: 623, img: "p-filz-80", k: "Ширина 80 мм · рулон 15 м", pr: 756, u: "рул.", v: "filz", vl: "80 мм"},
  {id: 1098, n: "Isophon Filz, стрічка 100 мм", b: "ISOPHON", c: 508, s: 623, img: "p-filz-100", k: "Ширина 100 мм · рулон 15 м", pr: 888, u: "рул.", v: "filz", vl: "100 мм"},
  {id: 1099, n: "Isophon Filz, стрічка 150 мм", b: "ISOPHON", c: 508, s: 623, img: "p-filz-150", k: "Ширина 150 мм · рулон 15 м", pr: 1260, u: "рул.", v: "filz", vl: "150 мм"},
  {id: 1100, n: "Самоклейна стрічка Isophon X5", b: "ISOPHON", c: 508, s: 623, img: "p-x-5", k: "X5 · рулон 25 м × 50 мм", pr: 369, u: "рул.", v: "x", vl: "X5"},
  {id: 1101, n: "Самоклейна стрічка Isophon X7", b: "ISOPHON", c: 508, s: 623, img: "p-x-7", k: "X7 · рулон 25 м × 50 мм", pr: 491, u: "рул.", v: "x", vl: "X7"},
  {id: 1102, n: "Самоклейна стрічка Isophon X10", b: "ISOPHON", c: 508, s: 623, img: "p-x-10", k: "X10 · рулон 25 м × 50 мм", pr: 698, u: "рул.", v: "x", vl: "X10"},
  {id: 1103, n: "Isophon LB, важка мембрана", b: "ISOPHON", c: 508, s: 623, img: "p-lb", k: "1200 × 600 × 2 мм · 3,5 кг/м² · самоклейна", pr: 480, u: "шт", a: 0.72},
  {id: 1104, n: "Isophon Flex, віброакустичний герметик", b: "ISOPHON", c: 508, s: 623, img: "p-flex", k: "Туба 280 мл · від −40 до +100 °C", pr: 298, u: "шт"},
  {id: 1105, n: "Звукоізоляційний підрозетник S1", b: "ISOPHON", c: 508, s: 623, img: "p-s1", k: "Під одну розетку · 130 × 130 мм", pr: 750, u: "шт", v: "sbox", vl: "S1"},
  {id: 1106, n: "Звукоізоляційний підрозетник S2", b: "ISOPHON", c: 508, s: 623, img: "p-s2", k: "Під дві розетки", pr: 1400, u: "шт", v: "sbox", vl: "S2"},
  {id: 1107, n: "Звукоізоляційний підрозетник S3", b: "ISOPHON", c: 508, s: 623, img: "p-s3", k: "Під три розетки", pr: 2050, u: "шт", v: "sbox", vl: "S3"},
  {id: 1108, n: "Звукоізоляційний підрозетник S4", b: "ISOPHON", c: 508, s: 623, img: "p-s4", k: "Під чотири розетки", pr: 2700, u: "шт", v: "sbox", vl: "S4"},
  {id: 1109, n: "Звукоізоляційний підрозетник S5", b: "ISOPHON", c: 508, s: 623, img: "p-s5", k: "Під пʼять розеток", pr: 3350, u: "шт", v: "sbox", vl: "S5"},
  {id: 1110, n: "Саморізи Hartfix 25 мм, 1000 шт", b: "RIGIPS", c: 508, s: 623, img: "p-hf-25", k: "3,9 × 25 мм · 1000 шт", pr: 1670, u: "уп.", v: "hf", vl: "25 мм"},
  {id: 1111, n: "Саморізи Hartfix 35 мм, 1000 шт", b: "RIGIPS", c: 508, s: 623, img: "p-hf-35", k: "3,9 × 35 мм · 1000 шт", pr: 2063, u: "уп.", v: "hf", vl: "35 мм"},
  // Освітлення
  {id: 1017, n: "Світлодіодний профіль KRAFT LED", b: "KRAFT", c: 504, s: 609, img: "8b34fb365bbe35d41d638d2183516d73", k: "3217 лм · 29,3 Вт · 110 лм/Вт", alt: "9af718a011caf23a6732528021158fc2"}
];

/* ---------- спільні функції ---------- */
var byId = {}; D.products.forEach(function (p) { byId[p.id] = p; });
D.byId = byId;
D.src = function (h) { return h ? (/[\/.]/.test(h) ? h : 'assets/img/' + h + '.webp') : ''; };
/* Товари разом зі змінами, які менеджер зробив у кабінеті (вони лежать у браузері). */
D.list = function (ls) {
  var over = ls('ss8_over', {}), custom = ls('ss8_custom', []).map(function (x) { return Object.assign({}, x, { custom: true }); });
  var base = D.products.map(function (p) { return Object.assign({}, p, { b: D.brand(p.b), img: D.src(p.img), alt: D.src(p.alt), custom: false }); });
  return custom.concat(base).map(function (p) {
    var r = Object.assign({ status: 'pub' }, p, over[p.id] || {}); r.hasImg = !!r.img; r.noImg = !r.img; r.thumb = D.thumb(r.img); r.thumbAlt = D.thumb(r.alt); r.set = D.thumbSet(r.img); r.setAlt = D.thumbSet(r.alt); return r;
  });
};
/* Назви виробників так, як їх пишуть самі виробники; KRAFT, DONN, ISOPHON і HERADESIGN пишуться великими. */
var BRAND = { ARMSTRONG: 'Armstrong', ECOPHON: 'Ecophon', ISOVER: 'Isover', KNAUF: 'Knauf', RIGIPS: 'Rigips' };
D.brand = function (b) { return BRAND[b] || b; };
/* Мініатюра 640 px для карток (tools/build-thumbs.py); для фото з кабінету менеджера лишається оригінал. */
D.thumb = function (s) { var m = /^assets\/img\/([^\/]+\.webp)$/.exec(s || ''); return m ? 'assets/img/t/' + m[1] : s; };
/* srcset для карток: мініатюра на звичайних екранах, оригінал на щільних (DPR 2+) */
D.thumbSet = function (s) { var t = D.thumb(s); return t && t !== s ? t + ' 1x, ' + s + ' 2x' : ''; };
D.allCats = function (ls) { return D.cats.concat(ls('ss8_cats', [])); };
/* 1234.5 → «1 234,50», 355 → «355»: копійки показуємо, лише якщо вони є. */
D.num = function (v) {
  var whole = Math.abs(v - Math.round(v)) < 0.005;
  var s = (whole ? String(Math.round(v)) : v.toFixed(2)).split('.');
  return s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (s[1] ? ',' + s[1] : '');
};
D.hasPrice = function (p) { return !!p && Number(p.pr) > 0; };
D.price = function (p) { return (p.fr ? 'від ' : '') + D.num(Number(p.pr)) + ' ₴'; };
D.unit = function (p) { return p.u || 'м²'; };
D.form = function (n, f) { var t = n % 10, h = n % 100; return t === 1 && h !== 11 ? f[0] : t >= 2 && t <= 4 && (h < 12 || h > 14) ? f[1] : f[2]; };
D.goods = function (n) { return D.form(n, ['товар', 'товари', 'товарів']); };

/* Сховище браузера. Якщо воно заборонене, дані живуть до закриття вкладки. */
var st = window.__ssS || (window.__ssS = (function () {
  try { var s = window.localStorage; s.setItem('__ss', '1'); s.removeItem('__ss'); return s; }
  catch (e) { var m = {}; return { getItem: function (k) { return k in m ? m[k] : null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; } }; }
})());
D.raw = st;
D.get = function (k, d) { try { var v = st.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
D.set = function (k, v) { try { st.setItem(k, JSON.stringify(v)); window.dispatchEvent(new Event('ss8')); } catch (e) {} };
D.quote = function () { return D.get('ss8_quote', null) || []; };
D.toggle = function (id) { var q = D.quote(), c = D.get('ss8_cfg', null); if (c && c[id]) { delete c[id]; D.set('ss8_cfg', c); } D.set('ss8_quote', q.includes(id) ? q.filter(function (x) { return x !== id; }) : q.concat(id)); };
/* Напис на кнопці залежить від того, чи є в товару ціна. */
D.qLabel = function (p, on) { return on ? 'У запиті' : D.hasPrice(p) ? 'Додати в запит' : 'Дізнатись ціну'; };
D.priceText = function (p) { return D.hasPrice(p) ? D.price(p) : 'Ціна за запитом'; };
D.unitText = function (p) { return D.hasPrice(p) ? '/ ' + D.unit(p) : ''; };
/* Найнижча ціна розділу: «від 1,80 ₴ / шт». */
D.from = function (list) {
  var m = list.filter(D.hasPrice).sort(function (a, b) { return a.pr - b.pr; })[0];
  return m ? 'від ' + D.num(Number(m.pr)) + '\u00a0₴ / ' + D.unit(m) : 'Ціна за запитом';
};

/* Пошук: «т24» кирилицею й «T24» латиницею, «армстронг» і «Armstrong» знаходять те саме. */
var LOOK = { 'а': 'a', 'в': 'b', 'е': 'e', 'к': 'k', 'м': 'm', 'н': 'h', 'о': 'o', 'р': 'p', 'с': 'c', 'т': 't', 'у': 'y', 'х': 'x', 'і': 'i', '×': 'x', '\u00a0': ' ', '®': '', '³': '3', '’': "'", 'ʼ': "'", '«': '', '»': '' };
var ALIAS = { ARMSTRONG: 'армстронг', ECOPHON: 'екофон', KNAUF: 'кнауф', KRAFT: 'крафт', HERADESIGN: 'герадизайн герадезайн', ISOVER: 'ізовер', ISOPHON: 'ізофон', RIGIPS: 'рігіпс', DONN: 'донн' };
D.norm = function (t) { return String(t).toLowerCase().replace(/[авекмнорстухі×\u00a0®³’ʼ«»]/g, function (c) { return LOOK[c]; }); };
var SUB = {}; D.cats.forEach(function (c) { (c.subs || []).forEach(function (x) { SUB[x.id] = c.n + ' ' + x.n; }); });
D.match = function (p, q) { var h = D.norm([p.n, p.b, p.k, ALIAS[p.b], SUB[p.s]].join(' ')); return D.norm(q).split(/\s+/).every(function (w) { return h.indexOf(w) >= 0; }); };

window.SS_DATA = D;
})();
