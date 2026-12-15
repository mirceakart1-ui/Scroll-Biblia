/* Biblical units of measure with approximate metric values.
   Values: ESV Global Study Bible, “Table of Weights and Measures” (Crossway); M. A. Powell, “Weights and Measures”,
   Anchor Bible Dictionary 6 (1992). Units varied by period and place, so every value is approximate.
   [id, group (L length, W weight, D dry, V liquid), [ro, en], metric, [relation ro, relation en], [book, ch, v] 1-based, Easton headword|''] */
window.UNITS = [
['deget', 'L', ['Deget', 'Finger'], '≈ 1,85 cm', ['¼ dintr-un lat de palmă', '¼ handbreadth'], [24, 52, 21], ''],
['latpalma', 'L', ['Lat de palmă', 'Handbreadth'], '≈ 7,4 cm', ['4 degete', '4 fingers'], [2, 25, 25], 'Handbreadth'],
['palma', 'L', ['Palmă (șchioapă)', 'Span'], '≈ 22,2 cm', ['3 lați de palmă · ½ cot', '3 handbreadths · ½ cubit'], [2, 28, 16], ''],
['cot', 'L', ['Cot', 'Cubit'], '≈ 44,5 cm', ['2 palme · 6 lați de palmă', '2 spans · 6 handbreadths'], [1, 6, 15], 'Cubit'],
['cotlung', 'L', ['Cot lung (regal)', 'Long cubit'], '≈ 51,8 cm', ['un cot și un lat de palmă', 'a cubit and a handbreadth'], [26, 40, 5], ''],
['trestie', 'L', ['Trestie', 'Reed'], '≈ 2,67 m (lungă ≈ 3,1 m)', ['6 coți', '6 cubits'], [26, 40, 5], 'Reed'],
['stanjen', 'L', ['Stânjen', 'Fathom'], '≈ 1,8 m', ['adâncime, la măsurarea apei', 'depth, when sounding the sea'], [44, 27, 28], 'Fathom'],
['prajina', 'L', ['Prăjină (stadie)', 'Stadion (furlong)'], '≈ 185 m', ['⅛ milă romană', '⅛ Roman mile'], [42, 24, 13], 'Furlong'],
['mila', 'L', ['Milă (romană)', 'Mile (Roman)'], '≈ 1,48 km', ['8 prăjini · 1000 de pași', '8 stadia · 1000 paces'], [40, 5, 41], 'Mile'],
['sabat', 'L', ['Drumul unei zile de Sabat', 'Sabbath day’s journey'], '≈ 0,9–1,1 km', ['2000 de coți (tradiția rabinică)', '2000 cubits (rabbinic tradition)'], [44, 1, 12], 'Sabbath day\'s journey'],
['ghera', 'W', ['Ghera', 'Gerah'], '≈ 0,57 g', ['1/20 dintr-un siclu', '1/20 shekel'], [2, 30, 13], 'Gerah'],
['beca', 'W', ['Beca (jumătate de siclu)', 'Bekah (half shekel)'], '≈ 5,7 g', ['10 ghere · ½ siclu', '10 gerahs · ½ shekel'], [2, 38, 26], 'Bekah'],
['siclu', 'W', ['Siclu', 'Shekel'], '≈ 11,4 g', ['20 de ghere', '20 gerahs'], [2, 30, 13], 'Shekel'],
['mina', 'W', ['Mină', 'Mina'], '≈ 570 g', ['50 de sicli (Ezechiel 45:12 dă 60)', '50 shekels (Ezekiel 45:12 gives 60)'], [26, 45, 12], 'Maneh'],
['talant', 'W', ['Talant', 'Talent'], '≈ 34 kg', ['60 de mine · 3000 de sicli', '60 minas · 3000 shekels'], [2, 38, 25], 'Talent'],
['litra', 'W', ['Litră (livră romană)', 'Litra (Roman pound)'], '≈ 327 g', ['unitate romană', 'Roman unit'], [43, 12, 3], 'Pound'],
['cab', 'D', ['Cab', 'Cab'], '≈ 1,2 L', ['1/18 dintr-o efă', '1/18 ephah'], [12, 6, 25], 'Cab'],
['omer', 'D', ['Omer', 'Omer'], '≈ 2,2 L', ['1/10 dintr-o efă', '1/10 ephah'], [2, 16, 36], 'Omer'],
['sea', 'D', ['Sea („măsură”)', 'Seah (“measure”)'], '≈ 7,3 L', ['⅓ dintr-o efă', '⅓ ephah'], [1, 18, 6], 'Seah'],
['efa', 'D', ['Efă', 'Ephah'], '≈ 22 L', ['10 omeri · cât un bat', '10 omers · same as a bath'], [8, 2, 17], 'Ephah'],
['letec', 'D', ['Letec', 'Lethech'], '≈ 110 L', ['½ homer', '½ homer'], [28, 3, 2], ''],
['homer', 'D', ['Homer (cor)', 'Homer (cor)'], '≈ 220 L', ['10 efe', '10 ephahs'], [3, 27, 16], 'Homer'],
['log', 'V', ['Log', 'Log'], '≈ 0,3 L', ['1/12 dintr-un hin', '1/12 hin'], [3, 14, 10], 'Log'],
['hin', 'V', ['Hin', 'Hin'], '≈ 3,7 L', ['1/6 dintr-un bat', '1/6 bath'], [2, 29, 40], ''],
['bat', 'V', ['Bat', 'Bath'], '≈ 22 L', ['cât o efă', 'same as an ephah'], [11, 7, 26], 'Bath'],
['coinix', 'D', ['Măsură (hoinix)', 'Quart (choinix)'], '≈ 1,1 L', ['porția de grâu pe o zi', 'a day’s ration of grain'], [66, 6, 6], ''],
['banita', 'D', ['Baniță (modios)', 'Bushel (modios)'], '≈ 8,75 L', ['unitate romană', 'Roman unit'], [40, 5, 15], ''],
['vadra', 'V', ['Vadră (metretă)', 'Measure (metretes)'], '≈ 39 L', ['unitate grecească', 'Greek unit'], [43, 2, 6], 'Firkin']
];
window.UNIT_GROUPS = { L: ['Lungime', 'Length'], W: ['Greutate', 'Weight'], D: ['Volum · cereale (măsuri uscate)', 'Volume · dry measures'], V: ['Volum · lichide', 'Volume · liquid measures'] };

/* base value for the converter: length in cm, weight in g, volume in L */
window.UNIT_BASE = {"deget": 1.85, "latpalma": 7.4, "palma": 22.2, "cot": 44.5, "cotlung": 51.8, "trestie": 267, "stanjen": 180, "prajina": 18500, "mila": 148000, "sabat": 90000, "ghera": 0.57, "beca": 5.7, "siclu": 11.4, "mina": 570, "talant": 34200, "litra": 327, "cab": 1.2, "omer": 2.2, "sea": 7.3, "efa": 22, "letec": 110, "homer": 220, "log": 0.3, "hin": 3.7, "bat": 22, "coinix": 1.1, "banita": 8.75, "vadra": 39};
