class MiNavbar extends HTMLElement {
  connectedCallback() {
    this.innerHTML = /*html*/ `
      <nav style="background: #222; color: white; padding: 1rem;">
        <a href="/index.html" style="color: white; margin-right: 15px;">Inicio</a>
        <a href="/productos.html" style="color: white; margin-right: 15px;">Productos</a>
        <a href="/contacto.html" style="color: white;">Contacto</a>
      </nav>
    `;
  }
}

class MiFooter extends HTMLElement {
  connectedCallback() {
    this.innerHTML = /*html*/ `
      <footer style="background: #eee; padding: 1rem; margin-top: 2rem; text-align: center;">
        <p>© 2026 Mi Proyecto - Todos los derechos reservados</p>
      </footer>
    `;
  }
}

customElements.define("mi-navbar", MiNavbar);
customElements.define("mi-footer", MiFooter);
