"use strict";
// Muestra del sistema de diseño: solo cambia el tema de la página de muestra.
document.getElementById("tema").addEventListener("fx-tab",e=>{document.documentElement.dataset.tema=/oscuro/i.test(e.detail)?"oscuro":"claro"});
