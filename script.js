document.addEventListener('DOMContentLoaded', () => {
    const hourHand = document.getElementById('hour');
    const minuteHand = document.getElementById('minute');
    const secondHand = document.getElementById('second');
    
    const minInput = document.getElementById('minutesInput');
    const secInput = document.getElementById('secondsInput');
    const startBtn = document.getElementById('startBtn');
    const stopBtn = document.getElementById('stopBtn');
    const status = document.getElementById('status');

    let totalSeconds = 0;
    let timerInterval = null;
    let audioContext = null;

    function updateClock(s) {
        const hrs = Math.floor(s / 3600);
        const mins = Math.floor((s % 3600) / 60);
        const secs = s % 60;

        const hrDeg = (hrs * 30) + (mins * 0.5);
        const minDeg = (mins * 6);
        const secDeg = (secs * 6);

        hourHand.style.transform = `translateX(-50%) rotate(${hrDeg}deg)`;
        minuteHand.style.transform = `translateX(-50%) rotate(${minDeg}deg)`;
        secondHand.style.transform = `translateX(-50%) rotate(${secDeg}deg)`;
    }

    function playAlarm() {
        if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.type = 'sawtooth'; // Suara berisik
        oscillator.frequency.setValueAtTime(440, audioContext.currentTime);
        
        // Membuat suara "beep-beep" yang mengganggu
        gainNode.gain.setValueAtTime(0, audioContext.currentTime);
        for(let i=0; i<10; i++) {
            gainNode.gain.exponentialRampToValueAtTime(1, audioContext.currentTime + i*0.5 + 0.1);
            gainNode.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + i*0.5 + 0.4);
        }

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.start();
        oscillator.stop(audioContext.currentTime + 5); // Berisik selama 5 detik
    }

    startBtn.addEventListener('click', () => {
        if (timerInterval) return;

        const mins = parseInt(minInput.value) || 0;
        const secs = parseInt(secInput.value) || 0;
        totalSeconds = (mins * 60) + secs;

        if (totalSeconds <= 0) {
            status.innerText = "Please set a valid time!";
            return;
        }

        status.innerText = "Timer Running...";
        updateClock(totalSeconds);

        timerInterval = setInterval(() => {
            totalSeconds--;
            updateClock(totalSeconds);

            if (totalSeconds <= 0) {
                clearInterval(timerInterval);
                timerInterval = null;
                status.innerText = "TIME UP! 🚨";
                playAlarm();
            }
        }, 1000);
    });

    stopBtn.addEventListener('click', () => {
        clearInterval(timerInterval);
        timerInterval = null;
        totalSeconds = 0;
        updateClock(0);
        status.innerText = "Timer Reset.";
        minInput.value = '';
        secInput.value = '';
    });

    // Init position
    updateClock(0);
});
