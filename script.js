document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');
    const millisecondsEl = document.getElementById('milliseconds');
    const startBtn = document.getElementById('startBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const resetBtn = document.getElementById('resetBtn');
    const lapBtn = document.getElementById('lapBtn');
    const lapsList = document.getElementById('lapsList');
    const themeToggle = document.getElementById('themeToggle');

    // Variables
    let startTime = 0;
    let elapsedTime = 0;
    let timerInterval;
    let isRunning = false;
    let laps = [];

    // Audio Context setup for sound feedback
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    let audioCtx;

    function playClickSound() {
        if (!audioCtx) {
            audioCtx = new AudioContext();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(600, audioCtx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.05);
        
        gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.05);
        
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.05);

        // Haptic feedback for mobile
        if (navigator.vibrate) {
            navigator.vibrate(15);
        }
    }

    // Attach sound to buttons
    document.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('mousedown', playClickSound);
        btn.addEventListener('touchstart', playClickSound, {passive: true});
    });

    // Formatting forms
    const pad2 = (num) => num.toString().padStart(2, '0');
    const pad3 = (num) => num.toString().padStart(3, '0');

    function formatTime(time) {
        const h = Math.floor(time / 3600000);
        const m = Math.floor((time % 3600000) / 60000);
        const s = Math.floor((time % 60000) / 1000);
        const ms = time % 1000;
        return { h, m, s, ms };
    }

    function updateDisplay(timeToFormat = elapsedTime) {
        const { h, m, s, ms } = formatTime(timeToFormat);
        hoursEl.textContent = pad2(h);
        minutesEl.textContent = pad2(m);
        secondsEl.textContent = pad2(s);
        millisecondsEl.textContent = pad3(ms);
    }

    function setState(stateStr) {
        document.body.classList.remove('is-stopped', 'is-running', 'is-paused');
        document.body.classList.add(`is-${stateStr}`);
    }

    function startTimer() {
        startTime = Date.now() - elapsedTime;
        timerInterval = setInterval(() => {
            elapsedTime = Date.now() - startTime;
            updateDisplay();
        }, 10);
        
        isRunning = true;
        startBtn.classList.add('hidden');
        pauseBtn.classList.remove('hidden');
        lapBtn.disabled = false;
        resetBtn.disabled = false;
        
        // Trigger elegant styling
        setState('running');
    }

    function pauseTimer() {
        clearInterval(timerInterval);
        isRunning = false;
        pauseBtn.classList.add('hidden');
        startBtn.classList.remove('hidden');
        
        // Trigger subtle transition states for paused
        setState('paused');
    }

    function resetTimer() {
        clearInterval(timerInterval);
        isRunning = false;
        elapsedTime = 0;
        updateDisplay();
        
        startBtn.classList.remove('hidden');
        pauseBtn.classList.add('hidden');
        lapBtn.disabled = true;
        resetBtn.disabled = true;
        
        setState('stopped');
        
        // Clear laps
        laps = [];
        lapsList.innerHTML = '';
    }

    function addLap() {
        const currentLapTime = elapsedTime;
        const lapDiff = laps.length > 0 ? currentLapTime - laps[laps.length - 1].total : currentLapTime;
        
        laps.push({ total: currentLapTime, diff: lapDiff });
        
        const { h, m, s, ms } = formatTime(lapDiff);
        
        const li = document.createElement('li');
        li.className = 'lap-item';
        
        const lapNum = document.createElement('span');
        lapNum.className = 'lap-number';
        lapNum.innerHTML = `<i class="fas fa-flag-checkered"></i> Lap ${laps.length}`;
        
        const lapTimeSpan = document.createElement('span');
        lapTimeSpan.className = 'lap-time';
        lapTimeSpan.textContent = h > 0 ? `${pad2(h)}:${pad2(m)}:${pad2(s)}.${pad3(ms)}` : `${pad2(m)}:${pad2(s)}.${pad3(ms)}`;
        
        li.appendChild(lapNum);
        li.appendChild(lapTimeSpan);
        
        lapsList.insertBefore(li, lapsList.firstChild);
    }

    // Set action listeners
    startBtn.addEventListener('click', startTimer);
    pauseBtn.addEventListener('click', pauseTimer);
    resetBtn.addEventListener('click', resetTimer);
    lapBtn.addEventListener('click', addLap);

    // Initial paint state
    setState('stopped');
    updateDisplay(0);

    // Light/Dark Theme toggle mechanism
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('light-theme');
        document.body.classList.toggle('dark-theme');
        
        const icon = themeToggle.querySelector('i');
        if (document.body.classList.contains('light-theme')) {
            icon.classList.remove('fa-sun');
            icon.classList.add('fa-moon');
        } else {
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
        }
    });

});
