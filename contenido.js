// contenido.js — TODO lo que sale en la página principal (index.html).
// Para agregar algo nuevo se edita SOLO este archivo:
//   · Un capítulo de la historieta → una línea en `capitulos` (la carpeta capitulos/camila-capNN debe existir
//     y estar en capitulos/leer.html: node herramientas/armar-lector.mjs desde capitulos/).
//   · Un video → una línea en `videos`. Pega el link de YouTube en `youtube` (se ve dentro de la página)
//     o el del reel en `instagram` (abre Instagram). Si no tiene ninguno, la tarjeta manda al perfil.
//   · Después: node portada/armar-miniaturas.mjs   (hace las miniaturas nuevas que falten).
// `marcador` es lo que dice el último episodio publicado (día y glow-up). Cuando `dia` llega a `boda`, la portada dice que ya no
// falta nada; `nuevaHistoria` es la fecha que anuncia entonces (con "" solo dice que Daniela ya se casó).

window.CONTENIDO = {
  marcador: { dia: 30, glowup: 100, boda: 30, nuevaHistoria: "2 de enero" },

  // Si cambias un enlace aquí, cámbialo también en links/index.html (la página para la bio).
  redes: [
    { red: "instagram", nombre: "Instagram", usuario: "@camiglowup1", url: "https://www.instagram.com/camiglowup1/" },
    { red: "youtube", nombre: "YouTube", usuario: "@Pixelanimation-d", url: "https://www.youtube.com/@Pixelanimation-d" },
    { red: "tiktok", nombre: "TikTok", usuario: "@camiglowup1", url: "https://www.tiktok.com/@camiglowup1" },
  ],

  // num = número del capítulo; dia = el día de la serie que cuenta.
  // Un especial lleva `especial` en vez de `dia`; un capítulo sin votación al final, `sinVotacion: true`.
  capitulos: [
    { num: 1, dia: 0, titulo: "Treinta días", carpeta: "camila-cap01", paginas: 18 },
    { num: 2, dia: 1, titulo: "El pelo", carpeta: "camila-cap02", paginas: 19 },
    { num: 3, dia: 2, titulo: "La piel", carpeta: "camila-cap03", paginas: 20 },
    { num: 4, dia: 3, titulo: "La ropa", carpeta: "camila-cap04", paginas: 22 },
    { num: 5, dia: 4, titulo: "¿Me reconocen?", carpeta: "camila-cap05", paginas: 28 },
    { num: 6, dia: 5, titulo: "¿Le da su número?", carpeta: "camila-cap06", paginas: 21 },
    { num: 7, dia: 6, titulo: "Fideos a domicilio", carpeta: "camila-cap07", paginas: 26 },
    { num: 8, dia: 7, titulo: "De orugas a mariposas", carpeta: "camila-cap08", paginas: 29 },
    { num: 9, dia: 8, titulo: "Prohibido tocar", carpeta: "camila-cap09", paginas: 31 },
    { num: 10, dia: 9, titulo: "Esconderlo no es arreglarlo", carpeta: "camila-cap10", paginas: 27 },
    { num: 11, dia: 10, titulo: "Comer sano sale caro", carpeta: "camila-cap11", paginas: 23 },
    { num: 12, dia: 11, titulo: "La primera venta", carpeta: "camila-cap12", paginas: 32 },
    { num: 13, dia: 12, titulo: "Esta vez sí era un perchero", carpeta: "camila-cap13", paginas: 25 },
    { num: 14, dia: 13, titulo: "Velocidad Camila", carpeta: "camila-cap14", paginas: 30 },
    { num: 15, dia: 14, titulo: "La de los lentes con cinta", carpeta: "camila-cap15", paginas: 28 },
    { num: 16, dia: 15, titulo: "Le pedí matrimonio por accidente", carpeta: "camila-cap16", paginas: 40 },
    { num: 17, dia: 16, titulo: "El chat equivocado", carpeta: "camila-cap17", paginas: 24 },
    { num: 18, dia: 17, titulo: "Yo maquillo a todas", carpeta: "camila-cap18", paginas: 30 },
    { num: 19, dia: 18, titulo: "Igualita a Valeria", carpeta: "camila-cap19", paginas: 27 },
    { num: 20, dia: 19, titulo: "¿Te conozco?", carpeta: "camila-cap20", paginas: 23 },
    { num: 21, dia: 20, titulo: "Cero pisotones", carpeta: "camila-cap21", paginas: 20 },
    { num: 22, dia: 21, titulo: "Fideo, el espía", carpeta: "camila-cap22", paginas: 27 },
    { num: 23, dia: 22, titulo: "Te mentí", carpeta: "camila-cap23", paginas: 46 },
    { num: 24, dia: 23, titulo: "La foto de novios", carpeta: "camila-cap24", paginas: 25 },
    { num: 25, dia: 24, titulo: "¿Quieres ser mi dama de honor?", carpeta: "camila-cap25", paginas: 33 },
    { num: 26, dia: 25, titulo: "Lista para la boda", carpeta: "camila-cap26", paginas: 37 },
    { num: 27, dia: 26, titulo: "Esta sí soy yo", carpeta: "camila-cap27", paginas: 42 },
    { num: 28, dia: 27, titulo: "Malas energías… silenciadas", carpeta: "camila-cap28", paginas: 29 },
    { num: 29, dia: 28, titulo: "¿Amigas?", carpeta: "camila-cap29", paginas: 32 },
    { num: 30, dia: 29, titulo: "No estás invitada", carpeta: "camila-cap30", paginas: 34, sinVotacion: true },
    { num: 31, dia: 30, titulo: "La boda", carpeta: "camila-cap31", paginas: 60 },
    { num: 32, especial: "Especial de Navidad: 24 de diciembre, dos días después de la boda", titulo: "Fideos con salsa", carpeta: "camila-cap32", paginas: 51 },
    { num: 33, especial: "Especial de Año Nuevo: 31 de diciembre", titulo: "Se te cayó la uva", carpeta: "camila-cap33", paginas: 52 },
  ],

  // tipo: "episodio", "extra" (escena extra) o "especial" (video sin número de día). archivo = nombre del video en Series tiktok/Camila
  // (solo para hacer la miniatura; el video NO se sube a la página).
  // Un video acostado lleva `horizontal: true` (el reproductor se pone ancho) y, para que su miniatura salga vertical, `segundo` y
  // `recorte` (ancho:alto:x:y del pedazo, en proporción 9:16).
  videos: [
    { id: "ep00", dia: 0, tipo: "episodio", titulo: "Treinta días", archivo: "Camila_Ep0_30dias.mp4", youtube: "https://youtube.com/shorts/QraeCimVdAY", instagram: "" },
    { id: "ex01", dia: 0, tipo: "extra", titulo: "El columpio", archivo: "Camila_Extra1_Cepillo.mp4", youtube: "", instagram: "" },
    { id: "ep01", dia: 1, tipo: "episodio", titulo: "El pelo", archivo: "Camila_Ep1_Pelo.mp4", youtube: "https://youtube.com/shorts/3OrITFR5tIs", instagram: "" },
    { id: "ex02", dia: 1, tipo: "extra", titulo: "La crema perdida", archivo: "Camila_Extra2_Crema.mp4", youtube: "", instagram: "" },
    { id: "ep02", dia: 2, tipo: "episodio", titulo: "La piel", archivo: "Camila_Ep2_Piel.mp4", youtube: "https://youtube.com/shorts/NvFxPkBIIEw", instagram: "" },
    { id: "ex03", dia: 2, tipo: "extra", titulo: "Contestar el visto", archivo: "Camila_Extra3_Visto.mp4", youtube: "", instagram: "" },
    { id: "ep03", dia: 3, tipo: "episodio", titulo: "La ropa", archivo: "Camila_Ep3_Ropa.mp4", youtube: "https://youtube.com/shorts/49F3Zbe4XQA", instagram: "" },
    { id: "ex04", dia: 3, tipo: "extra", titulo: "El moño robado", archivo: "Camila_Extra4_Mono.mp4", youtube: "", instagram: "" },
    { id: "ep04", dia: 4, tipo: "episodio", titulo: "¿Me reconocen?", archivo: "Camila_Ep4_Reconocen.mp4", youtube: "https://youtube.com/shorts/ds_vL3kGZ6A", instagram: "" },
    { id: "ex05", dia: 4, tipo: "extra", titulo: "La pantufla perdida", archivo: "Camila_Extra5_Pantufla.mp4", youtube: "", instagram: "" },
    { id: "ep05", dia: 5, tipo: "episodio", titulo: "¿Le da su número?", archivo: "Camila_Ep5_Lentes.mp4", youtube: "https://youtube.com/shorts/zY4zCR80i6Y", instagram: "" },
    { id: "ex06", dia: 5, tipo: "extra", titulo: "Todo en HD", archivo: "Camila_Extra6_HD.mp4", youtube: "", instagram: "" },
    { id: "ep06", dia: 6, tipo: "episodio", titulo: "Fideos a domicilio", archivo: "Camila_Ep6_Fideos.mp4", youtube: "https://youtube.com/shorts/8U06Nm3TrDw", instagram: "" },
    { id: "ex07", dia: 6, tipo: "extra", titulo: "Mientras tanto, en los fideos", archivo: "Camila_Extra7_Fideos.mp4", youtube: "", instagram: "" },
    { id: "ex08", dia: 6, tipo: "extra", titulo: "El ensayo", archivo: "Camila_Extra8_Ensayo.mp4", youtube: "", instagram: "" },
    { id: "ep07", dia: 7, tipo: "episodio", titulo: "De orugas a mariposas", archivo: "Camila_Ep7_Cejas.mp4", youtube: "https://youtube.com/shorts/6XFwwrs7FXM", instagram: "" },
    { id: "ex09", dia: 7, tipo: "extra", titulo: "Mientras tanto, Mateo", archivo: "Camila_Extra9_Mateo.mp4", youtube: "", instagram: "" },
    { id: "ep08", dia: 8, tipo: "episodio", titulo: "Prohibido tocar", archivo: "Camila_Ep8_Unas.mp4", youtube: "https://youtube.com/shorts/8Rr5zIh15xM", instagram: "" },
    { id: "ex10", dia: 8, tipo: "extra", titulo: "Mientras tanto, Valeria", archivo: "Camila_Extra10_Valeria.mp4", youtube: "", instagram: "" },
    { id: "ex11", dia: 8, tipo: "extra", titulo: "Mientras tanto, Mateo", archivo: "Camila_Extra11_Mateo.mp4", youtube: "", instagram: "" },
    { id: "ep09", dia: 9, tipo: "episodio", titulo: "Esconderlo no es arreglarlo", archivo: "Camila_Ep9_Cuarto.mp4", youtube: "https://youtube.com/shorts/gX2ee-rTKuo", instagram: "" },
    { id: "ex12", dia: 9, tipo: "extra", titulo: "Mientras tanto, el señor de los fideos", archivo: "Camila_Extra12_Fideos.mp4", youtube: "", instagram: "" },
    { id: "ep10", dia: 10, tipo: "episodio", titulo: "Comer sano sale caro", archivo: "Camila_Ep10_ComerSano.mp4", youtube: "https://youtube.com/shorts/xkPHG-RKCg8", instagram: "" },
    { id: "ep11", dia: 11, tipo: "episodio", titulo: "La primera venta", archivo: "Camila_Ep11_PrimeraVenta.mp4", youtube: "https://youtube.com/shorts/oxhcN3KssCA", instagram: "" },
    { id: "ex13", dia: 11, tipo: "extra", titulo: "Mientras tanto, la jefa", archivo: "Camila_Extra13_Jefa.mp4", youtube: "", instagram: "" },
    { id: "ex14", dia: 11, tipo: "extra", titulo: "Mientras tanto, Valeria", archivo: "Camila_Extra14_Valeria.mp4", youtube: "", instagram: "" },
    { id: "ep12", dia: 12, tipo: "episodio", titulo: "Esta vez sí era un perchero", archivo: "Camila_Ep12_Baile.mp4", youtube: "https://youtube.com/shorts/JlJgdUNPrII", instagram: "" },
    { id: "ex15", dia: 12, tipo: "extra", titulo: "¿Y si me dice que no?", archivo: "Camila_Extra15_Mateo.mp4", youtube: "", instagram: "" },
    { id: "ep13", dia: 13, tipo: "episodio", titulo: "Velocidad Camila", archivo: "Camila_Ep13_VelocidadCamila.mp4", youtube: "https://youtube.com/shorts/cyTwpjUzKOQ", instagram: "" },
    { id: "ex16", dia: 13, tipo: "extra", titulo: "Mientras tanto, Mateo", archivo: "Camila_Extra16_Mateo.mp4", youtube: "", instagram: "" },
    { id: "ex17", dia: 13, tipo: "extra", titulo: "El pajarito cupido", archivo: "Camila_Extra17_Cupido.mp4", youtube: "", instagram: "" },
    { id: "ep14", dia: 14, tipo: "episodio", titulo: "La de los lentes con cinta", archivo: "Camila_Ep14_LentesConCinta.mp4", youtube: "https://youtube.com/shorts/enb_pkrqkDM", instagram: "" },
    { id: "ep15", dia: 15, tipo: "episodio", titulo: "Le pedí matrimonio por accidente", archivo: "Camila_Ep15_MatrimonioPorAccidente.mp4", youtube: "", instagram: "" },
    { id: "ex18", dia: 15, tipo: "extra", titulo: "La vecina nueva", archivo: "Camila_Extra18_VecinaNueva.mp4", youtube: "", instagram: "" },
    { id: "ex19", dia: 15, tipo: "extra", titulo: "La primera amiga en la ciudad", archivo: "Camila_Extra19_Universidad.mp4", youtube: "", instagram: "" },
    { id: "ep16", dia: 16, tipo: "episodio", titulo: "El chat equivocado", archivo: "Camila_Ep16_ChatEquivocado.mp4", youtube: "", instagram: "" },
    { id: "ep17", dia: 17, tipo: "episodio", titulo: "Yo maquillo a todas", archivo: "Camila_Ep17_Maquillaje.mp4", youtube: "", instagram: "" },
    { id: "ex20", dia: 17, tipo: "extra", titulo: "La otra versión", archivo: "Camila_Extra20_OtraVersion.mp4", youtube: "", instagram: "" },
    { id: "ep18", dia: 18, tipo: "episodio", titulo: "Igualita a Valeria", archivo: "Camila_Ep18_Peinado.mp4", youtube: "", instagram: "" },
    { id: "ex21", dia: 18, tipo: "extra", titulo: "Mientras tanto, Daniela", archivo: "Camila_Extra21_Daniela.mp4", youtube: "", instagram: "" },
    { id: "ex22", dia: 18, tipo: "extra", titulo: "Mientras tanto, Mateo", archivo: "Camila_Extra22_Mateo.mp4", youtube: "", instagram: "" },
    { id: "ep19", dia: 19, tipo: "episodio", titulo: "¿Te conozco?", archivo: "Camila_Ep19_TeConozco.mp4", youtube: "", instagram: "" },
    { id: "ep20", dia: 20, tipo: "episodio", titulo: "Cero pisotones", archivo: "Camila_Ep20_CeroPisotones.mp4", youtube: "", instagram: "" },
    { id: "ep21", dia: 21, tipo: "episodio", titulo: "Fideo, el espía", archivo: "Camila_Ep21_Fideo.mp4", youtube: "", instagram: "" },
    { id: "ex23", dia: 21, tipo: "extra", titulo: "Mientras tanto, Valeria", archivo: "Camila_Extra23_Valeria.mp4", youtube: "", instagram: "" },
    { id: "ex24", dia: 21, tipo: "extra", titulo: "Mientras tanto, Daniela", archivo: "Camila_Extra24_Daniela.mp4", youtube: "", instagram: "" },
    { id: "ep22a", dia: 22, tipo: "episodio", titulo: "Te mentí (parte 1)", archivo: "Camila_Ep22_Parte1_TeMenti.mp4", youtube: "", instagram: "" },
    { id: "ep22b", dia: 22, tipo: "episodio", titulo: "Lo que Camila nunca vio (parte 2)", archivo: "Camila_Ep22_Parte2_LoQueNuncaVi.mp4", youtube: "", instagram: "" },
    { id: "ex25", dia: 22, tipo: "extra", titulo: "Mientras tanto, Daniela: la casa azul", archivo: "Camila_Extra25_Daniela.mp4", youtube: "", instagram: "" },
    { id: "ep23", dia: 23, tipo: "episodio", titulo: "La foto de novios", archivo: "Camila_Ep23_LaFotoDeNovios.mp4", youtube: "", instagram: "" },
    { id: "ep24", dia: 24, tipo: "episodio", titulo: "¿Quieres ser mi dama de honor?", archivo: "Camila_Ep24_DamaDeHonor.mp4", youtube: "", instagram: "" },
    { id: "ep25", dia: 25, tipo: "episodio", titulo: "Lista para la boda", archivo: "Camila_Ep25_ListaParaLaBoda.mp4", youtube: "", instagram: "" },
    { id: "es01", dia: 25, tipo: "especial", titulo: "Elige mi maquillaje", archivo: "Camila_Especial_EligeMiMaquillaje.mp4", youtube: "", instagram: "" },
    { id: "ep26", dia: 26, tipo: "episodio", titulo: "Esta sí soy yo", archivo: "Camila_Ep26_EstaSiSoyYo.mp4", youtube: "", instagram: "" },
    { id: "ex26", dia: 26, tipo: "extra", titulo: "Así se conocieron", archivo: "Camila_Extra26_AsiSeConocieron.mp4", youtube: "", instagram: "" },
    { id: "ex27", dia: 26, tipo: "extra", titulo: "Así le pidió matrimonio", archivo: "Camila_Extra27_LaPedida.mp4", youtube: "", instagram: "" },
    { id: "ep27", dia: 27, tipo: "episodio", titulo: "Malas energías… silenciadas", archivo: "Camila_Ep27_MalasEnergiasSilenciadas.mp4", youtube: "", instagram: "" },
    { id: "ep30", dia: 30, tipo: "episodio", titulo: "La boda", archivo: "Camila_Ep30_LaBoda_YouTube.mp4", youtube: "https://youtu.be/DeeWoUfmVmQ", instagram: "", horizontal: true, segundo: 41.5, recorte: "506:900:450:60" },
  ],
};
