
import { getApi } from "./api/api.js";
import { getApiByName } from "./api/api.js";

let currentPage = 0;
let counter = 0;
let cardTemplateCache = null;

// Dá um fetch em todos os weapons
async function getWeapons(page = '0', limit = null) {
    let response;

    if (limit == null) {
        response = await getApi('weapons', page);
    } else {
        response = await getApi('weapons', page, limit);
    }

    return response;
}

async function getWeaponByName(name) {
    const response = await getApiByName('weapons', encodeURI(name));
    return response;
}

function openWeaponModal() {
    const modal = document.querySelector('.modal-er');
    modal.showModal();
}

function closeWeaponModal() {
    const modal = document.querySelector('.modal-er');
    modal.close();
}

function placeInfoDialog(weapon) {
    const diagDivChildren = document.querySelector('.details').children;

    diagDivChildren[0].textContent = weapon.name;

    if (weapon.image != null && weapon.image !== '') {
        document.querySelector('.picture_dialog').style.display = "block";
        document.querySelector('.picture_dialog').src = weapon.image;
    } else {
        document.querySelector('.picture_dialog').style.display = "none";

        const p = document.createElement('p');
        p.textContent = 'No image avaliable :(';
        p.className = 'no_image';

        document.querySelector('.figure_dialog').appendChild(p);
    }

    diagDivChildren[3].textContent = weapon.description;
    diagDivChildren[5].textContent = weapon.category;
    diagDivChildren[7].textContent = weapon.weight;

    const weaponAtk = weapon.attack;
    const ulAtk = diagDivChildren[9];

    for (let i = 0; i < weaponAtk.length; i++) {
        if (weaponAtk[i].amount > 0) {
            let liName = document.createElement('li');
            let liAmount = document.createElement('li');

            liName.textContent = `Attack type: ${weaponAtk[i].name}`;
            ulAtk.appendChild(liName);

            liAmount.textContent = `Amount: ${weaponAtk[i].amount}`;
            ulAtk.appendChild(liAmount);
        }
    }

    const weaponDef = weapon.defence;
    const ulDef = diagDivChildren[11];

    for (let i = 0; i < weaponDef.length; i++) {
        if (weaponDef[i].amount > 0) {
            let liName = document.createElement('li');
            let liAmount = document.createElement('li');

            liName.textContent = `Attack type: ${weaponDef[i].name}`;
            ulDef.appendChild(liName);

            liAmount.textContent = `Amount: ${weaponDef[i].amount}`;
            ulDef.appendChild(liAmount);
        }
    }

    const weaponAttrib = weapon.requiredAttributes;
    const ulAttrib = diagDivChildren[13];

    for (let i = 0; i < weaponAttrib.length; i++) {
        if (weaponAttrib[i].amount > 0) {
            let liName = document.createElement('li');
            let liAmount = document.createElement('li');

            liName.textContent = `Attack type: ${weaponAttrib[i].name}`;
            ulAttrib.appendChild(liName);

            liAmount.textContent = `Amount: ${weaponAttrib[i].amount}`;
            ulAttrib.appendChild(liAmount);
        }
    }

    const weaponScale = weapon.scalesWith;
    const ulScale = diagDivChildren[15];

    for (let i = 0; i < weaponScale.length; i++) {
        let liName = document.createElement('li');
        let liAmount = document.createElement('li');

        liName.textContent = `Attack type: ${weaponScale[i].name}`;
        ulScale.appendChild(liName);

        liAmount.textContent = `Amount: ${weaponScale[i].scaling}`;
        ulScale.appendChild(liAmount);
    }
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

    const ulAtk = diagDivChildren[9];

    while (ulAtk.firstChild) {
        ulAtk.removeChild(ulAtk.firstChild);
    }

    const ulDef = diagDivChildren[11];

    while (ulDef.firstChild) {
        ulDef.removeChild(ulDef.firstChild);
    }

    const ulAttrib = diagDivChildren[13];

    while (ulAttrib.firstChild) {
        ulAttrib.removeChild(ulAttrib.firstChild);
    }

    const ulScale = diagDivChildren[15];

    while (ulScale.firstChild) {
        ulScale.removeChild(ulScale.firstChild);
    }
}

// Gera o card com informações dos weapons

async function genCard(weapons) {
    const fetchTemplate = await fetch('../../components/cardTemplate.html')
    if (!fetchTemplate.ok){
        console.log('Couldn\'t load card template');
    }
    const html = await fetchTemplate.text();

    const parser = new DOMParser();
    const docTemplate = parser.parseFromString(html, 'text/html');

    const cardTemplate = docTemplate.querySelector('.card');

    for (let weapon of weapons.data) {

        const existingCard = Array.from(
            document.querySelectorAll('.card')
        ).some(card =>
            card.dataset.weaponId === String(weapon.id)
        );

        if (existingCard) continue;

        const card = cardTemplate.cloneNode(true);

        card.id = counter;
        card.dataset.weaponId = weapon.id;
        counter++;

        card.querySelector('.name').textContent = weapon.name;

        if (weapon.image != null && weapon.image !== '') {
            card.querySelector('.picture').src = weapon.image;
        } else {
            card.querySelector('.picture').remove();

            const p = document.createElement('p');
            p.textContent = 'No image avaliable :(';
            p.classList.add('img');

            card.querySelector('.figure').appendChild(p);
        }

        card.querySelector('.see_more_btn').addEventListener('click', () => {
            openWeaponModal();
            placeInfoDialog(weapon);
        });

        document.querySelector('.weapons_container').appendChild(card);
    }
}

async function getMoreWeapons(currentPage) {
    const weapons = await getWeapons(currentPage);
    await genCard(weapons);
}

function removeCards() {
    const cards = document.querySelectorAll('.card');

    cards.forEach(element => {
        element.remove();
    });

    counter = 0;
}

function removeCardById(idNumber) {
    const cards = document.querySelectorAll('.card');

    for (let i = 0; i < cards.length; i++) {
        if (cards[i].id == idNumber) {
            cards[i].remove();
            return;
        }
    }
}

async function setSearchTextInput() {
    document.getElementById('search').addEventListener('input', async () => {
        const currentValue = document.getElementById('search').value.toLowerCase().trim();

        currentPage = 0;

        if (currentValue === '') {
            removeCards();

            if (document.querySelector('#first_to_last').checked) {
                const weapons = await getWeapons(0);
                await genCard(weapons);
            } else {
                const lastPage = await getTotalPages() - 1;
                const response = await getWeapons(lastPage);
                const weapons = await weaponsLastToFirst(response);

                await genCard(weapons);
            }
            return;
        }

        const weapons = await getWeaponByName(currentValue);

        removeCards();

        await genCard(weapons);
    });
}

async function getTotalPages() {
    const cacheKey = 'eldenringapi_weapons_page_0';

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

    const response = await getWeapons(0);

    return Math.ceil(response.count / 20);
}

async function weaponsLastToFirst(weapons) {
    const reverse = Object.values(weapons.data).reverse();

    const weaponsReverse = { data: reverse };

    return weaponsReverse;
}

function uncheckCheckboxFL_LF() {
    document.querySelector('#first_to_last').checked = false;
    document.querySelector('#last_to_first').checked = false;
}

function manageClick(id) {
    uncheckCheckboxFL_LF();

    document.querySelector(id).checked = true;
}

function weaponsHasImg() {
    const cards = document.querySelectorAll('.card');

    cards.forEach(element => {
        if (
            element.querySelector('.img') != null &&
            element.querySelector('.img').textContent === 'No image avaliable :('
        ) {
            removeCardById(element.id);
        }
    });
}

async function weaponsMain() {
    const weapons = await getWeapons(0);
    await genCard(weapons);

    document.querySelector('.load_more_btn').addEventListener('click', async () => {
        const totalPages = await getTotalPages();

        currentPage++;

        if (document.querySelector('#first_to_last').checked) {
            await getMoreWeapons(currentPage);
        } else {
            const lastPage = totalPages - 1;
            const response = await getWeapons(lastPage - currentPage);
            const weapons = await weaponsLastToFirst(response);

            await genCard(weapons);
        }

        if (document.querySelector('#has_img').checked) {
            weaponsHasImg();
        }

        if (currentPage === totalPages - 1) {
            document.querySelector('.load_more_btn').remove();

            const p = document.createElement('p');
            p.textContent = "You've reached the end!";

            document.querySelector('.load_btn_container').appendChild(p);
        }
    });

    document.querySelector('.close_dialog').addEventListener('click', () => {
        closeWeaponModal();
        clearInfoDialog();
    });

    // A-Z sorting
    document.querySelector('#first_to_last').addEventListener('change', async () => {
        currentPage = 0;

        removeCards();

        const weapons = await getWeapons(currentPage);
        await genCard(weapons);

        manageClick('#first_to_last');
    });

    // Z-A sorting
    document.querySelector('#last_to_first').addEventListener('change', async () => {
        currentPage = 0;

        removeCards();

        const lastPage = await getTotalPages() - 1;
        const response = await getWeapons(lastPage - currentPage);
        const weapons = await weaponsLastToFirst(response);

        await genCard(weapons);

        manageClick('#last_to_first');
    });

    // Filter weapons with images
    document.querySelector('#has_img').addEventListener('change', async () => {

        if (document.querySelector('#has_img').checked) {
            weaponsHasImg();
            return;
        }

        removeCards();

        const totalPages = await getTotalPages();

        for (let i = 0; i <= currentPage; i++) {

            if (document.querySelector('#last_to_first').checked) {
                const lastPage = totalPages - 1;
                const response = await getWeapons(lastPage - i);
                const weapons = await weaponsLastToFirst(response);

                await genCard(weapons);
            } else {
                const weapons = await getWeapons(i);
                await genCard(weapons);
            }
        }
    });

    setSearchTextInput();
}

weaponsMain();
