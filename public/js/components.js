class MiNavbar extends HTMLElement {
  connectedCallback() {
    const activo = this.getAttribute("activo") || "";

    const enlaces = [
      { texto: "Inicio", href: "./inicio.html" },
      { texto: "Procesos", href: "./procesos.html" },
      { texto: "Trabajadores", href: "./trabajadores.html" },
      { texto: "Sufragio", href: "./sufragio.html" },
    ];

    this.innerHTML = /*html*/ `
      <header class="navbar">
        <div class="contenedor navbar__interior">
          <a class="navbar__marca" href="./index.html">SOLPERU</a>

          <nav class="navbar__enlaces">
            ${enlaces
              .map(
                (enlace) => /*html*/ `
                <a href="${enlace.href}" class=${enlace.texto.toLowerCase() === activo ? "activo" : ""}>
                  ${enlace.texto}
                </a>`,
              )
              .join("")}
          </nav>
        </div>
      </header>
    `;
  }
}

customElements.define("mi-navbar", MiNavbar);
