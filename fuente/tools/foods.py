"""Genera src/foods.js: alimentos comunes con calorías y macros por 100 g.
Datos: USDA National Nutrient Database for Standard Reference, Release 28 (dominio público),
tomados del paquete npm fda-nutrient-database (data/ABBREV.txt). Las raciones son orientativas.
Uso: python3 fuente/tools/foods.py RUTA/ABBREV.txt"""
import json, os, sys

SRC = sys.argv[1] if len(sys.argv) > 1 else 'package/data/ABBREV.txt'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'foods.js')

# id, nombre, categoría, NDB, raciones [(etiqueta, gramos)], alias de búsqueda
F = [
 # carnes y aves
 ('pollo_c', 'Pechuga de pollo (cruda)', 'carne', '05062', [('1 filete', 150), ('1 pechuga entera', 250)], 'pollo pechuga filete'),
 ('pollo_a', 'Pechuga de pollo (a la plancha/asada)', 'carne', '05064', [('1 filete', 120), ('1 ración', 150)], 'pollo pechuga plancha asado cocinado'),
 ('muslo', 'Muslo de pollo sin piel (asado)', 'carne', '05098', [('1 muslo', 70), ('2 muslos', 140)], 'pollo contramuslo'),
 ('pavo', 'Pechuga de pavo (cruda)', 'carne', '05219', [('1 filete', 150)], 'pavo'),
 ('picada5', 'Carne picada de ternera 5% grasa (cruda)', 'carne', '23557', [('1 ración', 150), ('1 bandeja', 400)], 'ternera picada magra burger'),
 ('picada20', 'Carne picada de ternera 20% grasa (cruda)', 'carne', '23572', [('1 ración', 150), ('1 hamburguesa', 120)], 'ternera picada hamburguesa'),
 ('filete', 'Filete de ternera magro (crudo)', 'carne', '23584', [('1 filete', 180)], 'ternera bistec vaca'),
 ('solomillo_t', 'Solomillo de ternera (crudo)', 'carne', '23583', [('1 filete', 180)], 'ternera solomillo'),
 ('solomillo_c', 'Solomillo de cerdo (crudo)', 'carne', '10218', [('1 ración', 150)], 'cerdo solomillo'),
 ('lomo', 'Lomo de cerdo (crudo)', 'carne', '10066', [('1 filete', 120), ('2 filetes', 240)], 'cerdo lomo chuleta'),
 ('jamon_c', 'Jamón cocido', 'carne', '10136', [('1 loncha', 15), ('4 lonchas', 60)], 'jamon york pavo fiambre'),
 ('chorizo', 'Chorizo', 'carne', '07019', [('5 rodajas', 30), ('1 ración', 60)], 'embutido'),
 ('bacon', 'Bacon (crudo)', 'carne', '10123', [('2 lonchas', 30)], 'beicon panceta'),
 ('cordero', 'Pierna de cordero (cruda)', 'carne', '17230', [('1 ración', 150)], 'cordero'),
 # pescado y marisco
 ('atun_l', 'Atún en lata al natural (escurrido)', 'pescado', '15121', [('1 lata', 56), ('1 lata grande', 120)], 'atun lata conserva'),
 ('salmon', 'Salmón (crudo)', 'pescado', '15236', [('1 lomo', 150)], 'salmon'),
 ('salmon_a', 'Salmón (a la plancha/horno)', 'pescado', '15237', [('1 lomo', 130)], 'salmon cocinado'),
 ('bacalao', 'Bacalao o pescado blanco (crudo)', 'pescado', '15015', [('1 lomo', 150)], 'merluza pescado blanco bacalao'),
 ('atun_f', 'Atún fresco (a la plancha)', 'pescado', '15221', [('1 filete', 150)], 'atun fresco'),
 ('sardinas', 'Sardinas en aceite (lata, escurridas)', 'pescado', '15088', [('1 lata', 85)], 'sardinas lata'),
 ('gambas', 'Gambas o langostinos (crudos)', 'pescado', '15270', [('1 ración', 120)], 'gambas langostinos marisco'),
 ('gambas_c', 'Gambas o langostinos (cocidos)', 'pescado', '15271', [('1 ración', 100)], 'gambas cocidas'),
 ('mejillones', 'Mejillones (crudos, sin concha)', 'pescado', '15164', [('1 ración', 100)], 'mejillon marisco'),
 ('pulpo', 'Pulpo (crudo)', 'pescado', '15166', [('1 ración', 150)], 'pulpo'),
 ('calamar', 'Calamar (crudo)', 'pescado', '15175', [('1 ración', 150)], 'calamar sepia'),
 # huevos y lácteos
 ('huevo', 'Huevo', 'lacteo', '01123', [('1 huevo L', 50), ('2 huevos', 100), ('3 huevos', 150)], 'huevos crudo'),
 ('huevo_c', 'Huevo cocido', 'lacteo', '01129', [('1 huevo', 50), ('2 huevos', 100)], 'huevos duro cocido'),
 ('huevo_f', 'Huevo frito', 'lacteo', '01128', [('1 huevo', 46)], 'huevos frito'),
 ('revuelto', 'Huevos revueltos', 'lacteo', '01132', [('2 huevos', 110)], 'huevos revuelto tortilla'),
 ('clara', 'Clara de huevo', 'lacteo', '01124', [('1 clara', 33), ('100 ml', 100)], 'claras huevo'),
 ('leche_e', 'Leche entera', 'lacteo', '01077', [('1 vaso', 250), ('1 chorro', 50)], 'leche'),
 ('leche_s', 'Leche semidesnatada', 'lacteo', '01079', [('1 vaso', 250), ('1 chorro', 50)], 'leche semi'),
 ('leche_d', 'Leche desnatada', 'lacteo', '01085', [('1 vaso', 250), ('1 chorro', 50)], 'leche desnatada'),
 ('yogur', 'Yogur natural', 'lacteo', '01116', [('1 yogur', 125)], 'yogur natural'),
 ('griego', 'Yogur griego natural', 'lacteo', '01293', [('1 yogur', 125), ('1 bol', 200)], 'yogur griego'),
 ('griego0', 'Yogur griego 0% (desnatado)', 'lacteo', '01256', [('1 yogur', 125), ('1 bol', 200)], 'yogur griego desnatado skyr proteico'),
 ('cottage', 'Queso cottage', 'lacteo', '01016', [('1 tarrina', 200), ('1 ración', 100)], 'queso cottage requeson'),
 ('mozzarella', 'Mozzarella', 'lacteo', '01026', [('1 bola', 125), ('1 puñado', 30)], 'queso mozzarella'),
 ('cheddar', 'Queso curado/cheddar', 'lacteo', '01009', [('1 loncha', 20), ('1 ración', 40)], 'queso curado cheddar semicurado'),
 ('parmesano', 'Parmesano rallado', 'lacteo', '01032', [('1 cucharada', 5), ('1 puñado', 15)], 'queso parmesano'),
 ('feta', 'Queso feta', 'lacteo', '01019', [('1 ración', 40)], 'queso feta'),
 ('crema_q', 'Queso crema', 'lacteo', '01017', [('1 cucharada', 15)], 'queso crema philadelphia untar'),
 ('mantequilla', 'Mantequilla', 'grasa', '01001', [('1 cucharadita', 5), ('1 cucharada', 14)], 'mantequilla'),
 ('batido_c', 'Batido de chocolate', 'lacteo', '01102', [('1 vaso', 250)], 'cacao leche batido'),
 ('soja', 'Bebida de soja', 'lacteo', '16139', [('1 vaso', 250)], 'leche soja vegetal'),
 ('almendra_b', 'Bebida de almendra sin azúcar', 'lacteo', '14091', [('1 vaso', 250)], 'leche almendra vegetal'),
 # cereales y pan
 ('arroz', 'Arroz blanco (crudo)', 'cereal', '20044', [('1 ración', 80), ('1 vaso', 185)], 'arroz'),
 ('arroz_c', 'Arroz blanco (cocido)', 'cereal', '20045', [('1 plato', 200), ('1 ración', 150)], 'arroz cocido hervido'),
 ('integral', 'Arroz integral (crudo)', 'cereal', '20036', [('1 ración', 80)], 'arroz integral'),
 ('integral_c', 'Arroz integral (cocido)', 'cereal', '20037', [('1 plato', 200)], 'arroz integral cocido'),
 ('pasta', 'Pasta (cruda)', 'cereal', '20120', [('1 ración', 80), ('1 ración grande', 120)], 'pasta macarrones espaguetis'),
 ('pasta_c', 'Pasta (cocida)', 'cereal', '20121', [('1 plato', 200)], 'pasta cocida macarrones espaguetis'),
 ('pan', 'Pan blanco', 'cereal', '18069', [('1 rebanada', 30), ('1/4 de barra', 60), ('1 bocadillo', 120)], 'pan barra molde'),
 ('pan_i', 'Pan integral', 'cereal', '18075', [('1 rebanada', 30), ('2 rebanadas', 60)], 'pan integral molde'),
 ('avena', 'Copos de avena', 'cereal', '08120', [('1 ración', 50), ('1 taza', 80)], 'avena copos porridge'),
 ('cornflakes', 'Cereales de maíz (corn flakes)', 'cereal', '08020', [('1 bol', 40)], 'cereales corn flakes'),
 ('quinoa', 'Quinoa (cruda)', 'cereal', '20035', [('1 ración', 70)], 'quinoa'),
 ('quinoa_c', 'Quinoa (cocida)', 'cereal', '20137', [('1 plato', 185)], 'quinoa cocida'),
 ('tortilla_t', 'Tortilla de trigo (wrap)', 'cereal', '18364', [('1 tortilla', 45)], 'wrap fajita burrito tortilla trigo'),
 ('tortitas', 'Tortitas de arroz', 'cereal', '19816', [('1 tortita', 9), ('3 tortitas', 27)], 'tortitas arroz'),
 ('croissant', 'Cruasán de mantequilla', 'dulce', '18239', [('1 cruasán', 57)], 'croissant cruasan bolleria'),
 ('galletas', 'Galletas de avena', 'dulce', '18178', [('2 galletas', 30)], 'galletas'),
 ('galletas_ch', 'Galletas con pepitas de chocolate', 'dulce', '18159', [('2 galletas', 30)], 'galletas chocolate cookies'),
 # legumbres
 ('lentejas', 'Lentejas (cocidas)', 'legumbre', '16070', [('1 plato', 200), ('1 bote', 400)], 'lentejas'),
 ('garbanzos', 'Garbanzos (cocidos)', 'legumbre', '16057', [('1 plato', 200), ('1 bote', 400)], 'garbanzos'),
 ('alubias', 'Alubias (cocidas)', 'legumbre', '16028', [('1 plato', 200), ('1 bote', 400)], 'alubias judias frijoles'),
 ('hummus', 'Hummus', 'legumbre', '16158', [('1 cucharada', 15), ('1 ración', 60)], 'hummus'),
 ('guisantes', 'Guisantes', 'verdura', '11312', [('1 ración', 100)], 'guisantes'),
 ('tofu', 'Tofu firme', 'legumbre', '16426', [('1 ración', 125)], 'tofu'),
 # patatas y tubérculos
 ('patata', 'Patata (cruda)', 'patata', '11352', [('1 mediana', 200)], 'patata'),
 ('patata_c', 'Patata cocida', 'patata', '11365', [('1 mediana', 170), ('1 plato', 250)], 'patata cocida hervida'),
 ('boniato', 'Boniato (crudo)', 'patata', '11507', [('1 mediano', 200)], 'boniato batata'),
 ('boniato_a', 'Boniato asado', 'patata', '11508', [('1 mediano', 150)], 'boniato batata asado'),
 ('fritas', 'Patatas fritas (de bar o comida rápida)', 'rapida', '21238', [('Ración pequeña', 80), ('Ración mediana', 115), ('Ración grande', 150)], 'patatas fritas'),
 ('chips', 'Patatas fritas de bolsa', 'snack', '19411', [('1 bolsa pequeña', 40)], 'patatas bolsa chips snack'),
 # frutas
 ('platano', 'Plátano', 'fruta', '09040', [('1 mediano', 118), ('1 grande', 136)], 'platano banana'),
 ('manzana', 'Manzana', 'fruta', '09003', [('1 mediana', 182)], 'manzana'),
 ('naranja', 'Naranja', 'fruta', '09200', [('1 mediana', 140)], 'naranja'),
 ('fresas', 'Fresas', 'fruta', '09316', [('1 bol', 150)], 'fresas fresones'),
 ('uvas', 'Uvas', 'fruta', '09132', [('1 racimo', 150)], 'uvas'),
 ('kiwi', 'Kiwi', 'fruta', '09148', [('1 kiwi', 75)], 'kiwi'),
 ('arandanos', 'Arándanos', 'fruta', '09050', [('1 puñado', 75), ('1 bol', 150)], 'arandanos frutos rojos'),
 ('sandia', 'Sandía', 'fruta', '09326', [('1 tajada', 280)], 'sandia'),
 ('melon', 'Melón', 'fruta', '09181', [('1 tajada', 160)], 'melon'),
 ('pina', 'Piña', 'fruta', '09266', [('1 rodaja', 85), ('1 bol', 165)], 'piña'),
 ('mango', 'Mango', 'fruta', '09176', [('1 mango', 200)], 'mango'),
 ('pera', 'Pera', 'fruta', '09252', [('1 mediana', 178)], 'pera'),
 ('melocoton', 'Melocotón', 'fruta', '09236', [('1 mediano', 150)], 'melocoton'),
 ('datiles', 'Dátiles', 'fruta', '09421', [('1 dátil', 24), ('3 dátiles', 72)], 'datiles'),
 ('pasas', 'Pasas', 'fruta', '09298', [('1 puñado', 30)], 'pasas'),
 ('aguacate', 'Aguacate', 'grasa', '09037', [('Medio', 75), ('1 entero', 150)], 'aguacate palta'),
 # verduras
 ('tomate', 'Tomate', 'verdura', '11529', [('1 mediano', 123)], 'tomate'),
 ('lechuga', 'Lechuga', 'verdura', '11251', [('1 plato de ensalada', 80)], 'lechuga ensalada'),
 ('espinacas', 'Espinacas', 'verdura', '11457', [('1 puñado', 30), ('1 plato', 150)], 'espinacas'),
 ('brocoli', 'Brócoli', 'verdura', '11090', [('1 ración', 150)], 'brocoli'),
 ('zanahoria', 'Zanahoria', 'verdura', '11124', [('1 mediana', 61)], 'zanahoria'),
 ('pimiento_r', 'Pimiento rojo', 'verdura', '11821', [('1 mediano', 120)], 'pimiento'),
 ('pimiento_v', 'Pimiento verde', 'verdura', '11333', [('1 mediano', 120)], 'pimiento verde'),
 ('cebolla', 'Cebolla', 'verdura', '11282', [('1 mediana', 110)], 'cebolla'),
 ('calabacin', 'Calabacín', 'verdura', '11477', [('1 mediano', 200)], 'calabacin'),
 ('pepino', 'Pepino', 'verdura', '11205', [('1 mediano', 200)], 'pepino'),
 ('champi', 'Champiñones', 'verdura', '11260', [('1 ración', 100)], 'champiñones setas'),
 ('judias_v', 'Judías verdes', 'verdura', '11052', [('1 plato', 150)], 'judias verdes'),
 ('ajo', 'Ajo', 'verdura', '11215', [('1 diente', 3)], 'ajo'),
 ('coliflor', 'Coliflor', 'verdura', '11135', [('1 ración', 150)], 'coliflor'),
 ('esparragos', 'Espárragos verdes', 'verdura', '11011', [('1 manojo', 120)], 'esparragos trigueros'),
 ('berenjena', 'Berenjena', 'verdura', '11209', [('1 mediana', 250)], 'berenjena'),
 ('maiz', 'Maíz dulce (lata, escurrido)', 'verdura', '11172', [('1 lata pequeña', 140), ('2 cucharadas', 30)], 'maiz'),
 # grasas y frutos secos
 ('aceite', 'Aceite de oliva', 'grasa', '04053', [('1 cucharadita', 5), ('1 cucharada', 13.5)], 'aceite oliva aove'),
 ('aceite_g', 'Aceite de girasol', 'grasa', '04584', [('1 cucharada', 13.6)], 'aceite girasol'),
 ('crema_cac', 'Crema de cacahuete', 'grasa', '16098', [('1 cucharada', 16), ('2 cucharadas', 32)], 'mantequilla crema cacahuete'),
 ('almendras', 'Almendras', 'grasa', '12061', [('1 puñado', 30)], 'almendras frutos secos'),
 ('nueces', 'Nueces', 'grasa', '12155', [('1 puñado', 30)], 'nueces frutos secos'),
 ('cacahuetes', 'Cacahuetes tostados', 'grasa', '16390', [('1 puñado', 30)], 'cacahuetes mani'),
 ('anacardos', 'Anacardos', 'grasa', '12087', [('1 puñado', 30)], 'anacardos'),
 ('pistachos', 'Pistachos tostados', 'grasa', '12152', [('1 puñado', 30)], 'pistachos'),
 ('chia', 'Semillas de chía', 'grasa', '12006', [('1 cucharada', 12)], 'chia semillas'),
 ('aceitunas', 'Aceitunas negras', 'grasa', '09193', [('10 aceitunas', 40)], 'aceitunas olivas'),
 # dulces, snacks y bebidas
 ('chocolate', 'Chocolate negro 70-85%', 'dulce', '19904', [('2 onzas', 20), ('1 tableta', 100)], 'chocolate negro'),
 ('miel', 'Miel', 'dulce', '19296', [('1 cucharadita', 7), ('1 cucharada', 21)], 'miel'),
 ('azucar', 'Azúcar', 'dulce', '19335', [('1 sobre', 8), ('1 cucharadita', 4)], 'azucar'),
 ('mermelada', 'Mermelada', 'dulce', '19297', [('1 cucharada', 20)], 'mermelada confitura'),
 ('helado', 'Helado de vainilla', 'dulce', '19095', [('1 bola', 66), ('1 tarrina', 130)], 'helado'),
 ('donut', 'Donut glaseado', 'dulce', '18250', [('1 donut', 60)], 'donut rosquilla'),
 ('palomitas', 'Palomitas (sin aceite)', 'snack', '19034', [('1 bol', 25)], 'palomitas'),
 ('cola', 'Refresco de cola', 'bebida', '14148', [('1 lata', 330), ('1 vaso', 250)], 'coca cola refresco'),
 ('cerveza', 'Cerveza', 'bebida', '14003', [('1 caña', 200), ('1 tercio', 330)], 'cerveza caña'),
 ('vino', 'Vino tinto', 'bebida', '14096', [('1 copa', 150)], 'vino'),
 ('zumo', 'Zumo de naranja natural', 'bebida', '09206', [('1 vaso', 200)], 'zumo naranja'),
 ('cafe', 'Café solo', 'bebida', '14209', [('1 taza', 60), ('1 taza grande', 240)], 'cafe'),
 ('te', 'Té', 'bebida', '14355', [('1 taza', 240)], 'te infusion'),
 ('energetica', 'Bebida energética', 'bebida', '14627', [('1 lata', 500)], 'monster red bull energetica'),
 ('isotonica', 'Bebida isotónica', 'bebida', '14461', [('1 botella', 500)], 'aquarius powerade gatorade isotonica'),
 # salsas
 ('mayonesa', 'Mayonesa', 'salsa', '04025', [('1 cucharada', 14)], 'mayonesa'),
 ('ketchup', 'Kétchup', 'salsa', '11949', [('1 cucharada', 15)], 'ketchup catsup'),
 ('tomate_s', 'Salsa de tomate', 'salsa', '06931', [('2 cucharadas', 30), ('1 ración', 125)], 'tomate frito salsa'),
 # comida rápida
 ('pizza', 'Pizza de queso', 'rapida', '21299', [('1 porción', 107), ('Media pizza', 400)], 'pizza'),
 ('hamburguesa', 'Hamburguesa sencilla', 'rapida', '21108', [('1 hamburguesa', 105)], 'hamburguesa burger'),
 # suplementos
 ('whey', 'Proteína whey en polvo', 'supl', '14066', [('1 cacito', 30), ('2 cacitos', 60)], 'proteina whey batido suplemento'),
]

rows = {}
for l in open(SRC, encoding='latin-1'):
    p = l.rstrip('\n').split('^')
    rows[p[0].strip('~')] = p

def num(x):
    x = x.strip()
    return float(x) if x else 0.0

out, seen = [], set()
for fid, name, cat, ndb, por, alias in F:
    assert fid not in seen, fid; seen.add(fid)
    r = rows.get(ndb)
    assert r, (fid, ndb)
    kcal, prot, fat, carb = num(r[3]), num(r[4]), num(r[5]), num(r[7])
    fib = num(r[8])
    out.append([fid, name, cat, round(kcal), round(prot, 1), round(carb, 1), round(fat, 1), round(fib, 1), [[a, g] for a, g in por], alias, ndb])

js = ('/* Alimentos: kcal y macros por 100 g (proteína, hidratos, grasa, fibra).\n'
      '   Fuente: USDA National Nutrient Database for Standard Reference, Release 28 (dominio público).\n'
      '   Generado por fuente/tools/foods.py; las raciones son orientativas. */\n'
      '(function (root) {\n  var CAT = ' + json.dumps({
          'carne': 'Carne y aves', 'pescado': 'Pescado y marisco', 'lacteo': 'Huevos y lácteos', 'cereal': 'Cereales y pan',
          'legumbre': 'Legumbres', 'patata': 'Patatas', 'fruta': 'Fruta', 'verdura': 'Verdura', 'grasa': 'Grasas y frutos secos',
          'dulce': 'Dulces', 'snack': 'Picoteo', 'bebida': 'Bebidas', 'salsa': 'Salsas', 'rapida': 'Comida rápida', 'supl': 'Suplementos'},
          ensure_ascii=False) + ';\n'
      '  var L = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
      '  var BY = {}; var LIST = L.map(function (a) { var o = { id: a[0], n: a[1], cat: a[2], k: a[3], p: a[4], c: a[5], f: a[6], fib: a[7], por: a[8], q: a[9], ndb: a[10] }; BY[o.id] = o; return o; });\n'
      '  root.FOODS = { CAT: CAT, LIST: LIST, BY: BY };\n'
      '})(typeof window !== "undefined" ? window : globalThis);\n')
open(OUT, 'w', encoding='utf-8').write(js)
print(len(out), 'alimentos ->', OUT, round(len(js) / 1024), 'KB')
