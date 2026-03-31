const currentTemp = document.querySelector('.current__content-item h2');
const currentTime = document.querySelector('.current__content-item .time');
const currentCity = document.querySelector('.current__content-item .city');
const currentIcon = document.querySelector('.current__content-item img');
const currentDataInfo = document.querySelectorAll('.current__content-item-data');

const dailyWrapper = document.querySelector('.current__content-block-wrapp');

const loader = document.querySelector('.loader');
loader.classList.add('active');
const API_KEY = '9b9a2edf16d617e47c7bc5a5d6f051d1';
const BASE_URL = 'https://api.openweathermap.org';
let timerIntervalId = null;

const searchInput = document.querySelector('.nav__options input');

let dailyData = null;

searchInput.addEventListener('keydown', (e) => {
    if (e.key == 'Enter') {
        getWeatherData(e.target.value);
    }
});

async function getCoords(cityName) {
    try {
        const response = await fetch(`${BASE_URL}/geo/1.0/direct?q=${cityName ?? 'Tashkent'}&appid=${API_KEY}&lang=ru`);
        const data = await response.json();
        return data;
    } catch (error) {
        return null;
    }
}
async function getWeatherData(cityName) {
    try {
        const coords = await getCoords(cityName);
        const {
            lat,
            lon
        } = coords[0];
        const response = await fetch(`${BASE_URL}/data/2.8/onecall?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=ru`);
        const data = await response.json();
        if (data) {
            currentTemp.innerHTML = `${Math.round(data.current.temp)}°`;
            currentCity.innerHTML = `Город: ${coords[0].local_names.ru}`;
            currentIcon.src = `https://openweathermap.org/img/wn/${data.current.weather[0].icon}.png`
            startClock(data.current.dt, data.timezone_offset);
            const daily = data.daily;
            dailyData = data.daily;
            daily.pop();
            dailyWrapper.innerHTML = '';
            for (let i = 0; i < daily.length; i++) {
                dailyWrapper.innerHTML +=
                    `
                 <div class="current__content-block-item" data-index="${i}">
                        <h4>${setDailyData('weekday',daily[i].dt)}</h4>
                        <span class="current__content-item-date">
                        ${setDailyData('date',daily[i].dt)} 
                        ${cap(setDailyData('month',daily[i].dt))}
                        </span>
                        <img src="https://openweathermap.org/img/wn/${daily[i].weather[0].icon}.png" alt="icon">
                        <p>${Math.round(daily[i].temp.day)}°</p>
                        <span class="current__content-item-gradus">
                            ${Math.round(daily[i].temp.night)}°
                        </span>
                        <span class="current__content-item-gradus">
                        ${daily[i].weather[0].description}
                        </span>
                    </div>
                `
            }
        }
    } catch (error) {

    } finally {
        loader.classList.remove('active');
    }
}
// Вспомогательные 
function pad2(n) {
    return String(n).padStart(2, '0');
}

function startClock(currentDtSec, timezoneOffsetSec) {
    console.log(timezoneOffsetSec);

    const startMs = (currentDtSec + timezoneOffsetSec) * 1000;
    const startLocalMs = Date.now();
    if (timerIntervalId) clearInterval(timerIntervalId);
    const tick = () => {
        const nowMs = startMs + (Date.now() - startLocalMs);
        const d = new Date(nowMs);
        currentTime.innerHTML = `Время: ${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`;
    }
    tick();
    timerIntervalId = setInterval(tick, 1000);
}

window.addEventListener('DOMContentLoaded', () => {
    getWeatherData();
});

function setDailyData(type, dt) {
    const date = new Date(dt * 1000);
    if (type === 'date') {
        return date.toLocaleString('ru-RU', {
            day: "numeric"
        });
    } else if (type === 'weekday') {
        return date.toLocaleString('ru-RU', {
            weekday: "long"
        });
    } else if (type === 'month') {
        return date.toLocaleString('ru-RU', {
            month: "short"
        });
    }
}

function cap(str) {
    return str[0].toUpperCase() + str.substring(1);
}
const modal = document.querySelector('.modal');

window.addEventListener('click', (e) => {
    if (e.target.classList.contains('current__content-block-item')) {
        const attr = e.target.getAttribute('data-index');
        const dayData = dailyData[attr];
        console.log(dayData);
        modal.innerHTML = `
    <div class="modal__content">
                <div class="modal__content-left">
                    <h2>12°</h2>
                    <p>Среда</p>
                    <img src="./assets/icons/sss.svg" alt="icon" width="53px" height="53px" />
                    <span class="time">Время: 01:54</span>
                    <span class="city">Город: Санкт-Петербург</span>
                </div>
                <div class="modal__content-right">
                    <div class="current__content-item-data">
                        <div class="current__content-item-data-icon">
                            <img src="./assets/icons/temp.svg" alt="icon" />
                        </div>
                        <span>Температура</span>
                        <p>20° - ощущается как 17°</p>
                    </div>
                    <div class="current__content-item-data">
                        <div class="current__content-item-data-icon">
                            <img src="./assets/icons/pressure.svg" alt="icon" />
                        </div>
                        <span>Давление </span>
                        <p>765 мм ртутного столба - нормальное</p>
                    </div>
                    <div class="current__content-item-data">
                        <div class="current__content-item-data-icon">
                            <img src="./assets/icons/precipitation.svg" alt="icon" />
                        </div>
                        <span>Осадки</span>
                        <p>Без осадков</p>
                    </div>
                    <div class="current__content-item-data">
                        <div class="current__content-item-data-icon">
                            <img src="./assets/icons/wind.svg" alt="icon" />
                        </div>
                        <span>Ветер</span>
                        <p>3 м/с юго-запад - легкий ветер</p>
                    </div>
                </div>
                <div class="cancel">

                </div>
            </div>
`;
        modal.classList.add('active');
    }
});

modal.addEventListener('click', () => {
    modal.classList.remove('active');
});