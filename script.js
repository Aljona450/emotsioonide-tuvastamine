const video = document.getElementById('video');
const emotionIcon = document.getElementById('emotion-icon');
const statusDiv = document.getElementById('status');

// 1. Загружаем необходимые модели нейросети
// Используем публичные веса face-api.js
async function loadModels() {
    const MODEL_URL = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights';
    
    await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
    await faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL);
    
    statusDiv.innerText = "Модели загружены. Запуск камеры...";
    startVideo();
}

// 2. Включаем веб-камеру
function startVideo() {
    navigator.mediaDevices.getUserMedia({ video: {} })
        .then(stream => {
            video.srcObject = stream;
            statusDiv.innerText = "Камера активна. Смотрите в объектив!";
        })
        .catch(err => {
            console.error("Ошибка доступа к камере: ", err);
            statusDiv.innerText = "Ошибка: камера не найдена.";
        });
}

// 3. Основной цикл распознавания
video.addEventListener('play', () => {
    setInterval(async () => {
        // Детекция лица и его выражений
        const detections = await faceapi.detectAllFaces(
            video, 
            new faceapi.TinyFaceDetectorOptions()
        ).withFaceExpressions();

        if (detections.length > 0) {
            // Получаем эмоцию с самым высоким коэффициентом вероятности
            const expressions = detections[0].expressions;
            const bestEmotion = Object.keys(expressions).reduce((a, b) => expressions[a] > expressions[b] ? a : b);
            
            updateUI(bestEmotion);
        }
    }, 500); // Проверка каждые 0.5 секунды
});

// 4. Обновление интерфейса (фон и иконка)
function updateUI(emotion) {
    const config = {
        happy: { color: '#FFEB3B', icon: 'happy.png', text: 'Радость' },
        sad: { color: '#2196F3', icon: 'sad.png', text: 'Грусть' },
        neutral: { color: '#9E9E9E', icon: 'neutral.png', text: 'Нейтрально' },
        angry: { color: '#F44336', icon: 'angry.png', text: 'Гнев' },
        surprised: { color: '#9C27B0', icon: 'surprised.png', text: 'Удивление' }
    };

    const current = config[emotion];
    if (current) {
        document.body.style.backgroundColor = current.color;
        statusDiv.innerText = `Эмоция: ${current.text}`;
        
        // Показываем иконку (нужно заранее положить файлы из Figma в папку)
        emotionIcon.src =` ${current.icon}`;
        emotionIcon.style.display = 'block';
    }
}

loadModels();