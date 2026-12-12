function rnd(min, max) {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1) + min);
}

function getAnswer(message) {
    let text = message.toLowerCase();
    let answers;

    if (text.includes('привет') || text.includes('здравств')) {
        answers = ['Привет! Как дела?', 'Привет! Рад, что заглянул на мой сайт.'];
    } else if (text.includes('где') || text.includes('адрес') || text.includes('карт')) {
        answers = ['МИЭМ находится на Таллинской улице, 34.', 'Посмотри карту на этой странице. Корпус находится в Строгино.'];
    } else if (text.includes('python') || text.includes('sql') || text.includes('програм') || text.includes('данн')) {
        answers = ['Мне интересны Python и SQL.', 'Хочу развиваться в анализе данных.', 'Больше всего нравится работать с данными на практике.'];
    } else if (text.includes('уч') || text.includes('курс') || text.includes('вшэ') || text.includes('миэм') || text.includes('предмет')) {
        answers = ['Я учусь на 4 курсе МИЭМ НИУ ВШЭ.', 'Сейчас изучаю в том числе веб-программирование и стохастические процессы.', 'В университете мне особенно интересны математические и компьютерные дисциплины.'];
    } else if (text.includes('пока') || text.includes('спасибо')) {
        answers = ['До встречи!', 'Спасибо, что заглянул!'];
    } else {
        answers = ['Не совсем понял вопрос. Спроси об учёбе или программировании.', 'Могу рассказать о МИЭМ и своих интересах.'];
    }

    return answers[rnd(0, answers.length - 1)];
}

window.onload = function () {
    let messages = document.getElementById('chat-messages');
    let form = document.getElementById('chat-form');
    let input = document.getElementById('chat-text');
    let start = document.getElementById('record-start');
    let stop = document.getElementById('record-stop');
    let status = document.getElementById('record-status');
    let recorder;
    let stream;
    let chunks = [];

    function addMessage(author, text, voiceUrl) {
        let p = document.createElement('p');
        p.classList.add('chat-message');
        p.classList.add(author === 'Вы' ? 'user-message' : 'author-message');
        let name = document.createElement('strong');
        name.textContent = author + ': ';
        p.append(name, document.createTextNode(text));

        if (voiceUrl) {
            let audio = document.createElement('audio');
            audio.controls = true;
            audio.src = voiceUrl;
            p.append(audio);
        }
        messages.append(p);
        messages.scrollTop = messages.scrollHeight;
    }

    function reply(text) {
        setTimeout(function () {
            addMessage('Михаил (бот)', text);
        }, 600);
    }

    form.addEventListener('submit', function (event) {
        event.preventDefault();
        let text = input.value.trim();
        if (text === '') return;
        addMessage('Вы', text);
        input.value = '';
        reply(getAnswer(text));
    });

    function finishRecording() {
        if (stream) {
            stream.getTracks().forEach(function (track) {
                track.stop();
            });
            stream = null;
        }
        start.disabled = false;
        stop.disabled = true;
    }

    start.addEventListener('click', async function () {
        if (!navigator.mediaDevices || !window.MediaRecorder) {
            status.textContent = 'Запись недоступна в этом браузере. Откройте сайт через HTTPS.';
            return;
        }
        start.disabled = true;
        status.textContent = 'Ожидание доступа к микрофону...';
        try {
            stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            recorder = new MediaRecorder(stream);
            chunks = [];
            let failed = false;

            recorder.ondataavailable = function (event) {
                if (event.data.size > 0) chunks.push(event.data);
            };
            recorder.onerror = function () {
                failed = true;
                status.textContent = 'Ошибка записи.';
            };
            recorder.onstop = function () {
                if (!failed) {
                    if (chunks.length > 0) {
                        let blob = new Blob(chunks, { type: recorder.mimeType });
                        addMessage('Вы', 'Голосовое сообщение', URL.createObjectURL(blob));
                        reply('Голосовое сообщение получено в учебном чате.');
                        status.textContent = 'Запись добавлена в чат.';
                    } else {
                        status.textContent = 'Запись пустая. Попробуйте ещё раз.';
                    }
                }
                finishRecording();
            };
            recorder.start();
            stop.disabled = false;
            status.textContent = 'Идёт запись...';
        } catch (error) {
            status.textContent = 'Не удалось включить микрофон. Проверьте разрешения браузера.';
            finishRecording();
        }
    });

    stop.addEventListener('click', function () {
        if (recorder && recorder.state === 'recording') {
            stop.disabled = true;
            recorder.stop();
        }
    });

    let mapStatus = document.getElementById('map-status');
    if (typeof L !== 'undefined') {
        let point = [55.8035, 37.4098];
        let map = L.map('map').setView(point, 16);
        let tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(map);
        L.marker(point).addTo(map).bindPopup('МИЭМ НИУ ВШЭ, ул. Таллинская, 34');
        tiles.on('tileerror', function () {
            mapStatus.hidden = false;
            mapStatus.textContent = 'Часть карты не загрузилась. Проверьте подключение к интернету.';
        });
    } else {
        mapStatus.hidden = false;
        mapStatus.textContent = 'Не удалось загрузить библиотеку карты. Обновите страницу.';
    }
};
