const timerElement = document.querySelector(".timer");
const startButtonElement = document.querySelector(".start-button");
const resetButtonElement = document.querySelector(".reset-button");
const timeOptionsElement = document.querySelector("#time-options");
const sessionElement = document.querySelector(".session");
const totalSessionElement = document.querySelector("#total-sessions-options");
const timeModeElement = document.querySelector(".time-mode");
const notificationSound = document.querySelector("#notification");
const circleElement = document.querySelector(".circle-only");

// Start Timer Interaction Fix (Mobile Support)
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
    const timeValue = timeOptionsElement.value;
    let workValueInSeconds = (timeValue.endsWith("s")) ?
        parseInt(timeValue) :
        parseInt(timeValue) * 60;

    workTime = workValueInSeconds;
    breakTime = Math.max(5, Math.floor(workTime / 5));
    longBreakTime = Math.max(10, Math.floor(workTime * 0.4));

    totalSessions = parseInt(totalSessionElement.value);
    currentSession = 1;
    breakActive = false;

    totalTime = workTime;
    timeLeft = totalTime;

    timerActive = false;
    timerId = null;
}

function updateSessionShow() {
    const mode = breakActive ? 
        (currentSession < totalSessions ? "Break" : "Long Break") : 
        "Working";
    timeModeElement.innerText = mode;
    sessionElement.innerText = `${currentSession}/${totalSessions}`;
}

function setCirclePercent(percent) {
    const circlePerimeter = 565.49;
    const dashOffset = circlePerimeter - (circlePerimeter * percent) / 100;
    circleElement.style.setProperty("--dash-offset", dashOffset);
}

function updateTimerShow() {
    const minutes = Math.floor(timeLeft / 60).toString().padStart(2, "0");
    const seconds = (timeLeft % 60).toString().padStart(2, "0");
    timerElement.innerText = `${minutes}:${seconds}`;

    const percent = (timeLeft / totalTime) * 100;
    setCirclePercent(percent);
}

function nextSession() {
    breakActive = !breakActive;
    if (!breakActive) currentSession++;

    if (currentSession > totalSessions) {
        reset();
        return;
    }

    totalTime = breakActive ?
        (currentSession < totalSessions ? breakTime : longBreakTime) :
        workTime;

    timeLeft = totalTime;

    showNotification(
        breakActive ? "Good Work!" : "Keep going!",
        breakActive ? "Take a short break!" : "Time to work again!"
    );
}

function showNotification(title, body) {
    if (Notification.permission === "granted") {
        const notification = new Notification(title, { body });
        setTimeout(() => notification.close(), 4000);
    }
}

function finishSession() {
    notificationSound.play().catch(() =>
        console.warn("Audio playback blocked until user interacts")
    );
    nextSession();
    update();
}

function updateTimer() {
    const elapsed = Math.floor((Date.now() - startTimestamp) / 1000);
    timeLeft = totalTime - elapsed;

    if (timeLeft <= 0) {
        clearInterval(timerId);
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
    if (!timerActive) startTimestamp = Date.now();
    timerActive = true;
    startButtonElement.innerText = "Pause";
    timerId = setInterval(updateTimer, 1000);
}

function pause() {
    timerActive = false;
    startButtonElement.innerText = "Start";
    clearInterval(timerId);
}

startTimerSetup();
update();
