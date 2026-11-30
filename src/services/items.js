
import { getApi } from "./api/api.js";
import { getApiByName } from "./api/api.js";

let currentPage = 0;
let counter = 0;

// Dá um fetch em todos os items
async function getItems(page = '0', limit = null) {
    let response;
    if (limit == null) {
        response = await getApi('items', page);
    } else {
        response = await getApi('items', page, limit);
    }
    return response;
}

async function getItemByName(name) {
    const response = await getApiByName('items', encodeURI(name));

    return response;
}

function openItemModal() {
    const modal = document.querySelector('.dialog');
    modal.showModal();
}

function closeItemModal() {
    const modal = document.querySelector('.dialog');
    modal.close();
}

function placeInfoDialog(item) {
    const diagDivChildren = document.querySelector('.details').children;

    diagDivChildren[0].textContent = item.name;

    if (item.image != null && document.querySelector('.picture_dialog').src != '') {
        document.querySelector('.picture_dialog').style.display = "block";
        document.querySelector('.picture_dialog').src = item.image;
    } else {
        document.querySelector('.picture_dialog').style.display = "none";
        const p = document.createElement('p');
        p.textContent = 'No image avaliable :(';
        p.className = 'no_image';
        document.querySelector('.figure_dialog').appendChild(p);
    }

    diagDivChildren[3].textContent = item.description;
    diagDivChildren[5].textContent = item.type;
    diagDivChildren[7].textContent = item.effect;
}

function clearInfoDialog() {
    const diagDivChildren = document.querySelector('.details').children;

    diagDivChildren[0].textContent = ''

    if (document.querySelector('.no_image') != null) {
        const p = document.querySelector('.no_image');
        p.remove();
    }

    diagDivChildren[2].textContent = '';
    diagDivChildren[3].textContent = '';
    diagDivChildren[4].textContent = '';
}

// Gera o card com informações dos items
async function genCard(page) {
    const fetchTemplate = await fetch('../../components/cardTemplate.html')
    if (!fetchTemplate.ok) {
        console.log('Couldn\'t load card template');
    }
    const html = await fetchTemplate.text();

    const parser = new DOMParser();
    const docTemplate = parser.parseFromString(html, 'text/html');

    const cardTemplate = docTemplate.querySelector('.card');

    const response = await getItems(page);

    const items = response.data;

    for (let item of items) {
        const card = cardTemplate.cloneNode(true);

        card.id = counter;
        counter++;

        card.querySelector('.name').textContent = item.name;
        if (item.image != null) {
            card.querySelector('.picture').src = item.image;
        } else {
            card.querySelector('.picture').remove();
            const p = document.createElement('p');
            p.textContent = 'No image avaliable :(';
            card.querySelector('.figure').appendChild(p);
        }

        card.querySelector('.see_more_btn').addEventListener('click', () => {
            openItemModal();
            placeInfoDialog(item);
        });

        document.querySelector('.items_container').appendChild(card);
    }
}

async function genCardByName(items) {
    const fetchTemplate = await fetch('../../components/cardTemplate.html')
    if (!fetchTemplate.ok) {
        console.log('Couldn\'t load card template');
    }
    const html = await fetchTemplate.text();

    const parser = new DOMParser();
    const docTemplate = parser.parseFromString(html, 'text/html');

    const cardTemplate = docTemplate.querySelector('.card');

    for (let item of items.data) {
        const existingCard = Array.from(
            document.querySelectorAll('.card')
        ).some(card =>
            card.dataset.itemId === String(item.id)
        );

        if (existingCard) return;
        const card = cardTemplate.cloneNode(true);

        card.id = counter;
        counter++;

        card.querySelector('.name').textContent = item.name;
        if (item.image != null) {
            card.querySelector('.picture').src = item.image;
        } else {
            card.querySelector('.picture').remove();
            const p = document.createElement('p');
            p.textContent = 'No image avaliable :(';
            card.querySelector('.figure').appendChild(p);
        }

        card.querySelector('.see_more_btn').addEventListener('click', () => {
            openItemModal();
            placeInfoDialog(item);
        });

        document.querySelector('.items_container').appendChild(card);
    }
}

async function getMoreItems(currentPage) {
    const nextPage = currentPage + 1;
    await genCard(nextPage);
}

function removeCards() {
    const cards = document.querySelectorAll('.card');

    cards.forEach(element => {
        element.remove();
    });
}

async function setSearchTextInput() {
    document.getElementById('search').addEventListener('input', async () => {
        const currentValue = document.getElementById('search').value.toLowerCase().trim();

        if (currentValue === '') {
            removeCards();
            genCard();
            return;
        }

        const items = await getItemByName(currentValue);

        // Remove previously generated cards
        removeCards();

        // Generate only the cards matching the search
        genCardByName(items);
    });
}

async function itemsMain() {
    await genCard(currentPage);

    document.querySelector('.load_more_btn').addEventListener('click', () => {
        getMoreItems(currentPage)
        currentPage += 1
    });

    document.querySelector('.close_dialog').addEventListener('click', () => {
        closeItemModal();
        clearInfoDialog();
    });

    setSearchTextInput();
}

itemsMain();
