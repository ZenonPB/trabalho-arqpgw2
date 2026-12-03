
import { getApi } from "./api/api.js";

const PREVIEW_LIMIT = 3;

async function loadPreview(endpoint, containerId, pageUrl) {
    const container = document.querySelector(containerId);

    try {
        const response = await getApi(endpoint, 0, PREVIEW_LIMIT);

        const templateResponse = await fetch("/src/components/cardTemplate.html");

        if (!templateResponse.ok) {
            throw new Error("Não foi possível carregar o template dos cards.");
        }

        const html = await templateResponse.text();

        const parser = new DOMParser();
        const templateDocument = parser.parseFromString(html, "text/html");
        const cardTemplate = templateDocument.querySelector(".card");

        if (!cardTemplate) {
            throw new Error("Template de card não encontrado.");
        }

        container.innerHTML = "";

        const items = response.data.slice(0, PREVIEW_LIMIT);

        if (items.length === 0) {
            container.innerHTML = "<p>Nenhum registro encontrado.</p>";
            return;
        }

        items.forEach(item => {
            const card = cardTemplate.cloneNode(true);

            card.querySelector(".name").textContent = item.name;

            const picture = card.querySelector(".picture");

            if (item.image) {
                picture.src = item.image;
                picture.alt = item.name;
            } else {
                picture.remove();

                const message = document.createElement("p");
                message.textContent = "Imagem indisponível";
                message.className = "no_image";

                card.querySelector(".figure").appendChild(message);
            }

            const button = card.querySelector(".see_more_btn");

            button.textContent = "Explorar acervo";

            button.addEventListener("click", () => {
                window.location.href = pageUrl;
            });

            container.appendChild(card);
        });

    } catch (error) {
        console.error(`Erro ao carregar prévia de ${endpoint}:`, error);
        container.innerHTML = "<p>Não foi possível carregar os registros.</p>";
    }
}

async function homeMain() {
    await Promise.all([
        loadPreview(
            "bosses",
            "#preview-bosses",
            "/src/pages/bosses/bosses.html"
        ),

        loadPreview(
            "weapons",
            "#preview-weapons",
            "/src/pages/weapons/weapons.html"
        ),

        loadPreview(
            "items",
            "#preview-items",
            "/src/pages/items/items.html"
        )
    ]);
}

homeMain();
