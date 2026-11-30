import { getApi } from "./api/api.js";
import { getApiByName } from "./api/api.js";

let currentPage = 0;
let counter = 0;

//Dá um fetch em todos os weapons
async function getWeapons(page = '0',limit = null){
    let response;
    if(limit == null){
        response = await getApi('weapons',page);
    } else{
        response = await getApi('weapons',page,limit);
    }
    return response;
}

async function getWeaponByName(name) {
    const response = await getApiByName('weapons',encodeURI(name));
    
    return response;
}

function openWeaponModal(){
    const modal = document.querySelector('.dialog');
    modal.showModal();
}

function closeWeaponModal() {
    const modal = document.querySelector('.dialog');
    modal.close();
}

function placeInfoDialog(weapon){
    const diagDivChildren = document.querySelector('.details').children;

    diagDivChildren[0].textContent = weapon.name;

    if (weapon.image != null && document.querySelector('.picture_dialog').src != ''){
        document.querySelector('.picture_dialog').style.display = "block";
        document.querySelector('.picture_dialog').src = weapon.image;
    } else{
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

    for(let i = 0; i < weaponAtk.length; i++){
        let liName = document.createElement('li');
        let liAmount = document.createElement('li');
        if(weaponAtk[i].amount > 0){
            liName.textContent = `Attack type: ${weaponAtk[i].name}`;
            ulAtk.appendChild(liName);
            liAmount.textContent = `Amount: ${weaponAtk[i].amount}`;
            ulAtk.appendChild(liAmount);
        }
    }

    const weaponDef = weapon.defence;
    const ulDef = diagDivChildren[11];

    for(let i = 0; i < weaponDef.length; i++){
        let liName = document.createElement('li');
        let liAmount = document.createElement('li');
        if(weaponDef[i].amount > 0){
            liName.textContent = `Attack type: ${weaponDef[i].name}`;
            ulDef.appendChild(liName);
            liAmount.textContent = `Amount: ${weaponDef[i].amount}`;
            ulDef.appendChild(liAmount);
        }
    }

    const weaponAttrib = weapon.requiredAttributes;
    const ulAttrib = diagDivChildren[13];

    for(let i = 0; i < weaponAttrib.length; i++){
        let liName = document.createElement('li');
        let liAmount = document.createElement('li');
        if(weaponAttrib[i].amount > 0){
            liName.textContent = `Attack type: ${weaponAttrib[i].name}`;
            ulAttrib.appendChild(liName);
            liAmount.textContent = `Amount: ${weaponAttrib[i].amount}`;
            ulAttrib.appendChild(liAmount);
        }
    }

    const weaponScale = weapon.scalesWith;
    const ulScale = diagDivChildren[15];

    for(let i = 0; i < weaponScale.length; i++){
        let liName = document.createElement('li');
        let liAmount = document.createElement('li');
        liName.textContent = `Attack type: ${weaponScale[i].name}`;
        ulScale.appendChild(liName);
        liAmount.textContent = `Amount: ${weaponScale[i].scaling}`;
        ulScale.appendChild(liAmount);
    }
}

function clearInfoDialog(){
    const diagDivChildren = document.querySelector('.details').children;

    diagDivChildren[0].textContent = ''
    
    if (document.querySelector('.no_image') != null){
        const p = document.querySelector('.no_image');
        p.remove();
    }

    diagDivChildren[2].textContent = '';
    diagDivChildren[5].textContent = '';
    diagDivChildren[7].textContent = '';

    const ulAtk = diagDivChildren[9];

    while(ulAtk.firstChild){
        ulAtk.removeChild(ulAtk.firstChild);
    }

    const ulDef = diagDivChildren[11];

    while(ulDef.firstChild){
        ulDef.removeChild(ulDef.firstChild);
    }

    const ulAttrib = diagDivChildren[13];

    while(ulAttrib.firstChild){
        ulAttrib.removeChild(ulAttrib.firstChild);
    }

    const ulScale = diagDivChildren[15];

    while(ulScale.firstChild){
        ulScale.removeChild(ulScale.firstChild);
    }
}

//Gera o card com informações dos weapons
async function genCard(page) {
    const fetchTemplate = await fetch('../../components/cardTemplate.html')
    if (!fetchTemplate.ok){
        console.log('Couldn\'t load card template');
    }
    const html = await fetchTemplate.text();

    const parser = new DOMParser();
    const docTemplate = parser.parseFromString(html, 'text/html');

    const cardTemplate = docTemplate.querySelector('.card');

    const response = await getWeapons(page);

    const weapons = response.data;

    for(let weapon of weapons){
        const card = cardTemplate.cloneNode(true);

        card.id = counter;
        counter++;
        
        card.querySelector('.name').textContent = weapon.name;
        if (weapon.image != null){
            card.querySelector('.picture').src = weapon.image;
        }else{
            card.querySelector('.picture').remove();
            const p = document.createElement('p');
            p.textContent = 'No image avaliable :(';
            card.querySelector('.figure').appendChild(p);
        }
        
        card.querySelector('.see_more_btn').addEventListener('click',() =>{
            openWeaponModal();
            placeInfoDialog(weapon);
        });

        document.querySelector('.weapons_container').appendChild(card);
    }
}

async function genCardByName(weapons) {
    const fetchTemplate = await fetch('../../components/cardTemplate.html')
    if (!fetchTemplate.ok){
        console.log('Couldn\'t load card template');
    }
    const html = await fetchTemplate.text();

    const parser = new DOMParser();
    const docTemplate = parser.parseFromString(html, 'text/html');

    const cardTemplate = docTemplate.querySelector('.card');

    for(let weapon of weapons.data){
        const existingCard = Array.from(
            document.querySelectorAll('.card')
        ).some(card =>
            card.dataset.weaponId === String(weapon.id)
        );

        if (existingCard) return;
        const card = cardTemplate.cloneNode(true);

        card.id = counter;
        counter++;
        
        card.querySelector('.name').textContent = weapon.name;
        if (weapon.image != null){
            card.querySelector('.picture').src = weapon.image;
        }else{
            card.querySelector('.picture').remove();
            const p = document.createElement('p');
            p.textContent = 'No image avaliable :(';
            card.querySelector('.figure').appendChild(p);
        }
        
        card.querySelector('.see_more_btn').addEventListener('click',() =>{
            openWeaponModal();
            placeInfoDialog(weapon);
        });

        document.querySelector('.weapons_container').appendChild(card);
    }
}

async function getMoreWeapons(currentPage) {
    const nextPage = currentPage + 1;
    await genCard(nextPage);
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
            genCard();
            return;
        }

        const weapons = await getWeaponByName(currentValue);

        // Remove previously generated cards
        removeCards();

        // Generate only the cards matching the search
        genCardByName(weapons);
    });
}

async function weaponsMain() {
    await genCard(currentPage);

    document.querySelector('.load_more_btn').addEventListener('click', () => {
        getMoreWeapons(currentPage)
        currentPage+=1
    });

    document.querySelector('.close_dialog').addEventListener('click', () => {
        closeWeaponModal();
        clearInfoDialog();
    });

    setSearchTextInput();
}

weaponsMain();