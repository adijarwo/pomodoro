const timerElement = document.querySelector(".timer");
const startButtonElement = document.querySelector(".start-button");
const resetButtonElement = document.querySelector(".reset-button");
const timeOptionsElement =  document.querySelector("#time-options");
const sessionElement = document.querySelector(".session");
const totalSessionElement = document.querySelector("#total-sessions-options");
const timeModeElement = document.querySelector(".time-mode");
const notificationSound = document.querySelector("#notification");
const circleElement = document.querySelector (".circle-only");

startButtonElement.addEventListener("click", toggleStartPause);
resetButtonElement.addEventListener("click", reset)
// Welcome screen start button
const startNowButton = document.querySelector('#start-now');
if (startNowButton) {
    startNowButton.addEventListener('click', () => {
        const welcome = document.getElementById('welcome');
        if (welcome) welcome.style.display = 'none';
        // focus timer start button for keyboard users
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

document.getElementById("toggle-sett").addEventListener("click", () => {
    const sett = document.getElementById("drop-content");
    sett.style.display = sett.style.display === "none" || !sett.style.display ? "flex" : "none";
});

function toggleStartPause(){
    if (timerActive) {
    pause();
} else {
    start();
}
}

function reset(){
    pause();
    startTimerSetup();
    updateTimerShow();
    update();
}

function startTimerSetup(){
    const timeValue = timeOptionsElement.value;
    // support second-based options like '5s' and minute-based options like '25'
    let workValueInSeconds = 0;
    if (timeValue && timeValue.toString().trim().endsWith("s")) {
        workValueInSeconds = parseInt(timeValue, 10);
    } else {
        workValueInSeconds = parseInt(timeValue, 10) * 60;
    }
    const sessionValue = parseInt  (totalSessionElement.value);
    timerActive = false;
    breakActive = false;
    workTime = workValueInSeconds;
    // breakTime: 1/5 of workTime, minimum 1s
    breakTime = Math.max(1, Math.floor(workTime / 5));
    // longBreakTime: either workTime - 10 minutes (600s) for longer sessions or a fraction for short sessions
    if (workTime >= 600) {
        longBreakTime = Math.max(1, workTime - 600);
    } else {
        longBreakTime = Math.max(1, Math.floor(workTime * 0.4));
    }
    totalSessions = sessionValue
    currentSession = 1;
    totalTime = workTime;
    timeLeft = totalTime;
    timerId = null;
}

function updateSessionShow(){
    const mode = breakActive ? (currentSession < totalSessions ? "Break" : "Long Break") : "Working";
    timeModeElement.innerText = mode;
    sessionElement.innerText =  `${currentSession}/${totalSessions}`; 
}

function setCirclePercent(percent) {
    const circlePerimeter = 565.49;
    const dashOffset = circlePerimeter - (circlePerimeter * percent) / 100;
    circleElement.style.setProperty("--dash-offset", dashOffset);
}

function updateTimerShow() {
        const minutes = Math.floor(timeLeft / 60)
        .toString()
        .padStart(2,"0");
    const seconds = (timeLeft % 60).toString().padStart(2,"0");
    timerElement.innerText = `${minutes}:${seconds}`;
    const percent = (timeLeft / totalTime) * 100;
    setCirclePercent(percent);
}

function nextSession(){
    breakActive = !breakActive;
    if (!breakActive) currentSession++;

    if (currentSession <= totalSessions){
        if (breakActive) {
            totalTime = currentSession < totalSessions ? breakTime : longBreakTime;
            showNotification("Good work!", "It's time to take a break");
        } else {
            totalTime =  workTime;
            showNotification("Keep it going!", "It's time to work again");
        }
        timeLeft = totalTime;
    } else {
        reset();
    }   
}

function showNotification(title, body){
    if(Notification.permission === "granted") {
        const notification = new Notification(title, {body});
        setTimeout(() => notification.close(), 4000);
    }
}

function finishSession(){
    notificationSound.play();
    nextSession();
    update();
}

function updateTimer(){
    if (timeLeft > 0) {
        timeLeft--;
        updateTimerShow();
        updateSessionShow();
    } else {
        finishSession();
    }
}

function update(){
    updateTimerShow();
    updateSessionShow();
}

function start(){
    if (Notification.permission !== "granted") {
        Notification.requestPermission();
    }
    timerActive = true;
    startButtonElement.innerText = "Pause";
    timerId = setInterval (updateTimer, 1000);
}

function pause(){
    timerActive = false;
    startButtonElement.innerText = "Start";
    clearInterval(timerId);
}

startTimerSetup();