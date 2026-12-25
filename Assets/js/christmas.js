// Navidad en el menú principal: música, gorros, noticia y botón de versión. Solo en diciembre.
// La guirnalda y la nieve son de christmas-lite.js, que comparten todas las páginas.
class ChristmasEffects {
    constructor() {
        this.today = new Date();
        this.isDecember = this.today.getMonth() === 11;
        this.christmasMusic = document.getElementById('christmasMusic');
        this.bgMusic = document.getElementById('bgMusic');
    }

    init() {
        if (!this.isDecember) return;
        this.applyTheme();
        this.addHats();
        this.addNews();
    }

    getActiveMusic() {
        return this.isDecember && this.christmasMusic ? this.christmasMusic : this.bgMusic;
    }

    // Título y texto de la noticia según el día
    message() {
        const day = this.today.getDate(), left = n => n === 1 ? 'Falta 1 día' : `Faltan ${n} días`;
        if (day < 24) return ['🎄 ¡Ya llega la Navidad!', left(25 - day)];
        if (day === 24) return ['🎄 ¡Es Nochebuena!', 'Mañana es Navidad'];
        if (day === 25) return ['🎁 ¡Feliz Navidad!', 'De parte de todo el equipo'];
        return ['🎆 ¡Felices fiestas!', `${left(32 - day)} para ${this.today.getFullYear() + 1}`];
    }

    addNews() {
        const carousel = document.getElementById('newsCarousel');
        if (!carousel) return;
        const [title, text] = this.message();
        const item = document.createElement('div');
        item.className = 'mod-item christmas-news';
        item.innerHTML = `
            <img src="images/samyholaholanavideña.png" alt="Samy con gorro navideño" class="mod-thumbnail">
            <div class="mod-info">
                <p class="mod-name">${title}</p>
                <p class="mod-date">${text}</p>
            </div>
        `;
        carousel.prepend(item);
    }

    addHats() {
        const icon = document.getElementById('gameIcon');
        if (icon) icon.src = 'images/samyholaholanavideña.png';
        const logo = document.getElementById('sonicLogo');
        if (logo) {
            const hat = new Image();
            hat.src = 'images/gorro-navidad.webp';
            hat.alt = '';
            hat.className = 'logo-hat';
            logo.append(hat);
        }
    }

    applyTheme() {
        const style = document.createElement('style');
        style.textContent = `
            .version-btn, .news-section { box-shadow: 0 0 10px #e0202a !important; }
            .version-btn button, .news-title, .news-toggle, .mod-name { color: #ff4a4a !important; }
            /* Va en CSS porque el texto del botón se escribe al cargar updates.json */
            #updateBtn::after { content: ' · Navidad 🎄'; }
            .christmas-news .mod-thumbnail { object-fit: contain; background: linear-gradient(#0b1730, #2b4a78); }
            .carousel-btn { background: rgba(224, 32, 42, .2) !important; color: #ff4a4a !important; }
            .carousel-btn:hover { background: rgba(224, 32, 42, .4) !important; }
            .carousel-indicator.active { background: #ff4a4a !important; }
            .game-button { width: 80px !important; height: 80px !important; }
            .game-button img {
                width: 100% !important; height: 100% !important; object-fit: contain !important;
                filter: drop-shadow(0 0 8px #e0202a) !important;
            }
            .logo-hat.logo-hat {
                position: absolute; left: 0; top: 0; width: 24%; height: auto; max-width: none; max-height: none;
                transform: translate(-38%, -52%) rotate(-20deg); filter: drop-shadow(0 2px 3px #000); pointer-events: none;
            }
            @media (max-height: 500px) { #updateBtn::after { content: ' 🎄'; } }
            @media (max-width: 600px) {
                .sonic-logo { position: relative; }
                .game-button { width: 60px !important; height: 60px !important; }
            }
        `;
        document.head.append(style);
    }
}

window.ChristmasEffects = ChristmasEffects;
