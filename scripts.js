const timerElement = document.querySelector(".timer");
const startButtonElement = document.querySelector(".start-button");
const resetButtonElement = document.querySelector(".reset-button");
const timeOptionsElement = document.querySelector("#time-options");
const sessionElement = document.querySelector(".session");
const totalSessionElement = document.querySelector("#total-sessions-options");
const timeModeElement = document.querySelector(".time-mode");
const notificationSound = document.querySelector("#notification"); // <audio id="notification">
const circleElement = document.querySelector(".circle-only");

// === PERBAIKAN UTAMA: UNLOCK AUDIO DI HP (Android + iPhone) ===
const audioContext = new (window.AudioContext || window.webkitAudioContext)();

function unlockAudio() {
    // Resume AudioContext kalau masih suspended (khususnya iOS)
    if (audioContext.state === "suspended") {
        audioContext.resume();
    }

    // Putar sebentar lalu pause → ini yang "membuka" izin autoplay
    notificationSound.play()
        .then(() => {
            notificationSound.pause();
            notificationSound.currentTime = 0;
        })
        .catch(e => console.log("Audio unlock gagal (masih menunggu interaksi):", e));

    // Hapus listener biar tidak dipanggil berkali-kali
    document.removeEventListener("touchstart", unlockAudio);
    document.removeEventListener("click", unlockAudio);
}

// User cukup sentuh/klik sekali di mana saja → audio langsung ter-unlock selamanya
document.addEventListener("touchstart", unlockAudio, { once: true });
document.addEventListener("click", unlockAudio, { once: true });
// === AKHIR PERBAIKAN AUDIO ===

// Start Timer Interaction Fix (untuk Notification API)
document.addEventListener("click", () => {
    if (Notification.permission !== "granted") {
        Notification.requestPermission();
    }
}, { once: true });

startButtonElement.addEventListener("click", toggleStartPause);
resetButtonElement.addEventListener("click", reset);

// Welcome screen start button
const startNowButton = document.querySelector('#start-now');
if (startNowButton) {
    startNowButton.addEventListener('click', () => {
        const welcome = document.getElementById('welcome');
        if (welcome) welcome.style.display = 'none';
        startButtonElement.focus();
    });
}

let timeLeft = 0;
let timerId = null;
let timerActive = false;
let breakActive = false;
let workTime = 0;
let breakTime = 0;
let longBreakTime = 0;
let totalSessions = 0;
let currentSession = 1;
let totalTime = 0;
let startTimestamp;

document.getElementById("toggle-sett").addEventListener("click", () => {
    const sett = document.getElementById("drop-content");
    sett.style.display = sett.style.display === "none" || !sett.style.display ? "flex" : "none";
});

function toggleStartPause() {
    if (timerActive) pause();
    else start();
}

function reset() {
    pause();
    startTimerSetup();
    update();
}

function startTimerSetup() {
    const val = timeOptionsElement.value;
    workTime = val.endsWith("s") ? parseInt(val) : parseInt(val) * 60;
    breakTime = Math.max(5, Math.floor(workTime / 5));
    longBreakTime = Math.max(10, Math.floor(workTime * 0.4));

    // Ambil nilai terbaru dari dropdown sesi
    totalSessions = parseInt(totalSessionElement.value) || 4;

    // Reset semua ke awal
    currentSession = 1;
    breakActive = false;
    totalTime = workTime;
    timeLeft = totalTime;

    // LANGSUNG UPDATE TAMPILAN & LINGKARAN
    updateTimerShow();
    updateSessionShow();
    setCirclePercent(100); // biar lingkaran langsung penuh lagi
    
    startButtonElement.disabled = false;
    startButtonElement.textContent = "Start";
}

function updateSessionShow() {
    const mode = breakActive ?
        (currentSession < totalSessions ? "Break" : "Long Break") :
        "Working";
    timeModeElement.innerText = mode;
    sessionElement.innerText = `${currentSession}/${totalSessions}`;
}

function setCirclePercent(percent) {
    const circumference = 2 * Math.PI * 90; // 565.4866776461628
    const offset = circumference * (1 - percent / 100);
    circleElement.style.setProperty("--dash-offset", offset + "px");
}

function updateTimerShow() {
    const minutes = Math.floor(timeLeft / 60).toString().padStart(2, "0");
    const seconds = (timeLeft % 60).toString().padStart(2, "0");
    timerElement.innerText = `${minutes}:${seconds}`;

    const percent = (timeLeft / totalTime) * 100;
    setCirclePercent(percent);
}

function nextSession() {
    if (!breakActive) currentSession++;

    if (currentSession > totalSessions) {
        pause();
        timeModeElement.textContent = "Finished!";
        sessionElement.textContent = "Complete!";
        timerElement.textContent = "00:00";
        setCirclePercent(100);
        startButtonElement.disabled = true;
        startButtonElement.textContent = "Done";
        showNotification("Selesai!", `Kamu telah menyelesaikan ${totalSessions} sesi!`);
        notificationSound.currentTime = 0;
        notificationSound.play().catch(() => {});
        return;
    }

    breakActive = !breakActive;

    totalTime = breakActive
        ? (currentSession <= totalSessions ? breakTime : longBreakTime)
        : workTime;

    timeLeft = totalTime;

    if (breakActive) {
        timeModeElement.textContent = (currentSession <= totalSessions) ? "Break" : "Long Break";
    } else {
        timeModeElement.textContent = "Working";
    }

    updateTimerShow();
    updateSessionShow();

    // OTOMATIS JALAN LAGI
    startTimestamp = Date.now();
}

function showNotification(title, body) {
    if (Notification.permission === "granted") {
        const notif = new Notification(title, { body });
        setTimeout(() => notif.close(), 5000);
    }
}

// PERBAIKAN: play() sekarang pasti berhasil karena sudah di-unlock
function finishSession() {
    notificationSound.currentTime = 0;
    notificationSound.play().catch(() => {});

    nextSession(); // ini yang nentuin apakah lanjut atau stop total
}

function updateTimer() {
    const elapsed = Math.floor((Date.now() - startTimestamp) / 1000);
    timeLeft = totalTime - elapsed;

    if (timeLeft <= 0) {
        clearInterval(timerId);
        timerId = null;
        finishSession();
        return;
    }

    update();
}

function update() {
    updateTimerShow();
    updateSessionShow();
}

function start() {
    if (!timerActive) {
        startTimestamp = Date.now() - (totalTime - timeLeft) * 1000; // lanjut dari pause
    }
    timerActive = true;
    startButtonElement.innerText = "Pause";
    timerId = setInterval(updateTimer, 1000);
}

function pause() {
    timerActive = false;
    startButtonElement.innerText = "Start";
    if (timerId) {
        clearInterval(timerId);
        timerId = null;
    }
}

// Inisialisasi pertama kali
startTimerSetup();
update();
