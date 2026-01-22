const envelope = document.getElementById('envelope');
const letterContent = document.getElementById('letterContent');
const audioToggle = document.getElementById('audioToggle');
const birthdayAudio = document.getElementById('birthdayAudio');
const letterParagraphs = document.querySelectorAll('.letter-paragraph');
const progressFill = document.getElementById('progressFill');
const progressBar = document.querySelector('.progress-bar');
const currentTimeEl = document.getElementById('currentTime');
const totalTimeEl = document.getElementById('totalTime');

let isEnvelopeOpen = false;
let isAudioPlaying = false;
let isDragging = false;


function openEnvelope() {
    if (isEnvelopeOpen) return;

    isEnvelopeOpen = true;

    envelope.classList.add('opened');

    setTimeout(() => {
        letterContent.classList.remove('hidden');
        setTimeout(() => {
            letterContent.classList.add('revealed');
            revealParagraphs();
            requestAnimationFrame(() => {
                letterContent.scrollTop = 0;
            });
        }, 50);
    }, 800);

    fadeOutHearts();
}

envelope.addEventListener('click', openEnvelope);
envelope.addEventListener('touchend', (e) => {
    e.preventDefault();
    openEnvelope();
});


function revealParagraphs() {
    letterParagraphs.forEach((paragraph, index) => {
        setTimeout(() => {
            paragraph.classList.add('revealed');
        }, index * 400 + 200);
    });
}

let hasScrolled = false;
let scrollRevealEnabled = false;

function enableScrollReveal() {
    if (scrollRevealEnabled) return;
    scrollRevealEnabled = true;

    const observerOptions = {
        threshold: 0.2,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.classList.contains('revealed')) {
                entry.target.classList.add('revealed');
            }
        });
    }, observerOptions);

    letterParagraphs.forEach(paragraph => {
        observer.observe(paragraph);
    });
}

setTimeout(() => {
    if (isEnvelopeOpen) {
        enableScrollReveal();
    }
}, 2000);


function toggleAudio() {
    if (isAudioPlaying) {
        birthdayAudio.pause();
        isAudioPlaying = false;
        audioToggle.classList.remove('playing');
    } else {
        birthdayAudio.play().then(() => {
            isAudioPlaying = true;
            audioToggle.classList.add('playing');
        }).catch(error => {
            console.log('Audio play failed:', error);
        });
    }
}

audioToggle.addEventListener('click', toggleAudio);
audioToggle.addEventListener('touchend', (e) => {
    e.preventDefault();
    toggleAudio();
});

birthdayAudio.addEventListener('ended', () => {
    isAudioPlaying = false;
    audioToggle.classList.remove('playing');
});

birthdayAudio.addEventListener('pause', () => {
    isAudioPlaying = false;
    audioToggle.classList.remove('playing');
});

birthdayAudio.addEventListener('play', () => {
    isAudioPlaying = true;
    audioToggle.classList.add('playing');
});


function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function updateProgress() {
    if (!isDragging && birthdayAudio.duration) {
        const progress = (birthdayAudio.currentTime / birthdayAudio.duration) * 100;
        progressFill.style.width = progress + '%';
        currentTimeEl.textContent = formatTime(birthdayAudio.currentTime);
    }
}

function updateTotalTime() {
    if (birthdayAudio.duration) {
        totalTimeEl.textContent = formatTime(birthdayAudio.duration);
    }
}

birthdayAudio.addEventListener('timeupdate', updateProgress);
birthdayAudio.addEventListener('loadedmetadata', updateTotalTime);
birthdayAudio.addEventListener('durationchange', updateTotalTime);

function seekTo(event) {
    if (!birthdayAudio.duration) return;

    const progressBarRect = progressBar.getBoundingClientRect();
    const clickX = event.clientX - progressBarRect.left;
    const percentage = clickX / progressBarRect.width;
    const newTime = percentage * birthdayAudio.duration;

    birthdayAudio.currentTime = newTime;
    updateProgress();
}

progressBar.addEventListener('click', seekTo);

let isMouseDown = false;

progressBar.addEventListener('mousedown', (e) => {
    isMouseDown = true;
    isDragging = true;
    seekTo(e);
});

document.addEventListener('mousemove', (e) => {
    if (isMouseDown) {
        seekTo(e);
    }
});

document.addEventListener('mouseup', () => {
    isMouseDown = false;
    isDragging = false;
});

progressBar.addEventListener('touchstart', (e) => {
    isDragging = true;
    const touch = e.touches[0];
    const fakeEvent = {
        clientX: touch.clientX
    };
    seekTo(fakeEvent);
});

progressBar.addEventListener('touchmove', (e) => {
    if (isDragging) {
        const touch = e.touches[0];
        const fakeEvent = {
            clientX: touch.clientX
        };
        seekTo(fakeEvent);
    }
});

progressBar.addEventListener('touchend', () => {
    isDragging = false;
});


function fadeOutHearts() {
    const hearts = document.querySelectorAll('.floating-hearts .heart');
    hearts.forEach((heart, index) => {
        setTimeout(() => {
            heart.style.transition = 'opacity 2.5s cubic-bezier(0.4, 0, 0.2, 1)';
            heart.style.opacity = '0';
            heart.style.transform = 'translateY(-20px) rotate(-45deg) scale(0.9)';
        }, index * 150);
    });
}

let lastTouchEnd = 0;
document.addEventListener('touchend', (e) => {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) {
        e.preventDefault();
    }
    lastTouchEnd = now;
}, false);

document.documentElement.style.scrollBehavior = 'smooth';

birthdayAudio.volume = 0.7;
birthdayAudio.load();
updateTotalTime();

window.addEventListener('load', () => {
    setTimeout(() => {
        document.body.classList.add('loaded');
    }, 100);
});

document.addEventListener('visibilitychange', () => {
    if (document.hidden && isAudioPlaying) {
        birthdayAudio.pause();
        isAudioPlaying = false;
        audioToggle.classList.remove('playing');
    }
});
