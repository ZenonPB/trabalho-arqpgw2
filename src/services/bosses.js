import { getApi } from "./api/api.js";
import { getApiByName } from "./api/api.js";

let currentPage = 0;
let counter = 0;

//Dá um fetch em todos os bosses
async function getBosses(page = '0',limit = null){
    let response;
    if(limit == null){
        response = await getApi('bosses',page);
    } else{
        response = await getApi('bosses',page,limit);
    }
    return response;
}

async function getBossByName(name) {
    const response = await getApiByName('bosses',encodeURI(name));
    
    return response;
}

function openBossModal(){
    const modal = document.querySelector('.modal-er');
    modal.showModal();
}

function closeBossModal() {
    const modal = document.querySelector('.modal-er');
    modal.close();
}

function placeInfoDialog(boss){
    const diagDivChildren = document.querySelector('.details').children;

    diagDivChildren[0].textContent = boss.name;

    if (boss.image != null && document.querySelector('.picture_dialog').src != ''){
        document.querySelector('.picture_dialog').style.display = "block";
        document.querySelector('.picture_dialog').src = boss.image;
    } else{
        document.querySelector('.picture_dialog').style.display = "none";
        const p = document.createElement('p');
        p.textContent = 'No image avaliable :(';
        p.className = 'no_image';
        document.querySelector('.figure_dialog').appendChild(p);
    }
    
    diagDivChildren[3].textContent = boss.description;
    diagDivChildren[5].textContent = boss.location;

    const ul = diagDivChildren[7];

    for(let drop of boss.drops){    
        let li = document.createElement('li');
        li.textContent = drop;
        ul.appendChild(li);
    }

    diagDivChildren[9].textContent = boss.healthPoints;
}

function clearInfoDialog(){
    const diagDivChildren = document.querySelector('.details').children;

    diagDivChildren[0].textContent = ''
    
    if (document.querySelector('.no_image') != null){
        const p = document.querySelector('.no_image');
        p.remove();
    }

    diagDivChildren[3].textContent = '';
    diagDivChildren[5].textContent = '';

    const ul = diagDivChildren[7];

    while(ul.firstChild){
        ul.removeChild(ul.firstChild);
    }

    diagDivChildren[9].textContent = '';
}

//Gera o card com informações dos chefes

async function genCard(bosses) {
    const fetchTemplate = await fetch('../../components/cardTemplate.html')
    if (!fetchTemplate.ok){
        console.log('Couldn\'t load card template');
    }
    const html = await fetchTemplate.text();

    const parser = new DOMParser();
    const docTemplate = parser.parseFromString(html, 'text/html');

    const cardTemplate = docTemplate.querySelector('.card');

    for(let boss of bosses.data){
        const existingCard = Array.from(
            document.querySelectorAll('.card')
        ).some(card =>
            card.dataset.bossId === String(boss.id)
        );

        if (existingCard) return;
        const card = cardTemplate.cloneNode(true);

        card.id = counter;
        counter++;
        
        card.querySelector('.name').textContent = boss.name;
        if (boss.image != null){
            card.querySelector('.picture').src = boss.image;
        }else{
            card.querySelector('.picture').remove();
            const p = document.createElement('p');
            p.textContent = 'No image avaliable :(';
            card.querySelector('.figure').appendChild(p);
        }
        
        card.querySelector('.see_more_btn').addEventListener('click',() =>{
            openBossModal();
            placeInfoDialog(boss);
        });

        document.querySelector('.bosses_container').appendChild(card);
    }
}

async function getMoreBosses(currentPage) {
    const bosses = await getBosses(currentPage);
    genCard(bosses);
}

function removeCards(){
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
            const bosses = await getBosses(0);
            genCard(bosses);
            return;
        }

        const bosses = await getBossByName(currentValue);

        removeCards();

        genCard(bosses);
    });
}

async function getTotalPages(){
    const cacheKey = 'eldenringapi_bosses_page_0';

    const cachedData = localStorage.getItem(cacheKey);

    if (cachedData){
        const parsedCache = JSON.parse(cachedData);

        if(parsedCache != null && Date.now() < parsedCache.expiration){
            const totalPages = Math.ceil( await parsedCache.data.total / 20);
            return totalPages;
        }else if(parsedCache == null){
            localStorage.removeItem(cacheKey);
        }
    }
    
    const response = await getBosses(0);

    return Math.ceil(response.count / 20);
}

async function bossesZtoA(bosses) {
    const reverse = Object.values(bosses.data).reverse();

    const bossesReverse = {data: reverse};

    return bossesReverse;
}

// async function bossesHasImg() {
    
// }

async function bossesMain() {
    const bosses = await getBosses(0);
    let A_Z = true;
    genCard(bosses);

    document.querySelector('.load_more_btn').addEventListener('click', async () => {
        const totalPages = await getTotalPages()
        currentPage+=1;
        if(currentPage < totalPages){
            if(A_Z){
                getMoreBosses(currentPage);
            }else{
                const lastPage = await getTotalPages() - 1;
                const response = await getBosses(lastPage - currentPage);
                const bosses = await bossesZtoA(response);
                genCard(bosses);
            }
        }else{
            document.querySelector('.load_more_btn').remove();

            const p = document.createElement('p');
            p.textContent = "You've reached the end!"

            document.querySelector('.load_btn_container').appendChild(p);
        }
    });

    document.querySelector('.close_dialog').addEventListener('click', () => {
        closeBossModal();
        clearInfoDialog();
    });

    document.querySelector('#A_Z').addEventListener('change', async () => {
        A_Z = true;
        currentPage = 0;
        removeCards();
        const bosses = await getBosses(currentPage);
        genCard(bosses);
    });

    document.querySelector('#Z_A').addEventListener('change', async () => {
        A_Z = false;
        currentPage = 0;
        removeCards();
        const lastPage = await getTotalPages() - 1;
        const response = await getBosses(lastPage - currentPage);
        const bosses = await bossesZtoA(response);
        genCard(bosses);
    });

    setSearchTextInput();
}

bossesMain();