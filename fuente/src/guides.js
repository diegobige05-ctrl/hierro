/* Guías de técnica: pasos, claves y errores típicos por patrón de movimiento.
   Son guías orientativas y generales; no sustituyen a un entrenador. */
(function (root) {
  // g(id, título, pasos, claves, errores)
  var GUIDES = {};
  function g(id, t, pasos, claves, errores) { GUIDES[id] = { id: id, t: t, pasos: pasos, claves: claves || [], errores: errores || [] }; }

  g('banca', 'Press de banca', [
    'Túmbate con los ojos justo debajo de la barra y los pies firmes en el suelo.',
    'Agarra la barra algo más ancho que los hombros. Junta las escápulas y llévalas hacia abajo.',
    'Saca la barra con los brazos rectos y bájala controlada hasta tocar la parte baja del pecho.',
    'Empuja hacia arriba (y un poco hacia la cara) hasta estirar los brazos.'
  ], ['Codos a unos 45–70° del cuerpo, no abiertos en cruz.', 'Muñecas rectas: la barra descansa sobre la base de la palma.', 'Glúteos pegados al banco en todo momento.', 'Con mucho peso, usa los topes de seguridad o un compañero.'],
  ['Rebotar la barra en el pecho.', 'Soltar las escápulas al subir.', 'Levantar la cadera del banco.']);
  g('banca_cerrada', 'Press de banca agarre cerrado', [
    'Túmbate como en la banca normal, escápulas juntas.',
    'Agarra la barra a la anchura de los hombros (no más cerrado).',
    'Baja hasta la parte baja del pecho con los codos pegados al cuerpo.',
    'Empuja hasta estirar los brazos: el tríceps hace gran parte del trabajo.'
  ], ['Codos cerca del torso durante todo el recorrido.'], ['Agarre demasiado estrecho: carga las muñecas.', 'Abrir los codos al empujar.']);
  g('banca_mancuernas', 'Press con mancuernas', [
    'Siéntate con las mancuernas sobre los muslos y túmbate llevándolas al pecho con ayuda de las rodillas.',
    'Junta las escápulas y apoya bien los pies.',
    'Baja las mancuernas a los lados del pecho, codos a unos 45°, hasta notar estiramiento.',
    'Empuja hacia arriba acercándolas un poco, sin chocarlas.'
  ], ['Antebrazos verticales durante todo el recorrido.', 'Inclinado: banco a 30–45°. Declinado: más parte baja del pecho.'],
  ['Bajar con los codos en cruz.', 'Soltar las mancuernas de golpe al terminar.']);
  g('press_inclinado', 'Press inclinado con barra', [
    'Banco a 30–45°. Escápulas juntas y pies firmes.',
    'Agarre algo más ancho que los hombros.',
    'Baja la barra hasta la parte alta del pecho, debajo de las clavículas.',
    'Empuja en vertical hasta estirar los brazos.'
  ], ['Cuanto más inclinado, más trabaja el hombro y menos el pecho.'], ['Banco demasiado vertical (se convierte en press de hombro).', 'Arquear mucho la espalda para “aplanar” el banco.']);
  g('press_maquina', 'Press de pecho en máquina', [
    'Ajusta el asiento para que las asas queden a la altura de la mitad del pecho.',
    'Espalda apoyada y escápulas atrás.',
    'Empuja hasta casi estirar los brazos sin bloquear de golpe.',
    'Vuelve despacio hasta notar estiramiento en el pecho.'
  ], ['Es ideal para llegar cerca del fallo con seguridad.'], ['Asiento demasiado alto o bajo.', 'Despegar la espalda del respaldo.']);
  g('aperturas', 'Aperturas (mancuernas, máquina o poleas)', [
    'Brazos casi estirados, con los codos un poco doblados y fijos.',
    'Abre en arco hasta notar estiramiento en el pecho, sin pasar mucho de la línea de los hombros.',
    'Cierra como si abrazaras un barril, apretando el pecho.'
  ], ['El ángulo del codo no cambia: no es un press.', 'En poleas, da un paso adelante. Polea baja → más parte alta del pecho.'],
  ['Bajar demasiado con mucho peso: estresa el hombro.', 'Doblar los codos y convertirlo en un press.']);
  g('flexiones', 'Flexiones', [
    'Manos algo más anchas que los hombros y cuerpo recto de cabeza a talones.',
    'Aprieta glúteos y abdomen.',
    'Baja hasta que el pecho casi toque el suelo, codos a unos 45°.',
    'Empuja el suelo hasta estirar los brazos.'
  ], ['Manos elevadas = más fácil; pies elevados = más difícil y más hombro.', 'Diamante (manos juntas) = más tríceps.'],
  ['Cadera hundida o en pico.', 'Recorrido corto.']);
  g('fondos', 'Fondos en paralelas', [
    'Sube a las paralelas con los brazos estirados y los hombros bajos.',
    'Baja doblando los codos hasta que los hombros queden a la altura de los codos (algo más si no molesta).',
    'Sube empujando hasta estirar los brazos.'
  ], ['Torso inclinado y codos algo abiertos → más pecho. Torso vertical y codos pegados → más tríceps.', 'Máquina asistida: más peso = más ayuda.', 'Con lastre: cinturón o chaleco.'],
  ['Encoger los hombros hacia las orejas.', 'Bajar demasiado si notas tirón delante del hombro.']);
  g('fondos_banco', 'Fondos en banco', [
    'Manos en el borde del banco, a la anchura de la cadera.',
    'Piernas dobladas (más fácil) o estiradas (más difícil).',
    'Baja hasta que los codos lleguen a unos 90°, con la espalda cerca del banco.',
    'Empuja hasta estirar los brazos.'
  ], [], ['Bajar demasiado: carga mucho el hombro.', 'Alejar la espalda del banco.']);
  g('pullover', 'Pullover con mancuerna', [
    'Túmbate y sujeta una mancuerna sobre el pecho con las dos manos.',
    'Con los codos un poco doblados, bájala en arco por detrás de la cabeza hasta notar estiramiento.',
    'Vuelve por el mismo arco hasta encima del pecho.'
  ], ['Trabaja pecho y dorsal; respira hondo al bajar.'], ['Doblar y estirar los codos (se convierte en tríceps).', 'Bajar más de lo que tu hombro permite.']);
  g('dominadas', 'Dominadas', [
    'Cuélgate: agarre prono (palmas al frente) algo más ancho que los hombros; en chin-up, palmas hacia ti a la anchura de los hombros.',
    'Baja los hombros y tira de los codos hacia las costillas.',
    'Sube hasta que la barbilla pase la barra.',
    'Baja controlado hasta casi estirar los brazos.'
  ], ['Piernas quietas, sin balanceo.', 'Si aún no te salen: asistidas (máquina o banda) o solo la bajada, lenta.', 'Máquina asistida: más peso = más ayuda.'],
  ['Medias repeticiones.', 'Balancearse para subir.']);
  g('jalon', 'Jalón al pecho', [
    'Ajusta el rodillo para que sujete bien los muslos.',
    'Agarra la barra algo más ancho que los hombros.',
    'Inclínate un poco atrás, saca pecho y tira de la barra hasta la parte alta del pecho.',
    'Sube despacio hasta estirar los brazos.'
  ], ['Piensa en llevar los codos a los bolsillos.', 'Agarre cerrado o supino: más recorrido y algo más de bíceps.'],
  ['Echarse muy atrás y tirar con el cuerpo.', 'Llevar la barra detrás de la nuca.']);
  g('jalon_rectos', 'Jalón con brazos rectos', [
    'De pie frente a la polea alta, brazos casi estirados.',
    'Cadera un poco atrás y abdomen firme.',
    'Baja la barra o la cuerda en arco hasta los muslos usando el dorsal.',
    'Vuelve despacio hasta notar estiramiento.'
  ], [], ['Doblar los codos.', 'Mover el torso arriba y abajo.']);
  g('remo_polea', 'Remo sentado (polea o máquina)', [
    'Siéntate con las rodillas algo dobladas y la espalda recta.',
    'Tira del agarre hacia el abdomen llevando los codos atrás y juntando las escápulas.',
    'Vuelve estirando los brazos y deja que las escápulas se separen, sin redondear la zona lumbar.'
  ], ['El torso apenas se mueve.', 'Agarre ancho → más espalda alta y hombro posterior.'], ['Balancearse para mover más peso.', 'Encoger los hombros.']);
  g('remo_barra', 'Remo con barra', [
    'Pies a la anchura de la cadera y rodillas algo dobladas.',
    'Inclina el torso hacia delante con la espalda neutra.',
    'Tira de la barra hacia la parte baja del pecho o el ombligo.',
    'Baja controlado sin perder la postura.'
  ], ['Pendlay: torso paralelo al suelo y cada repetición sale del suelo.', 'Remo en T y Meadows: mismo patrón con la barra anclada.', 'Abdomen firme para proteger la zona lumbar.'],
  ['Redondear la espalda.', 'Levantar el torso en cada repetición para ayudarte.']);
  g('remo_mancuerna', 'Remo con mancuerna', [
    'Apoya la rodilla y la mano del mismo lado en un banco (o el pecho en un banco inclinado).',
    'Espalda plana, casi paralela al suelo.',
    'Tira de la mancuerna hacia la cadera llevando el codo atrás.',
    'Baja hasta estirar el brazo.'
  ], ['Hacia la cadera trabaja más el dorsal; hacia el hombro, más espalda alta.'], ['Girar el torso para subir más peso.']);
  g('remo_invertido', 'Remo invertido', [
    'Túmbate bajo una barra (rack o multipower) o unas anillas y agárralas.',
    'Cuerpo recto de talones a cabeza, glúteos apretados.',
    'Tira del pecho hacia la barra juntando las escápulas.',
    'Baja despacio hasta estirar los brazos.'
  ], ['Cuanto más vertical estés, más fácil.'], ['Dejar caer la cadera.']);
  g('face_pull', 'Face pull', [
    'Polea a la altura de la cara con la cuerda.',
    'Tira hacia la frente separando las manos, con los codos altos.',
    'Termina con los puños a los lados de la cabeza y vuelve despacio.'
  ], ['Peso ligero y control: trabaja hombro posterior y manguito rotador.'], ['Tirar con la espalda baja.', 'Bajar los codos.']);
  g('pajaros', 'Pájaros (hombro posterior)', [
    'Inclina el torso hacia delante (o siéntate en la máquina contractor mirando al respaldo).',
    'Con los codos un poco doblados, abre los brazos en arco hacia los lados.',
    'Aprieta atrás un segundo y baja despacio.'
  ], ['Es un músculo pequeño: poco peso y muchas repeticiones.'], ['Encoger los hombros (trabaja el trapecio).', 'Usar impulso.']);
  g('pull_apart', 'Aperturas con banda', [
    'Sujeta la banda con los brazos estirados al frente, a la altura del pecho.',
    'Sepáralos hasta que la banda toque el pecho, juntando las escápulas.',
    'Vuelve despacio.'
  ], ['Ideal como calentamiento de hombros.'], ['Doblar los codos.', 'Arquear la espalda.']);
  g('encogimientos', 'Encogimientos de trapecio', [
    'De pie con la barra o las mancuernas a los lados.',
    'Sube los hombros hacia las orejas en línea recta.',
    'Aguanta un segundo arriba y baja despacio.'
  ], [], ['Girar los hombros en círculo.', 'Doblar los codos.']);
  g('peso_muerto', 'Peso muerto', [
    'Pies a la anchura de la cadera, barra sobre la mitad del pie (a 2–3 cm de las espinillas).',
    'Agáchate y agarra la barra justo por fuera de las piernas; baja la cadera hasta que las espinillas toquen la barra.',
    'Pecho arriba, espalda neutra, brazos rectos; tensa la espalda como si quisieras doblar la barra.',
    'Empuja el suelo con las piernas y estira cadera y rodillas a la vez, con la barra rozando las piernas.',
    'Baja llevando primero la cadera atrás y después doblando las rodillas.'
  ], ['La barra sube en línea recta.', 'Coge aire y aprieta el abdomen antes de cada repetición.', 'Rack pull: igual, pero la barra sale de los soportes a la altura de la rodilla.'],
  ['Redondear la espalda baja.', 'Separar la barra del cuerpo.', 'Echarse hacia atrás al terminar.']);
  g('sumo', 'Peso muerto sumo', [
    'Pies muy abiertos y puntas hacia fuera.',
    'Agarra la barra por dentro de las piernas, brazos rectos.',
    'Torso más vertical que en el convencional, rodillas hacia fuera.',
    'Empuja el suelo “hacia los lados” y estira cadera y rodillas.'
  ], [], ['Que la cadera suba antes que la barra.', 'Rodillas que se van hacia dentro.']);
  g('trap', 'Peso muerto con barra hexagonal', [
    'Colócate dentro de la barra con las asas a los lados.',
    'Baja la cadera, pecho arriba y espalda neutra.',
    'Empuja el suelo con las piernas hasta quedar de pie.',
    'Baja controlado por el mismo camino.'
  ], ['Más cuádriceps y menos carga en la espalda baja que el peso muerto clásico.'], ['Redondear la espalda.']);
  g('bisagra', 'Peso muerto rumano / piernas rígidas', [
    'De pie con el peso en las manos y las rodillas un poco dobladas.',
    'Lleva la cadera hacia atrás (como si cerraras una puerta con el culo), bajando el peso pegado a las piernas.',
    'Baja hasta notar un estiramiento fuerte en los isquios, con la espalda neutra.',
    'Sube empujando la cadera hacia delante y aprieta los glúteos.'
  ], ['Las rodillas apenas se doblan más durante el movimiento.', 'Buenos días: igual, con la barra sobre la espalda.', 'A una pierna: la pierna libre sube atrás, en línea con el torso.'],
  ['Redondear la espalda para bajar más.', 'Doblar mucho las rodillas y convertirlo en sentadilla.']);
  g('hiper', 'Hiperextensiones', [
    'Ajusta el apoyo justo por debajo de la cadera y sujeta bien los pies.',
    'Brazos cruzados en el pecho (o sujetando un disco).',
    'Baja doblando la cadera con la espalda neutra.',
    'Sube hasta que el cuerpo quede en línea recta.'
  ], ['Espalda recta → glúteos e isquios. Redondear un poco la espalda alta → más lumbares.'], ['Subir de golpe y arquear de más arriba.']);
  g('nordico', 'Curl nórdico / glute ham raise', [
    'De rodillas con los tobillos bien sujetos (compañero, banco o máquina GHD).',
    'Con el cuerpo recto de rodillas a cabeza, déjate caer hacia delante lo más lento que puedas, frenando con los isquios.',
    'Para con las manos al final y empújate para volver.'
  ], ['Es muy duro: empieza haciendo solo la bajada.'], ['Doblar la cadera para frenar.']);
  g('cargada', 'Cargada de potencia', [
    'Empieza como en el peso muerto, agarre algo más ancho que las piernas.',
    'Despega la barra del suelo controlado hasta medio muslo.',
    'Estira cadera, rodillas y tobillos de forma explosiva y encoge los hombros.',
    'Mete los codos rápido por debajo y recibe la barra sobre los hombros en media sentadilla.'
  ], ['Los brazos son cuerdas: la fuerza viene de piernas y cadera.', 'Aprende con poco peso; si puedes, con un entrenador.'], ['Tirar con los brazos.', 'Recibir la barra con los codos bajos.']);
  g('press_militar', 'Press militar', [
    'Barra a la altura de las clavículas, agarre algo más ancho que los hombros.',
    'Aprieta glúteos y abdomen.',
    'Empuja en vertical apartando la cara; cuando la barra pase la frente, mete la cabeza debajo.',
    'Termina con los brazos estirados y la barra sobre la mitad del pie.'
  ], ['Push press: un pequeño impulso de piernas para arrancar la barra.'], ['Arquear mucho la espalda baja.', 'Llevar la barra hacia delante.']);
  g('press_hombro', 'Press de hombro (mancuernas o máquina)', [
    'Sentado con la espalda apoyada (o de pie), mancuernas a la altura de los hombros.',
    'Empuja hacia arriba hasta casi juntarlas sobre la cabeza.',
    'Baja controlado hasta la altura de las orejas o un poco más.'
  ], ['Antebrazos verticales.', 'Arnold: empieza con las palmas hacia ti y gíralas mientras subes.'], ['Arquear la espalda.', 'Hacer solo medio recorrido.']);
  g('landmine', 'Landmine (press y sentadilla)', [
    'Ancla un extremo de la barra en el suelo (landmine o una esquina protegida).',
    'Press: sujeta el otro extremo a la altura del hombro y empuja hacia arriba y adelante.',
    'Sentadilla: sujeta el extremo a la altura del pecho con las dos manos y haz una sentadilla.'
  ], ['El arco del movimiento es amable con los hombros.'], ['Arquear la espalda al empujar.']);
  g('laterales', 'Elevaciones laterales', [
    'De pie, peso a los lados y codos un poco doblados.',
    'Sube los brazos hacia los lados hasta la altura de los hombros, llevando el peso con los codos.',
    'Baja despacio.'
  ], ['Inclínate un poco hacia delante e imagina que empujas el peso hacia las paredes.', 'En polea hay tensión también abajo.'], ['Balancear el cuerpo.', 'Subir por encima de los hombros encogiendo el trapecio.']);
  g('frontales', 'Elevaciones frontales', [
    'De pie con el peso delante de los muslos.',
    'Sube con los brazos casi rectos hasta la altura de los ojos.',
    'Baja despacio.'
  ], ['El hombro anterior ya trabaja mucho en los press: suele bastar con poco volumen.'], ['Impulsarse con la espalda.']);
  g('menton', 'Remo al mentón', [
    'Agarre a la anchura de los hombros o algo más.',
    'Sube la barra pegada al cuerpo hasta la parte baja del pecho, con los codos por encima de las muñecas.',
    'Baja controlado.'
  ], [], ['Agarre muy estrecho y subir demasiado: puede molestar el hombro.']);
  g('curl', 'Curl de bíceps', [
    'De pie, codos pegados a los costados.',
    'Sube el peso doblando los codos sin moverlos hacia delante.',
    'Aprieta arriba y baja despacio hasta casi estirar el brazo.'
  ], ['Con mancuernas, gira la palma hacia arriba al subir.', 'Barra Z = menos tensión en las muñecas.'], ['Balancear el cuerpo.', 'Cortar el recorrido abajo.']);
  g('martillo', 'Curl martillo', [
    'De pie, palmas mirándose y codos pegados.',
    'Sube el peso sin girar las muñecas.',
    'Baja despacio.'
  ], ['Trabaja más el braquial y el antebrazo.'], ['Balancearse.']);
  g('predicador', 'Curl predicador / araña / concentrado', [
    'Apoya la parte de atrás del brazo en el banco (en el concentrado, el codo en el muslo).',
    'Baja hasta casi estirar el brazo, sin bloquearlo.',
    'Sube hasta la contracción sin despegar el brazo.'
  ], [], ['Rebotar abajo con el brazo estirado.', 'Despegar el codo del apoyo.']);
  g('curl_inclinado', 'Curl inclinado', [
    'Banco a 45–60°, brazos colgando por detrás del torso.',
    'Haz el curl sin adelantar los codos.',
    'Baja despacio hasta estirar del todo.'
  ], ['Estira mucho el bíceps: usa menos peso que en el curl de pie.'], ['Adelantar los codos al subir.']);
  g('antebrazo', 'Curl invertido y de muñeca', [
    'Curl invertido: agarre con las palmas hacia abajo y haz un curl normal.',
    'Curl de muñeca: antebrazos apoyados en los muslos o un banco; mueve solo la muñeca.',
    'Recorrido completo y bajada lenta.'
  ], [], ['Demasiado peso y mover los codos.']);
  g('pushdown', 'Extensión de tríceps en polea', [
    'De pie frente a la polea alta, codos pegados a los costados.',
    'Estira los codos hasta tener los brazos rectos.',
    'Vuelve hasta que los antebrazos queden algo por encima de la horizontal.'
  ], ['Con cuerda, separa las manos abajo.'], ['Mover los codos adelante y atrás.', 'Echar el peso del cuerpo encima.']);
  g('triceps_cabeza', 'Extensión de tríceps sobre la cabeza', [
    'Sujeta la mancuerna, la barra o la cuerda por encima de la cabeza.',
    'Bájala por detrás de la cabeza doblando los codos, que apuntan al frente.',
    'Estira los brazos hasta arriba.'
  ], ['Es la que más estira la cabeza larga del tríceps.'], ['Abrir mucho los codos.', 'Arquear la espalda baja.']);
  g('press_frances', 'Press francés', [
    'Tumbado en un banco con la barra Z o las mancuernas sobre el pecho, brazos estirados.',
    'Baja el peso hacia la frente (o justo por detrás de la cabeza) doblando solo los codos.',
    'Estira los codos para volver.'
  ], [], ['Mover los hombros (se convierte en un press).', 'Abrir los codos.']);
  g('patada', 'Patada de tríceps', [
    'Torso inclinado, con el brazo pegado al cuerpo y paralelo al suelo.',
    'Estira el codo hacia atrás hasta tener el brazo recto.',
    'Vuelve despacio sin mover el brazo.'
  ], [], ['Dejar caer el codo.', 'Balancear el peso.']);
  g('sentadilla', 'Sentadilla con barra', [
    'Barra sobre los trapecios (no sobre el cuello) y agarre firme.',
    'Pies a la anchura de los hombros o algo más, puntas un poco hacia fuera.',
    'Coge aire, aprieta el abdomen y baja llevando la cadera atrás y abajo, rodillas en la dirección de las puntas.',
    'Baja al menos hasta que la cadera quede a la altura de las rodillas.',
    'Sube empujando el suelo con el pecho arriba.'
  ], ['Peso repartido en todo el pie.', 'Pon los topes de seguridad del rack a la altura adecuada.'], ['Rodillas hacia dentro.', 'Levantar los talones.', 'Subir la cadera antes que el pecho.']);
  g('frontal', 'Sentadilla frontal', [
    'Barra apoyada sobre la parte delantera de los hombros, codos altos.',
    'Pies a la anchura de los hombros.',
    'Baja con el torso muy vertical hasta lo más profundo que controles.',
    'Sube manteniendo los codos arriba.'
  ], ['Trabaja más cuádriceps y menos espalda que la sentadilla trasera.'], ['Codos que caen y la barra rueda hacia delante.']);
  g('goblet', 'Sentadilla goblet / con mancuernas', [
    'Sujeta la mancuerna o kettlebell pegada al pecho (o sin peso, brazos al frente).',
    'Pies a la anchura de los hombros.',
    'Baja entre las piernas con el torso erguido, hasta donde mantengas buena técnica.',
    'Sube empujando el suelo.'
  ], ['Es la mejor sentadilla para aprender.', 'Abajo, los codos pueden empujar las rodillas hacia fuera.'], ['Levantar los talones.', 'Inclinarse mucho hacia delante.']);
  g('maquina_sent', 'Sentadilla en máquina (hack, péndulo, multipower)', [
    'Espalda bien apoyada (o el cinturón bien colocado en la belt squat) y pies a la anchura de los hombros.',
    'Quita los seguros y baja controlado al menos hasta 90° de rodilla.',
    'Sube sin bloquear del todo las rodillas.'
  ], ['Pies más bajos en la plataforma → más cuádriceps; más altos → más glúteo.'], ['Despegar la zona lumbar del respaldo.', 'Rodillas hacia dentro.']);
  g('prensa', 'Prensa de piernas', [
    'Siéntate con la espalda y la cadera bien apoyadas.',
    'Pies a la anchura de los hombros, en el centro de la plataforma.',
    'Quita los seguros y baja hasta unos 90° de rodilla o algo más, sin despegar la cadera.',
    'Empuja sin bloquear las rodillas.'
  ], ['Si la zona lumbar se despega del respaldo, has bajado demasiado.'], ['Bloquear las rodillas de golpe.', 'Despegar la cadera.']);
  g('extension', 'Extensión de cuádriceps', [
    'Ajusta el respaldo para que la rodilla quede alineada con el eje de la máquina y el rodillo sobre el tobillo.',
    'Estira las piernas del todo y aprieta un segundo.',
    'Baja despacio.'
  ], [], ['Dar tirones.', 'Levantar la cadera del asiento.']);
  g('curl_femoral', 'Curl femoral', [
    'Alinea la rodilla con el eje de la máquina y coloca el rodillo justo encima del talón.',
    'Dobla las rodillas llevando los talones hacia los glúteos.',
    'Vuelve despacio hasta casi estirar.'
  ], ['La versión sentada estira más los isquios.'], ['Levantar la cadera (tumbado).', 'Dejar caer el peso.']);
  g('bulgara', 'Sentadilla búlgara', [
    'De espaldas a un banco, apoya en él el empeine de un pie.',
    'El pie de delante, a un paso largo del banco.',
    'Baja la rodilla de atrás hacia el suelo con el torso estable.',
    'Sube empujando con el pie de delante.'
  ], ['Torso más inclinado → más glúteo; más vertical → más cuádriceps.'], ['Pie delantero demasiado cerca del banco.', 'Rodilla delantera hacia dentro.']);
  g('zancadas', 'Zancadas / step up', [
    'De pie, da un paso largo (adelante, atrás o caminando).',
    'Baja hasta que la rodilla de atrás casi toque el suelo, ambas rodillas a unos 90°.',
    'Empuja con el pie de delante para volver.'
  ], ['Step up: sube al cajón empujando solo con la pierna de arriba.'], ['Rodilla delantera hacia dentro.', 'Pasos demasiado cortos.']);
  g('pistol', 'Sentadilla a una pierna (pistol / sissy)', [
    'Pistol: de pie sobre una pierna con la otra estirada al frente.',
    'Baja controlado hasta el fondo y sube sin apoyar la otra pierna.',
    'Sissy: sujétate a algo, lleva las rodillas adelante y el torso atrás en línea con los muslos.'
  ], ['Al principio, ayúdate de un apoyo o baja a un banco.'], ['Dejarse caer abajo.']);
  g('hip_thrust', 'Hip thrust y puente de glúteo', [
    'Espalda alta apoyada en el borde de un banco (en el suelo para el puente) y la barra sobre la cadera con almohadilla.',
    'Pies a la anchura de la cadera; arriba, las rodillas deben quedar a 90°.',
    'Sube la cadera apretando los glúteos hasta que el torso quede paralelo al suelo.',
    'Baja controlado.'
  ], ['Barbilla hacia el pecho y costillas abajo: no arquees la espalda.'], ['Hiperextender la espalda baja arriba.', 'Empujar con las puntas de los pies.']);
  g('abductor', 'Abducción y patada de glúteo', [
    'Abductora: espalda apoyada, abre las piernas contra los cojines y vuelve despacio.',
    'Patada (máquina o polea): lleva la pierna atrás estirando la cadera, sin arquear la espalda.',
    'Aguanta un segundo la contracción.'
  ], [], ['Usar impulso.', 'Arquear la espalda baja.']);
  g('aductor', 'Aducción en máquina', [
    'Siéntate con la espalda apoyada y las piernas abiertas contra los cojines.',
    'Cierra las piernas apretando los aductores.',
    'Vuelve despacio hasta notar estiramiento.'
  ], [], ['Soltar el peso de golpe al abrir.']);
  g('gemelos', 'Elevación de gemelos', [
    'Puntas de los pies en el borde de un escalón o plataforma.',
    'Baja los talones todo lo posible para estirar.',
    'Sube a la punta de los pies lo más alto que puedas y aguanta un segundo.'
  ], ['Sentado → más sóleo. De pie, rodilla recta → más gemelo.'], ['Rebotar abajo.', 'Recorrido corto.']);
  g('crunch', 'Crunch abdominal', [
    'Tumbado con las rodillas dobladas (o de rodillas frente a la polea alta con la cuerda).',
    'Enrolla la columna llevando las costillas hacia la pelvis.',
    'Vuelve despacio sin relajar del todo.'
  ], ['Piensa en acortar el abdomen, no en tirar del cuello.'], ['Tirar de la cabeza con las manos.', 'En polea, moverse con la cadera en vez de con el abdomen.']);
  g('elev_piernas', 'Elevación de piernas', [
    'Cuélgate de la barra (o apóyate en las paralelas) con los hombros activos.',
    'Sube las rodillas, o las piernas rectas (más difícil), llevando la pelvis hacia arriba.',
    'Baja despacio sin balancearte.'
  ], ['Enrollar la pelvis al final es lo que trabaja de verdad el abdomen.'], ['Balancearse.', 'Subir solo las piernas sin mover la pelvis.']);
  g('plancha', 'Plancha', [
    'Antebrazos en el suelo bajo los hombros y cuerpo recto de cabeza a talones.',
    'Aprieta glúteos y abdomen y lleva las costillas hacia la pelvis.',
    'Aguanta respirando con normalidad.'
  ], ['Lateral: apoyo en un antebrazo, cadera alta y en línea.'], ['Cadera hundida o muy alta.', 'Aguantar la respiración.']);
  g('rueda', 'Rueda abdominal', [
    'De rodillas con la rueda bajo los hombros.',
    'Rueda hacia delante con la espalda neutra y el abdomen apretado, hasta donde controles.',
    'Vuelve tirando con el abdomen.'
  ], [], ['Hundir la zona lumbar.', 'Ir más lejos de lo que puedes controlar.']);
  g('core', 'Core (giros, dead bug, escaladores)', [
    'Giros rusos: sentado, torso inclinado atrás, gira el tronco de lado a lado.',
    'Dead bug: boca arriba, brazos al techo y rodillas a 90°; estira brazo y pierna contrarios sin despegar la zona lumbar.',
    'Escaladores: en posición de flexión, lleva las rodillas al pecho alternando rápido.'
  ], [], ['Arquear la zona lumbar.']);
  g('granjero', 'Paseo del granjero', [
    'Coge un peso pesado en cada mano.',
    'Hombros abajo, torso erguido y abdomen firme.',
    'Camina con pasos cortos y firmes la distancia o el tiempo marcado.'
  ], ['Trabaja agarre, trapecio y core.'], ['Inclinarse hacia un lado.']);
  g('swing', 'Swing con kettlebell', [
    'Kettlebell un poco por delante de los pies, pies algo más anchos que los hombros.',
    'Llévala entre las piernas haciendo una bisagra de cadera.',
    'Estira la cadera de golpe apretando los glúteos: la kettlebell sube hasta el pecho por inercia.',
    'Déjala caer y vuelve a la bisagra.'
  ], ['Es un movimiento de cadera, no una sentadilla ni un tirón de brazos.'], ['Subirla con los hombros.', 'Redondear la espalda.']);
  g('muscle_up', 'Muscle up', [
    'Agarre algo más cerrado que en una dominada.',
    'Dominada explosiva tirando de la barra hacia la cadera.',
    'Pasa rápido el torso por encima de la barra inclinándote hacia delante.',
    'Termina con un fondo hasta estirar los brazos.'
  ], ['Antes conviene dominar unas 10 dominadas estrictas y 10 fondos.'], ['Aprenderlo con kipping descontrolado.']);
  g('pino', 'Flexiones pike / en pino', [
    'Pike: manos en el suelo y cadera alta, formando una V invertida.',
    'Baja la cabeza entre las manos doblando los codos.',
    'En pino (contra la pared): baja la cabeza al suelo con control y empuja.'
  ], ['Son el “press militar” sin material.'], ['Abrir mucho los codos.']);
  g('salto', 'Salto al cajón', [
    'De pie frente al cajón, a medio paso.',
    'Carga con brazos y cadera y salta.',
    'Aterriza suave con las rodillas dobladas y baja andando.'
  ], ['Empieza con un cajón bajo.'], ['Bajar saltando hacia atrás con las piernas cansadas.']);
  g('trineo', 'Empuje de trineo', [
    'Manos en los postes y cuerpo inclinado unos 45°.',
    'Pasos cortos y potentes empujando con las piernas.',
    'Mantén la espalda recta durante todo el recorrido.'
  ], [], ['Pasos largos y lentos.']);
  g('balon', 'Lanzamiento de balón medicinal', [
    'De pie con el balón por encima de la cabeza.',
    'Lánzalo con fuerza contra el suelo usando abdomen y dorsales.',
    'Recógelo con una sentadilla y repite.'
  ], [], ['Redondear la espalda al recogerlo.']);
  g('cuerdas', 'Cuerdas de batalla', [
    'En media sentadilla, un extremo de la cuerda en cada mano.',
    'Haz ondas rápidas alternando brazos (o los dos a la vez).',
    'Trabaja por tiempo con descansos cortos.'
  ], [], ['Quedarse de pie con las piernas rectas.']);
  g('cardio', 'Cardio', [
    'Empieza suave 3–5 minutos.',
    'Cardio suave: ritmo al que puedas hablar. Intervalos: tramos intensos con descansos.',
    'Apunta tiempo y distancia para ver tu progreso.'
  ], ['2–3 sesiones suaves por semana ayudan a recuperar entre entrenos.'], []);
  g('calentamiento', 'Calentamiento y estiramientos', [
    '5–10 minutos de cardio suave y movilidad de las articulaciones que vas a usar.',
    'Haz series de aproximación antes del primer ejercicio pesado.',
    'Estiramientos: mejor al terminar, 20–30 s cada uno y sin dolor.'
  ], [], []);
  g('general', 'Técnica general', [
    'Calienta con una o dos series ligeras del mismo ejercicio.',
    'Baja controlado (2–3 segundos) y sube con decisión.',
    'Haz el recorrido completo que permita tu cuerpo sin dolor.',
    'Para la serie cuando la técnica empiece a romperse.'
  ], ['Si es una máquina, ajústala para que la articulación que mueves quede alineada con su eje.'], ['Usar impulso para mover más peso.']);

  var RULES = [
    [/^Bench Press - Close Grip/, 'banca_cerrada'], [/^(Incline|Decline) Bench Press \(Dumbbell\)|^Bench Press \(Dumbbell\)/, 'banca_mancuernas'],
    [/^Incline Bench Press/, 'press_inclinado'], [/^(Decline )?Bench Press/, 'banca'], [/Chest Press/, 'press_maquina'],
    [/^Rear Delt/, 'pajaros'], [/Fly|Butterfly|Crossover/, 'aperturas'], [/Pike Push|Handstand Push/, 'pino'], [/Push Up/, 'flexiones'],
    [/Bench Dip/, 'fondos_banco'], [/Dip/, 'fondos'], [/^Pullover/, 'pullover'], [/Muscle Up/, 'muscle_up'], [/Pull Up|Chin Up/, 'dominadas'],
    [/Straight Arm/, 'jalon_rectos'], [/Pulldown/, 'jalon'], [/Inverted Row/, 'remo_invertido'], [/Cable Row|Seated Row|Iso-Lateral (High )?Row/, 'remo_polea'],
    [/Upright Row/, 'menton'], [/Row \(Barbell\)|Pendlay|T Bar|Meadows/, 'remo_barra'], [/Dumbbell Row|Row \(Dumbbell\)|Chest Supported/, 'remo_mancuerna'],
    [/Face Pull/, 'face_pull'], [/Pull Apart/, 'pull_apart'], [/Shrug/, 'encogimientos'],
    [/Sumo Deadlift/, 'sumo'], [/Trap Bar/, 'trap'], [/Romanian|Stiff Leg|Good Morning|Pull Through/, 'bisagra'], [/Deadlift|Rack Pull/, 'peso_muerto'],
    [/Back Extension/, 'hiper'], [/Glute Ham|Nordic/, 'nordico'], [/Power Clean/, 'cargada'], [/Landmine/, 'landmine'],
    [/Overhead Press \((Barbell|Smith Machine)\)|Seated Overhead Press \(Barbell\)|Push Press/, 'press_militar'], [/Shoulder Press|Overhead Press|Arnold/, 'press_hombro'],
    [/Lateral Raise/, 'laterales'], [/Front Raise/, 'frontales'], [/Leg Curl/, 'curl_femoral'], [/Hammer Curl/, 'martillo'], [/Preacher|Spider|Concentration/, 'predicador'],
    [/Incline Curl/, 'curl_inclinado'], [/Reverse Curl|Wrist Curl/, 'antebrazo'], [/Curl/, 'curl'],
    [/Overhead Triceps|Triceps Extension \((Dumbbell|Barbell)\)/, 'triceps_cabeza'], [/Pushdown|Triceps Extension/, 'pushdown'], [/Skullcrusher/, 'press_frances'], [/Triceps Kickback/, 'patada'],
    [/Front Squat/, 'frontal'], [/Goblet|Squat \(Dumbbell\)|Squat \(Bodyweight\)/, 'goblet'], [/Hack|Pendulum|Belt Squat|Squat \(Smith/, 'maquina_sent'],
    [/Pistol|Sissy/, 'pistol'], [/Bulgarian/, 'bulgara'], [/Squat/, 'sentadilla'], [/Leg Press/, 'prensa'], [/Leg Extension/, 'extension'],
    [/Lunge|Step Up/, 'zancadas'], [/Hip Thrust|Glute Bridge/, 'hip_thrust'], [/Kickback|Abduction/, 'abductor'], [/Adduction/, 'aductor'], [/Calf/, 'gemelos'],
    [/Crunch|Sit Up/, 'crunch'], [/Leg Raise|Knee Raise/, 'elev_piernas'], [/Plank/, 'plancha'], [/Ab Wheel/, 'rueda'], [/Russian Twist|Dead Bug|Mountain Climber/, 'core'],
    [/Farmers/, 'granjero'], [/Kettlebell Swing/, 'swing'], [/Box Jump/, 'salto'], [/Sled/, 'trineo'], [/Medicine Ball/, 'balon'], [/Battle Rope/, 'cuerdas'],
    [/Warm Up|Stretching/, 'calentamiento']
  ];
  function guideFor(en) {
    if (!en) return GUIDES.general;
    var n = en.like || en.hevy || en.key || '';
    for (var i = 0; i < RULES.length; i++) if (RULES[i][0].test(n)) return GUIDES[RULES[i][1]];
    if (en.kind === 'd' || en.cat === 'x') return GUIDES.cardio;
    return GUIDES.general;
  }
  root.GUIDES = { all: GUIDES, guideFor: guideFor };
})(window);
