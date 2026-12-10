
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
    const modal = document.querySelector('.modal-er');
    modal.showModal();
}

function closeItemModal() {
    const modal = document.querySelector('.modal-er');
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

    diagDivChildren[0].textContent = '';

    if (document.querySelector('.no_image') != null) {
        const p = document.querySelector('.no_image');
        p.remove();
    }

    diagDivChildren[3].textContent = '';
    diagDivChildren[5].textContent = '';
    diagDivChildren[7].textContent = '';
}

// Gera o card com informações dos items

async function genCard(items) {
    const fetchTemplate = await fetch('../../components/cardTemplate.html');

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

        if (existingCard) continue;

        const card = cardTemplate.cloneNode(true);

        card.id = counter;
        card.dataset.itemId = item.id;
        counter++;

        card.querySelector('.name').textContent = item.name;

        if (item.image != null) {
            card.querySelector('.picture').src = item.image;
        } else {
            card.querySelector('.picture').remove();
            const p = document.createElement('p');
            p.textContent = 'No image avaliable :(';
            p.classList.add('img');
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
    const items = await getItems(currentPage);
    await genCard(items);
}

function removeCards() {
    const cards = document.querySelectorAll('.card');

    cards.forEach(element => {
        element.remove();
    });

    counter = 0;
}

function removeCardById(idNumber){
    const cards = document.querySelectorAll('.card');
    for(let i = 0; i < cards.length; i++){
        if(cards[i].id == idNumber){
            cards[i].remove();
            return;
        }
    }
}

async function setSearchTextInput() {
    document.getElementById('search').addEventListener('input', async () => {
        const currentValue = document.getElementById('search').value.toLowerCase().trim();

        if (currentValue === '') {
            removeCards();

            if (document.querySelector('#first_to_last').checked) {
                const items = await getItems(0);
                await genCard(items);

                if(document.querySelector('#has_img').checked){
                    itemsHasImg();
                }
            } else {
                const lastPage = await getTotalPages() - 1;
                const response = await getItems(lastPage);
                const items = await itemsLastToFirst(response);

                await genCard(items);

                if(document.querySelector('#has_img').checked){
                    itemsHasImg();
                }
            }

            return;
        }

        const items = await getItemByName(currentValue);

        removeCards();

        currentPage = 0;

        await genCard(items);

        if(document.querySelector('#has_img').checked){
            itemsHasImg();
        }
    });
}

async function getTotalPages() {
    const cacheKey = 'eldenringapi_items_page_0';

    const cachedData = localStorage.getItem(cacheKey);

    if (cachedData) {
        const parsedCache = JSON.parse(cachedData);

        if (parsedCache != null && Date.now() < parsedCache.expiration) {
            const totalPages = Math.ceil(await parsedCache.data.total / 20);
            return totalPages;
        } else if (parsedCache == null) {
            localStorage.removeItem(cacheKey);
        }
    }

    const response = await getItems(0);

    return Math.ceil(response.count / 20);
}

async function itemsLastToFirst(items) {
    const reverse = Object.values(items.data).reverse();

    const itemsReverse = {data: reverse};

    return itemsReverse;
}

function uncheckCheckboxFL_LF(){
    document.querySelector('#first_to_last').checked = false;
    document.querySelector('#last_to_first').checked = false;
}

function manageClick(id){
    uncheckCheckboxFL_LF();

    document.querySelector(id).checked = true;
}

function itemsHasImg(){
    const cards = document.querySelectorAll('.card');

    cards.forEach(element => {
        if(element.querySelector('.img') != null){
            removeCardById(element.id);
        }
    });
}

async function itemsMain() {
    const items = await getItems(0);
    await genCard(items);

    document.querySelector('.load_more_btn').addEventListener('click', async () => {
        const totalPages = await getTotalPages();
        currentPage++;

        if(document.querySelector('#first_to_last').checked){
            await getMoreItems(currentPage);
        }else{
            const lastPage = await getTotalPages() - 1;
            const response = await getItems(lastPage - currentPage);
            const bosses = await itemsLastToFirst(response);
            await genCard(bosses);
        }

        if(document.querySelector('#has_img').checked){
            itemsHasImg();
        }

        if (currentPage == totalPages - 1) {
            document.querySelector('.load_more_btn').remove();

            const p = document.createElement('p');
            p.textContent = "You've reached the end!";

            document.querySelector('.load_btn_container').appendChild(p);
        }
    });

    document.querySelector('.close_dialog').addEventListener('click', () => {
        closeItemModal();
        clearInfoDialog();
    });

    document.querySelector('#first_to_last').addEventListener('change', async () => {
        currentPage = 0;
        removeCards();
        const items = await getItems(currentPage);
        await genCard(items);
        manageClick('#first_to_last');

        if(document.querySelector('#has_img').checked){
            itemsHasImg();
        }
    });

    document.querySelector('#last_to_first').addEventListener('change', async () => {
        currentPage = 0;
        removeCards();
        const lastPage = await getTotalPages() - 1;
        const response = await getItems(lastPage - currentPage);
        const items = await itemsLastToFirst(response);
        await genCard(items);
        manageClick('#last_to_first');

        if(document.querySelector('#has_img').checked){
            itemsHasImg();
        }
    });

    document.querySelector('#has_img').addEventListener('change', async () => {
        if(document.querySelector('#has_img').checked){
            itemsHasImg();
            return
        }
        if(document.querySelector('#first_to_last').checked){
            removeCards();
            for (let i = 0; i <= currentPage; i++){
                let bosses = await getItems(i);
                await genCard(bosses);
            }
        }
    })

    setSearchTextInput();
}

itemsMain();
