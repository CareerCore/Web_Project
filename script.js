
// 1. AOS ANIMATIONS
document.addEventListener("DOMContentLoaded", function () {
    AOS.init({
        duration: 800,
        easing: 'ease-in-out',
        once: false,
        mirror: false
    });

    initParallaxScroll();
    initStoryRowParallaxReveal();
});

// 1.5 CHAPTER TRANSITION PORTAL (EASY ON/OFF)
const ENABLE_PORTAL_TRANSITION = true;
const chapterPortal = document.getElementById('chapter-portal');
const chapterPortalTitle = document.getElementById('chapter-portal-title');
let isPortalLocked = false;
let lastPortalSection = '';

function triggerChapterPortal(title, sectionId) {
    if (!ENABLE_PORTAL_TRANSITION || !chapterPortal || !chapterPortalTitle || isPortalLocked) return;
    if (lastPortalSection === sectionId) return;

    isPortalLocked = true;
    lastPortalSection = sectionId;
    chapterPortalTitle.textContent = title;

    chapterPortal.classList.remove('is-active');
    void chapterPortal.offsetWidth;
    chapterPortal.classList.add('is-active');
    triggerSoundReactivePulse('soft');

    setTimeout(() => {
        chapterPortal.classList.remove('is-active');
        isPortalLocked = false;
    }, 1900);
}

if (ENABLE_PORTAL_TRANSITION && chapterPortal && chapterPortalTitle) {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!reduceMotion && 'IntersectionObserver' in window) {
        const chapterMap = [
            { id: 'module1', title: 'Chapter 1: The Whispering Woods' },
            { id: 'module2', title: 'Chapter 2: The Time Chamber' },
            { id: 'module3', title: 'Chapter 3: Whispers in the Dark' },
            { id: 'module4', title: 'Story II: The Mirror Dimension' },
            { id: 'module5', title: 'Story III: Whispers of the Abyss' }
        ];

        const portalObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const foundChapter = chapterMap.find(chapter => chapter.id === entry.target.id);
                if (!foundChapter) return;
                triggerChapterPortal(foundChapter.title, foundChapter.id);
            });
        }, {
            threshold: 0.25
        });

        chapterMap.forEach(chapter => {
            const section = document.getElementById(chapter.id);
            if (section) portalObserver.observe(section);
        });

        const chapterById = Object.fromEntries(chapterMap.map(ch => [ch.id, ch.title]));
        document.querySelectorAll('.nav-links a[href^="#module"]').forEach(link => {
            link.addEventListener('click', () => {
                const targetId = link.getAttribute('href').replace('#', '');
                const targetTitle = chapterById[targetId];
                if (!targetTitle) return;

                // Allow re-trigger when user intentionally navigates from navbar
                lastPortalSection = '';
                setTimeout(() => triggerChapterPortal(targetTitle, targetId), 60);
            });
        });
    }
}

const ENABLE_TYPEWRITER_REVEAL = true;
const ENABLE_ENDING_BADGES = true;
const ENABLE_MODULE_PARTICLES = true;
const ENABLE_PERFORMANCE_MODE = true;
const ENABLE_SOUND_REACTIVE_EFFECTS = true;
const ENABLE_EASTER_EGG = true;
const ENABLE_PARALLAX_SCROLL = true;
const ENABLE_SAVE_AND_CONTINUE = true;
const ENABLE_CHAPTER3_PUZZLE = true;

const STORY_PROGRESS_KEY = 'taleweaver-progress';
const CHAPTER3_UNLOCK_KEY = 'taleweaver-chapter3-unlocked';
const STORY_AUTO_RESTORED_KEY = 'taleweaver-progress-restored';
const resumeStoryButton = document.getElementById('resume-story');
const progressSectionMap = [
    { id: 'story-cover', label: 'Story Cover' },
    { id: 'module1', label: 'Chapter 1' },
    { id: 'module2', label: 'Chapter 2' },
    { id: 'module3', label: 'Chapter 3' },
    { id: 'module4', label: 'Story II' },
    { id: 'module5', label: 'Story III' },
    { id: 'extras', label: 'Beyond the Unknown' }
];

function getSavedStoryProgress() {
    try {
        return JSON.parse(localStorage.getItem(STORY_PROGRESS_KEY) || 'null');
    } catch (error) {
        return null;
    }
}

function updateResumeStoryButton(saved) {
    if (!resumeStoryButton) return;

    const hasValidSection = !!saved && typeof saved.sectionId === 'string' && !!document.getElementById(saved.sectionId);
    if (!hasValidSection) {
        resumeStoryButton.classList.remove('is-visible');
        return;
    }

    const label = saved.label || 'Last Chapter';
    resumeStoryButton.textContent = `↩ Resume: ${label}`;
    resumeStoryButton.title = `Continue from ${label}`;
    resumeStoryButton.classList.add('is-visible');
}

function saveStoryProgress(sectionId) {
    const chapter = progressSectionMap.find(item => item.id === sectionId);
    if (!chapter) return;

    const current = getSavedStoryProgress();
    if (current && current.sectionId === chapter.id) return;

    const next = {
        sectionId: chapter.id,
        label: chapter.label,
        updatedAt: Date.now()
    };

    try {
        localStorage.setItem(STORY_PROGRESS_KEY, JSON.stringify(next));
    } catch (error) {
        return;
    }

    updateResumeStoryButton(next);
}

function scrollToStorySection(sectionId) {
    const target = document.getElementById(sectionId);
    if (!target) return;

    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function initSaveAndContinue() {
    if (!ENABLE_SAVE_AND_CONTINUE) return;

    updateResumeStoryButton(getSavedStoryProgress());

    if (resumeStoryButton) {
        resumeStoryButton.addEventListener('click', () => {
            const saved = getSavedStoryProgress();
            if (!saved || !saved.sectionId) return;
            scrollToStorySection(saved.sectionId);
        });
    }

    if ('IntersectionObserver' in window) {
        const sectionObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                saveStoryProgress(entry.target.id);
            });
        }, {
            threshold: 0.55
        });

        progressSectionMap.forEach(item => {
            const section = document.getElementById(item.id);
            if (section) sectionObserver.observe(section);
        });
    }

    window.addEventListener('load', () => {
        if (window.location.hash) return;
        if (sessionStorage.getItem(STORY_AUTO_RESTORED_KEY) === 'done') return;

        const saved = getSavedStoryProgress();
        if (!saved || !saved.sectionId) return;

        sessionStorage.setItem(STORY_AUTO_RESTORED_KEY, 'done');
        setTimeout(() => {
            scrollToStorySection(saved.sectionId);
        }, 380);
    });
}

initSaveAndContinue();

let soundReactiveTimer = null;

function initStoryRowParallaxReveal() {
    const storyRows = document.querySelectorAll('#module1 .story-row, #module2 .story-row, #module3 .story-row, #module4 .story-row, #module5 .story-row');
    if (!storyRows.length) return;

    storyRows.forEach((row, index) => {
        row.classList.add('parallax-appear');
        row.style.setProperty('--row-stagger-delay', `${(index % 3) * 90}ms`);

        if (row.closest('#module1')) {
            row.style.setProperty('--row-reveal-distance', '52px');
            row.style.setProperty('--row-reveal-duration', '860ms');
            return;
        }

        if (row.closest('#module2')) {
            row.style.setProperty('--row-reveal-distance', '72px');
            row.style.setProperty('--row-reveal-duration', '930ms');
            return;
        }

        if (row.closest('#module3')) {
            row.style.setProperty('--row-reveal-distance', '88px');
            row.style.setProperty('--row-reveal-duration', '980ms');
            return;
        }

        if (row.closest('#module4')) {
            row.style.setProperty('--row-reveal-distance', '66px');
            row.style.setProperty('--row-reveal-duration', '910ms');
            return;
        }

        if (row.closest('#module5')) {
            row.style.setProperty('--row-reveal-distance', '70px');
            row.style.setProperty('--row-reveal-duration', '940ms');
        }
    });

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) {
        storyRows.forEach(row => row.classList.add('is-visible'));
        return;
    }

    const rowObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const row = entry.target;

            if (entry.isIntersecting) {
                row.classList.add('is-visible');
                row.classList.remove('is-past');
                return;
            }

            row.classList.remove('is-visible');

            if (entry.boundingClientRect.top < 0) {
                row.classList.add('is-past');
                return;
            }

            row.classList.remove('is-past');
        });
    }, {
        threshold: 0.24,
        rootMargin: '0px 0px -12% 0px'
    });

    storyRows.forEach(row => rowObserver.observe(row));
}

function initParallaxScroll() {
    if (!ENABLE_PARALLAX_SCROLL) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
    if (reduceMotion || coarsePointer) return;

    const sectionConfigs = [
        { id: 'story-cover', speed: 0.09 },
        { id: 'module1', speed: 0.14 },
        { id: 'module2', speed: 0.12 },
        { id: 'module3', speed: 0.08 },
        { id: 'module4', speed: 0.1 },
        { id: 'module5', speed: 0.1 }
    ];

    const sections = sectionConfigs
        .map(config => {
            const element = document.getElementById(config.id);
            if (!element) return null;
            return { element, speed: config.speed };
        })
        .filter(Boolean);

    const layerConfigs = [
        { selector: '.hero-content', speed: 0.16, max: 52 },
        { selector: '#module1 .ambient-particles', speed: 0.22, max: 56 },
        { selector: '#module2 .ambient-particles', speed: 0.18, max: 46 },
        { selector: '#module3 .ambient-particles', speed: 0.14, max: 34 },
        { selector: '#module4 .ambient-particles', speed: 0.16, max: 38 },
        { selector: '#module5 .ambient-particles', speed: 0.16, max: 38 }
    ];

    const layers = layerConfigs.flatMap(config => {
        return Array.from(document.querySelectorAll(config.selector)).map(element => ({
            element,
            speed: config.speed,
            max: config.max
        }));
    });

    if (!sections.length && !layers.length) return;

    let parallaxTicking = false;

    const renderParallax = () => {
        const viewportHeight = window.innerHeight || 1;

        sections.forEach(({ element, speed }) => {
            const rect = element.getBoundingClientRect();
            if (rect.bottom < -140 || rect.top > viewportHeight + 140) return;

            const centerOffset = (rect.top + rect.height / 2 - viewportHeight / 2) / viewportHeight;
            const bgShift = Math.max(-90, Math.min(90, -centerOffset * speed * 260));
            element.style.setProperty('--bg-parallax-shift', `${bgShift.toFixed(2)}px`);
        });

        layers.forEach(({ element, speed, max }) => {
            const rect = element.getBoundingClientRect();

            if (rect.bottom < -120 || rect.top > viewportHeight + 120) {
                return;
            }

            const centerOffset = (rect.top + rect.height / 2 - viewportHeight / 2) / viewportHeight;
            const translateY = Math.max(-max, Math.min(max, -centerOffset * speed * 220));

            element.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0)`;
            element.style.willChange = 'transform';
        });

        parallaxTicking = false;
    };

    const queueParallaxFrame = () => {
        if (parallaxTicking) return;
        parallaxTicking = true;
        requestAnimationFrame(renderParallax);
    };

    window.addEventListener('scroll', queueParallaxFrame, { passive: true });
    window.addEventListener('resize', queueParallaxFrame);
    queueParallaxFrame();
}

function triggerSoundReactivePulse(level = 'soft') {
    if (!ENABLE_SOUND_REACTIVE_EFFECTS) return;

    document.body.classList.add('sound-reactive-mode');
    document.body.classList.remove('sound-reactive-soft', 'sound-reactive-burst');
    document.body.classList.add(level === 'burst' ? 'sound-reactive-burst' : 'sound-reactive-soft');

    if (soundReactiveTimer) {
        clearTimeout(soundReactiveTimer);
    }

    soundReactiveTimer = setTimeout(() => {
        document.body.classList.remove('sound-reactive-soft', 'sound-reactive-burst');
    }, level === 'burst' ? 1100 : 900);
}
// 1.6 TYPEWRITER REVEAL (EASY ON/OFF)
if (ENABLE_TYPEWRITER_REVEAL && 'IntersectionObserver' in window) {
    const keyParagraphs = [
        document.querySelector('#module1 .story-row .story-box p'),
        document.querySelector('#module2 .story-row .story-box p'),
        document.querySelector('#module3 .story-row .story-box p')
    ].filter(Boolean);

    const runTypewriter = (element) => {
        if (element.dataset.typed === 'true') return;

        const fullText = element.textContent.trim();
        element.dataset.typed = 'true';
        element.classList.add('typewriter-reveal', 'is-typing');
        element.textContent = '';

        let charIndex = 0;
        const speed = 18;

        const typeStep = () => {
            charIndex += 1;
            element.textContent = fullText.slice(0, charIndex);

            if (charIndex < fullText.length) {
                setTimeout(typeStep, speed);
                return;
            }

            element.classList.remove('is-typing');
        };

        typeStep();
    };

    const typeObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            runTypewriter(entry.target);
            observer.unobserve(entry.target);
        });
    }, {
        threshold: 0.6
    });

    keyParagraphs.forEach(p => typeObserver.observe(p));
}
// 2. CINEMATIC PRELOADER
window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');

    if (!sessionStorage.getItem('taleWeaverLoaded')) {
        setTimeout(() => {
            if (preloader) {
                preloader.style.opacity = '0';
                preloader.style.visibility = 'hidden';
            }
            sessionStorage.setItem('taleWeaverLoaded', 'true');
        }, 2500);
    } else {
        if (preloader) {
            preloader.style.display = 'none';
        }
    }
});
// 3. READING PROGRESS BAR
window.addEventListener('scroll', function () {
    let winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    let height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    let scrolled = (winScroll / height) * 100;

    const myBar = document.getElementById("myBar");
    if (myBar) myBar.style.width = scrolled + "%";
});
// 4. HORROR MODULE: FLASHLIGHT EFFECT
const module3 = document.getElementById('module3');
const flashlight = document.querySelector('.flashlight-overlay');
const module3LockOverlay = document.getElementById('module3-lock-overlay');
const chapter3PuzzleGate = document.getElementById('chapter3-puzzle-gate');
const chapter3AnswerInput = document.getElementById('chapter3-answer');
const chapter3UnlockButton = document.getElementById('chapter3-unlock');
const chapter3Feedback = document.getElementById('chapter3-feedback');

let flashlightFrameId = null;
let flashlightTargetX = 50;
let flashlightTargetY = 50;

function isChapter3Unlocked() {
    try {
        return localStorage.getItem(CHAPTER3_UNLOCK_KEY) === 'true';
    } catch (error) {
        return false;
    }
}

function setChapter3Unlocked(value) {
    try {
        localStorage.setItem(CHAPTER3_UNLOCK_KEY, value ? 'true' : 'false');
    } catch (error) {
        return;
    }
}

function setChapter3LockState(isUnlocked) {
    if (!module3) return;

    module3.classList.toggle('chapter-locked', !isUnlocked);

    if (module3LockOverlay) {
        module3LockOverlay.textContent = isUnlocked
            ? 'Chapter 3 unlocked. The darkness welcomes you.'
            : 'Chapter 3 is locked. Solve the Time Lock Puzzle in Chapter 2.';
    }

    if (chapter3AnswerInput) {
        chapter3AnswerInput.disabled = isUnlocked;
    }

    if (chapter3UnlockButton) {
        chapter3UnlockButton.disabled = isUnlocked;
        chapter3UnlockButton.textContent = isUnlocked ? 'Chapter 3 Unlocked' : 'Unlock Chapter 3';
    }

    if (chapter3PuzzleGate) {
        chapter3PuzzleGate.classList.toggle('is-solved', isUnlocked);
    }
}

function showChapter3PuzzleFeedback(message, isSuccess) {
    if (!chapter3Feedback) return;

    chapter3Feedback.textContent = message;
    chapter3Feedback.classList.remove('success', 'error');
    chapter3Feedback.classList.add(isSuccess ? 'success' : 'error');
}

function isValidChapter3Answer(rawAnswer) {
    const normalized = (rawAnswer || '').trim().toLowerCase();
    const acceptedAnswers = ['dark', 'darkness', 'shadow', 'the dark', 'the darkness', 'the shadow'];
    return acceptedAnswers.includes(normalized);
}

function attemptChapter3Unlock() {
    if (!chapter3AnswerInput) return;

    const answer = chapter3AnswerInput.value;
    if (!isValidChapter3Answer(answer)) {
        showChapter3PuzzleFeedback('Not quite. Hint: focus on the carved line in Chapter 2.', false);
        return;
    }

    setChapter3Unlocked(true);
    setChapter3LockState(true);
    showChapter3PuzzleFeedback('Chapter 3 unlocked. Your path is open.', true);
    triggerSoundReactivePulse('burst');

    setTimeout(() => {
        scrollToStorySection('module3');
    }, 220);
}

function initChapter3PuzzleGate() {
    if (!ENABLE_CHAPTER3_PUZZLE || !module3) return;

    setChapter3LockState(isChapter3Unlocked());

    if (chapter3UnlockButton) {
        chapter3UnlockButton.addEventListener('click', attemptChapter3Unlock);
    }

    if (chapter3AnswerInput) {
        chapter3AnswerInput.addEventListener('keydown', (event) => {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            attemptChapter3Unlock();
        });
    }

    document.querySelectorAll('.nav-links a[href="#module3"]').forEach(link => {
        link.addEventListener('click', (event) => {
            if (isChapter3Unlocked()) return;
            event.preventDefault();
            scrollToStorySection('chapter3-puzzle-gate');
            showChapter3PuzzleFeedback('Solve this puzzle first to enter Chapter 3.', false);
            if (chapter3AnswerInput) chapter3AnswerInput.focus();
        });
    });
}

initChapter3PuzzleGate();

// =========================================
// 8.5 HIDDEN COLLECTIBLES (ECHO FRAGMENTS)
// =========================================
const ENABLE_COLLECTIBLES = true;
const COLLECTIBLES_KEY = 'taleweaver-collectibles';
const COLLECTIBLES_REWARD_SEEN_KEY = 'taleweaver-reward-seen';

function getCollectedFragments() {
    try {
        return JSON.parse(localStorage.getItem(COLLECTIBLES_KEY) || '[]');
    } catch (error) {
        return [];
    }
}

function setCollectedFragments(fragments) {
    try {
        localStorage.setItem(COLLECTIBLES_KEY, JSON.stringify(fragments));
    } catch (error) {
        return;
    }
}

function updateCollectiblesUI() {
    const collected = getCollectedFragments();
    const counter = document.getElementById('fragment-count');
    if (counter) {
        counter.textContent = collected.length;
    }

    const collectiblesCounter = document.getElementById('collectibles-counter');
    if (collectiblesCounter && collected.length === 3) {
        collectiblesCounter.classList.add('all-collected');
    }

    document.querySelectorAll('.hidden-fragment').forEach(btn => {
        const fragmentId = btn.getAttribute('data-fragment-id');
        if (collected.includes(fragmentId)) {
            btn.classList.add('collected');
            btn.disabled = true;
        } else {
            btn.classList.remove('collected');
            btn.disabled = false;
        }
    });
}

function collectFragment(fragmentId) {
    const collected = getCollectedFragments();
    if (collected.includes(fragmentId)) return;

    collected.push(fragmentId);
    setCollectedFragments(collected);
    updateCollectiblesUI();

    triggerSoundReactivePulse('soft');
    showAchievement('Echo Fragment Found', 'You collected a hidden echo: ' + collected.length + '/3');

    if (collected.length === 3) {
        showCollectiblesReward();
    }
}

function showCollectiblesReward() {
    const rewardPanel = document.getElementById('collectibles-reward');
    const rewardMessage = document.getElementById('reward-message');

    if (!rewardPanel || !rewardMessage) return;

    const seen = localStorage.getItem(COLLECTIBLES_REWARD_SEEN_KEY) === 'true';

    rewardMessage.innerHTML = seen
        ? 'All Echo Fragments collected! You have awakened the hidden truth.<br><em>"The echoes remember what you have forgotten."</em>'
        : 'All Echo Fragments collected! You have awakened the hidden truth.<br><em>"The echoes remember what you have forgotten."</em>';

    rewardPanel.style.display = 'block';
    triggerSoundReactivePulse('burst');

    localStorage.setItem(COLLECTIBLES_REWARD_SEEN_KEY, 'true');
}

function initCollectibles() {
    if (!ENABLE_COLLECTIBLES) return;

    updateCollectiblesUI();

    document.querySelectorAll('.hidden-fragment').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const fragmentId = btn.getAttribute('data-fragment-id');
            if (fragmentId && !btn.classList.contains('collected')) {
                collectFragment(fragmentId);
            }
        });
    });

    const rewardClose = document.getElementById('reward-close');
    if (rewardClose) {
        rewardClose.addEventListener('click', () => {
            const rewardPanel = document.getElementById('collectibles-reward');
            if (rewardPanel) rewardPanel.style.display = 'none';
        });
    }
}

initCollectibles();

if (module3 && flashlight) {
    module3.addEventListener('mouseenter', () => {
        triggerSoundReactivePulse('burst');
    });

    module3.addEventListener('mousemove', function (e) {
        const rect = module3.getBoundingClientRect();
        flashlightTargetX = e.clientX - rect.left;
        flashlightTargetY = e.clientY - rect.top;

        if (flashlightFrameId) return;

        flashlightFrameId = requestAnimationFrame(() => {
            flashlight.style.setProperty('--flash-x', `${flashlightTargetX}px`);
            flashlight.style.setProperty('--flash-y', `${flashlightTargetY}px`);
            flashlightFrameId = null;
        });
    });
    module3.addEventListener('mouseleave', function () {
        if (flashlightFrameId) {
            cancelAnimationFrame(flashlightFrameId);
            flashlightFrameId = null;
        }

        flashlight.style.setProperty('--flash-x', '50%');
        flashlight.style.setProperty('--flash-y', '50%');
    });
}
// 5. FINAL CHOICE POPUP & LOGIC
const runAwayBtn = document.querySelector('.run-away');
const acceptDarkBtn = document.querySelector('.accept-dark');
const faceEchoBtn = document.querySelector('.face-echo');
const secretEchoBtn = document.getElementById('secret-echo');
const badgeList = document.getElementById('badge-list');
const popup = document.createElement('div');
popup.classList.add('choice-popup');
popup.innerHTML = `
    <h3 style="margin-bottom: 15px; color: #ffd700; letter-spacing: 2px;">THE ECHOES DO NOT SLEEP</h3>
    <p id="choice-message" style="margin-bottom: 20px; font-size: 1.1rem; line-height: 1.6;"></p>
    <div class="choice-popup-actions">
        <button class="choice-btn share-ending-btn" style="border-color: #ffd700; color: #ffd700;">Share Ending Card</button>
        <button class="choice-btn close-btn" style="border-color: #ffd700; color: #ffd700;">Close</button>
    </div>
`;
document.body.appendChild(popup);

const secretPopup = document.createElement('div');
secretPopup.classList.add('choice-popup', 'secret-popup');
secretPopup.innerHTML = `
    <h3 style="margin-bottom: 15px; color: #ffe8a1; letter-spacing: 2px;">HIDDEN ECHO FOUND</h3>
    <p id="secret-message" style="margin-bottom: 20px; font-size: 1.1rem; line-height: 1.6;"></p>
    <button class="choice-btn secret-close-btn" style="border-color: #ffe8a1; color: #ffe8a1;">Close</button>
`;
document.body.appendChild(secretPopup);

const endingSharePopup = document.createElement('div');
endingSharePopup.classList.add('choice-popup', 'ending-share-popup');
endingSharePopup.innerHTML = `
    <div id="ending-share-card" class="ending-share-card">
        <h3 id="ending-share-title">ENDING: UNKNOWN</h3>
        <p id="ending-share-body">Your fate will appear here after you choose an ending.</p>
        <div class="ending-share-brand">TaleWeaver | The Echoes of Eternity</div>
    </div>
    <div class="choice-popup-actions">
        <button class="choice-btn copy-ending-btn" type="button">Copy Text</button>
        <button class="choice-btn download-ending-btn" type="button">Download Card</button>
        <button class="choice-btn close-ending-share-btn" type="button">Close</button>
    </div>
`;
document.body.appendChild(endingSharePopup);

const achievementToast = document.createElement('div');
achievementToast.className = 'achievement-toast';
document.body.appendChild(achievementToast);

const popupCloseBtn = popup.querySelector('.close-btn');
const shareEndingBtn = popup.querySelector('.share-ending-btn');
const choiceMessageElement = document.getElementById('choice-message');
const secretPopupCloseBtn = secretPopup.querySelector('.secret-close-btn');
const secretMessageElement = document.getElementById('secret-message');
const endingShareTitleElement = endingSharePopup.querySelector('#ending-share-title');
const endingShareBodyElement = endingSharePopup.querySelector('#ending-share-body');
const copyEndingBtn = endingSharePopup.querySelector('.copy-ending-btn');
const downloadEndingBtn = endingSharePopup.querySelector('.download-ending-btn');
const closeEndingShareBtn = endingSharePopup.querySelector('.close-ending-share-btn');
let currentEndingForShare = null;

const endingSet = {
    runAway: {
        title: 'ENDING: LOST IN ROOTS',
        message: 'You run until breath fades. The forest keeps shifting, and your footprints vanish. You survive... but never leave.',
        color: '#ffe8a1',
        badge: { key: 'forest-lost', label: 'Lost Wanderer' }
    },
    acceptDark: {
        title: 'ENDING: CROWN OF SHADOW',
        message: 'The dark accepts you as one of its own. Your name fades, your eyes glow, and the abyss calls you keeper.',
        color: '#d4af37',
        badge: { key: 'shadow-crowned', label: 'Abyss Walker' }
    },
    faceEcho: {
        title: 'ENDING: HEART OF ETERNITY',
        message: 'You face the echo and speak your true name. The curse cracks. Dawn returns, and the city remembers you.',
        color: '#ffd700',
        badge: { key: 'echo-breaker', label: 'Echo Breaker' }
    }
};

const secretBadge = { key: 'hidden-echo', label: 'Secret Listener' };
function getUnlockedBadges() {
    try {
        return JSON.parse(localStorage.getItem('taleweaver-badges') || '[]');
    } catch (error) {
        return [];
    }
}

function setUnlockedBadges(badges) {
    localStorage.setItem('taleweaver-badges', JSON.stringify(badges));
}

function renderBadges() {
    if (!badgeList) return;

    const badges = getUnlockedBadges();
    badgeList.innerHTML = '';

    if (badges.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'badge-empty';
        empty.textContent = 'No badges unlocked yet. Choose your fate below.';
        badgeList.appendChild(empty);
        return;
    }

    badges.forEach(badge => {
        const chip = document.createElement('div');
        chip.className = 'badge-item';
        chip.textContent = badge.label;
        badgeList.appendChild(chip);
    });
}

function unlockBadge(badge) {
    if (!ENABLE_ENDING_BADGES || !badge) return;

    const badges = getUnlockedBadges();
    const alreadyUnlocked = badges.some(item => item.key === badge.key);
    if (alreadyUnlocked) return;

    badges.push(badge);
    setUnlockedBadges(badges);
    renderBadges();
}

function showAchievement(title, description) {
    if (!achievementToast) return;

    achievementToast.innerHTML = `
        <strong>Achievement Unlocked</strong>
        <div>${title}</div>
        <div style="margin-top: 4px; color: #d6c184;">${description}</div>
    `;

    achievementToast.classList.remove('is-visible');
    void achievementToast.offsetWidth;
    achievementToast.classList.add('is-visible');

    setTimeout(() => {
        achievementToast.classList.remove('is-visible');
    }, 2600);
}

function buildEndingShareText(ending) {
    return [
        `I got ${ending.title} in TaleWeaver.`,
        ending.message,
        `Badge: ${ending.badge.label}`
    ].join(' ');
}

function renderEndingShareCard(ending) {
    if (!ending || !endingShareTitleElement || !endingShareBodyElement) return;

    endingShareTitleElement.textContent = ending.title;
    endingShareBodyElement.textContent = ending.message;
    endingShareTitleElement.style.color = ending.color;
}

function wrapCardText(context, text, maxWidth, lineHeight, x, startY) {
    const words = text.split(' ');
    let line = '';
    let y = startY;

    words.forEach(word => {
        const testLine = line ? `${line} ${word}` : word;
        const width = context.measureText(testLine).width;
        if (width > maxWidth && line) {
            context.fillText(line, x, y);
            line = word;
            y += lineHeight;
            return;
        }

        line = testLine;
    });

    if (line) context.fillText(line, x, y);
    return y;
}

function createEndingCardCanvas(ending) {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');

    if (!ctx) return null;

    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#0a0703');
    gradient.addColorStop(1, '#1d1206');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = ending.color;
    ctx.lineWidth = 8;
    ctx.strokeRect(40, 40, canvas.width - 80, canvas.height - 80);

    ctx.fillStyle = ending.color;
    ctx.font = '700 62px Cinzel Decorative, serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE ECHOES OF ETERNITY', canvas.width / 2, 170);

    ctx.fillStyle = '#ffe8a1';
    ctx.font = '700 52px Cinzel Decorative, serif';
    ctx.fillText(ending.title, canvas.width / 2, 290);

    ctx.fillStyle = '#f8f0d2';
    ctx.font = '42px Cormorant Garamond, serif';
    ctx.textAlign = 'left';
    wrapCardText(ctx, ending.message, canvas.width - 200, 58, 100, 430);

    ctx.fillStyle = '#d4af37';
    ctx.font = '600 44px EB Garamond, serif';
    ctx.fillText(`Badge: ${ending.badge.label}`, 100, 1080);

    ctx.fillStyle = '#c9b689';
    ctx.font = '36px Cormorant Garamond, serif';
    ctx.fillText('I survived TaleWeaver. What ending did you get?', 100, 1165);

    ctx.fillStyle = '#998356';
    ctx.font = '600 30px EB Garamond, serif';
    ctx.fillText('taleweaver | interactive story', 100, 1240);

    return canvas;
}

function showEndingSharePopup() {
    if (!currentEndingForShare) return;
    renderEndingShareCard(currentEndingForShare);
    endingSharePopup.style.display = 'block';
}

function showEnding(endingKey, addGlitch = false) {
    const ending = endingSet[endingKey];
    if (!ending || !choiceMessageElement) return;

    popup.style.borderColor = ending.color;
    popup.querySelector('h3').style.color = ending.color;
    popup.querySelector('h3').textContent = ending.title;
    if (popupCloseBtn) {
        popupCloseBtn.style.borderColor = ending.color;
        popupCloseBtn.style.color = ending.color;
    }
    if (shareEndingBtn) {
        shareEndingBtn.style.borderColor = ending.color;
        shareEndingBtn.style.color = ending.color;
    }
    choiceMessageElement.innerHTML = `${ending.message} <br><br><strong>Badge Unlocked:</strong> ${ending.badge.label}`;
    currentEndingForShare = ending;

    unlockBadge(ending.badge);
    triggerSoundReactivePulse(addGlitch ? 'burst' : 'soft');

    if (addGlitch) {
        const glitchDiv = document.createElement('div');
        glitchDiv.classList.add('glitch');
        document.body.appendChild(glitchDiv);
        glitchDiv.style.display = 'block';

        setTimeout(() => {
            popup.style.display = 'block';
            glitchDiv.style.display = 'none';
            glitchDiv.remove();
        }, 280);
        return;
    }

    popup.style.display = 'block';
}

renderBadges();

if (secretPopupCloseBtn) {
    secretPopupCloseBtn.addEventListener('click', () => {
        secretPopup.style.display = 'none';
    });
}

if (ENABLE_EASTER_EGG && secretEchoBtn) {
    secretEchoBtn.addEventListener('click', () => {
        if (secretMessageElement) {
            secretMessageElement.innerHTML = 'The forest is listening. You found the quiet note between the chapters. <br><br><strong>Badge Unlocked:</strong> Secret Listener';
        }

        unlockBadge(secretBadge);
        showAchievement('Secret Listener', 'You found the hidden echo in the opening scene.');
        triggerSoundReactivePulse('burst');
        secretPopup.style.display = 'block';
    });
}

if (popupCloseBtn) {
    popupCloseBtn.addEventListener('click', () => {
        popup.style.display = 'none';
    });
}

if (shareEndingBtn) {
    shareEndingBtn.addEventListener('click', () => {
        showEndingSharePopup();
    });
}

if (copyEndingBtn) {
    copyEndingBtn.addEventListener('click', async () => {
        if (!currentEndingForShare) return;

        const shareText = buildEndingShareText(currentEndingForShare);
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(shareText);
            showAchievement('Ending Copied', 'Your ending text is ready to share.');
            return;
        }

        const fallback = document.createElement('textarea');
        fallback.value = shareText;
        document.body.appendChild(fallback);
        fallback.select();
        document.execCommand('copy');
        fallback.remove();
        showAchievement('Ending Copied', 'Your ending text is ready to share.');
    });
}

if (downloadEndingBtn) {
    downloadEndingBtn.addEventListener('click', () => {
        if (!currentEndingForShare) return;

        const cardCanvas = createEndingCardCanvas(currentEndingForShare);
        if (!cardCanvas) return;

        const link = document.createElement('a');
        link.download = `${currentEndingForShare.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
        link.href = cardCanvas.toDataURL('image/png');
        link.click();
        showAchievement('Card Downloaded', 'Your ending card image was downloaded.');
    });
}

if (closeEndingShareBtn) {
    closeEndingShareBtn.addEventListener('click', () => {
        endingSharePopup.style.display = 'none';
    });
}
if (runAwayBtn) {
    runAwayBtn.addEventListener('click', () => {
        showEnding('runAway');
    });
}

if (acceptDarkBtn) {
    acceptDarkBtn.addEventListener('click', () => {
        showEnding('acceptDark', true);
    });
}

if (faceEchoBtn) {
    faceEchoBtn.addEventListener('click', () => {
        showEnding('faceEcho');
    });
}

// 6. CUSTOM CURSOR & MAGNETIC LINKS
const dot = document.querySelector('.cursor-dot');
const ring = document.querySelector('.cursor-ring');
const interactiveElements = document.querySelectorAll('button, a, summary, .submit-btn');

let targetCursorX = 0;
let targetCursorY = 0;
let ringX = 0;
let ringY = 0;
let cursorAnimationId = null;

function animateCursorRing() {
    ringX += (targetCursorX - ringX) * 0.18;
    ringY += (targetCursorY - ringY) * 0.18;

    if (ring) {
        ring.style.left = ringX + 'px';
        ring.style.top = ringY + 'px';
    }

    cursorAnimationId = requestAnimationFrame(animateCursorRing);
}

window.addEventListener('mousemove', function (e) {
    if (dot) {
        dot.style.top = e.clientY + 'px';
        dot.style.left = e.clientX + 'px';
    }

    targetCursorX = e.clientX;
    targetCursorY = e.clientY;

    if (ENABLE_PERFORMANCE_MODE && ring && !cursorAnimationId) {
        animateCursorRing();
        return;
    }

    if (!ENABLE_PERFORMANCE_MODE && ring) {
        ring.style.top = e.clientY + 'px';
        ring.style.left = e.clientX + 'px';
    }
}, { passive: true });

interactiveElements.forEach(elem => {
    elem.addEventListener('mouseenter', () => { if (ring) ring.classList.add('cursor-grow'); });
    elem.addEventListener('mouseleave', () => { if (ring) ring.classList.remove('cursor-grow'); });
});

const magneticLinks = document.querySelectorAll('.nav-links a');
magneticLinks.forEach(link => {
    link.addEventListener('mousemove', (e) => {
        const position = link.getBoundingClientRect();
        const x = e.clientX - position.left - position.width / 2;
        const y = e.clientY - position.top - position.height / 2;
        link.style.transform = `translate(${x * 0.3}px, ${y * 0.5}px)`;
        link.style.transition = 'none';
    });
    link.addEventListener('mouseleave', () => {
        link.style.transform = 'translate(0px, 0px)';
        link.style.transition = 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    });
});

// =========================================
// 6.5 MODULE PARTICLES (EASY ON/OFF)
// =========================================
if (ENABLE_MODULE_PARTICLES) {
    const particleConfigs = [
        { selector: '.particles-jungle', count: 18, size: [2, 6], duration: [11, 18], drift: [-45, 45] },
        { selector: '.particles-sepia', count: 22, size: [2, 5], duration: [10, 16], drift: [-30, 40] },
        { selector: '.particles-horror', count: 16, size: [1, 4], duration: [8, 14], drift: [-20, 20] },
        { selector: '.particles-mirror', count: 14, size: [2, 5], duration: [9, 14], drift: [-28, 30] },
        { selector: '.particles-abyss', count: 14, size: [1, 4], duration: [9, 15], drift: [-26, 26] }
    ];

    const randomInRange = (min, max) => Math.random() * (max - min) + min;

    particleConfigs.forEach(config => {
        const container = document.querySelector(config.selector);
        if (!container) return;

        for (let index = 0; index < config.count; index++) {
            const particle = document.createElement('span');
            particle.className = 'ambient-particle';

            const size = randomInRange(config.size[0], config.size[1]);
            const duration = randomInRange(config.duration[0], config.duration[1]);
            const delay = randomInRange(0, duration);
            const drift = randomInRange(config.drift[0], config.drift[1]);

            particle.style.left = `${randomInRange(2, 98)}%`;
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            particle.style.animationDuration = `${duration}s`;
            particle.style.animationDelay = `${delay}s`;
            particle.style.setProperty('--drift-x', `${drift}px`);

            container.appendChild(particle);
        }
    });
}

// =========================================
// 7. BACKGROUND SOUND TOGGLE LOGIC
// =========================================
const audioJungle = document.getElementById('audio-jungle');
const audioClock = document.getElementById('audio-clock');
const audioHorror = document.getElementById('audio-horror');
const soundToggle = document.getElementById('sound-toggle');
const module1 = document.getElementById('module1');
const module2 = document.getElementById('module2');
const module3Section = document.getElementById('module3');
let isSoundOn = false;

const ambientTracks = [audioJungle, audioClock, audioHorror].filter(Boolean);
let lastAmbientTrackId = '';

function stopAllAmbientTracks() {
    ambientTracks.forEach(track => {
        track.pause();
        track.currentTime = 0;
    });
}

function playOnlyTrack(targetTrack, pulseLevel = 'soft') {
    ambientTracks.forEach(track => {
        if (track !== targetTrack) {
            track.pause();
            track.currentTime = 0;
        }
    });

    if (targetTrack && targetTrack.id && targetTrack.id !== lastAmbientTrackId) {
        lastAmbientTrackId = targetTrack.id;
        triggerSoundReactivePulse(pulseLevel);
    }

    if (targetTrack && targetTrack.paused) {
        targetTrack.play().catch(e => console.log('Audio play error:', e));
    }
}

function getActiveAmbientTrack() {
    const viewportCenter = window.innerHeight / 2;
    const moduleTrackMap = [
        { section: module1, track: audioJungle },
        { section: module2, track: audioClock },
        { section: module3Section, track: audioHorror }
    ];

    for (const item of moduleTrackMap) {
        if (!item.section || !item.track) continue;
        const rect = item.section.getBoundingClientRect();
        if (rect.top <= viewportCenter && rect.bottom >= viewportCenter) {
            return item.track;
        }
    }

    return audioJungle || null;
}

function syncAmbientAudio() {
    if (!isSoundOn) return;
    const activeTrack = getActiveAmbientTrack();
    playOnlyTrack(activeTrack, 'soft');
}

let ambientSyncFrameId = null;

function scheduleAmbientSync() {
    if (ambientSyncFrameId !== null) return;

    ambientSyncFrameId = requestAnimationFrame(() => {
        ambientSyncFrameId = null;
        syncAmbientAudio();
    });
}

if (soundToggle && ambientTracks.length > 0) {
    ambientTracks.forEach(track => {
        track.volume = 0.3;
    });

    soundToggle.addEventListener('click', () => {
        isSoundOn = !isSoundOn;

        if (isSoundOn) {
            document.body.classList.add('sound-reactive-mode');
            soundToggle.innerText = '🔊 Sound is ON';
            soundToggle.style.color = '#ffd700';
            soundToggle.style.borderColor = '#ffd700';
            syncAmbientAudio();
        } else {
            document.body.classList.remove('sound-reactive-mode', 'sound-reactive-soft', 'sound-reactive-burst');
            soundToggle.innerText = '🔇 Turn Sound ON';
            soundToggle.style.color = '#d4af37';
            soundToggle.style.borderColor = '#d4af37';
            stopAllAmbientTracks();
        }
    });

    // Theme toggle logic (light/dark mode)
    const themeToggleBtn = document.getElementById('theme-toggle');
    const menuThemeToggleBtn = document.getElementById('menu-theme-toggle');
    
    function updateThemeButton(isLight, btn) {
        if (btn) {
            btn.textContent = isLight ? '☀️ Light Mode' : '🌙 Dark Mode';
        }
    }
    
    if (themeToggleBtn || menuThemeToggleBtn) {
        // Determine initial theme
        const savedTheme = localStorage.getItem('theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');
        if (initialTheme === 'light') {
            document.documentElement.classList.add('light-mode');
            updateThemeButton(true, themeToggleBtn);
            updateThemeButton(true, menuThemeToggleBtn);
        } else {
            updateThemeButton(false, themeToggleBtn);
            updateThemeButton(false, menuThemeToggleBtn);
        }
        
        const toggleTheme = () => {
            const isLight = document.documentElement.classList.toggle('light-mode');
            const newTheme = isLight ? 'light' : 'dark';
            localStorage.setItem('theme', newTheme);
            updateThemeButton(isLight, themeToggleBtn);
            updateThemeButton(isLight, menuThemeToggleBtn);
        };
        
        if (themeToggleBtn) {
            themeToggleBtn.addEventListener('click', toggleTheme);
        }
        if (menuThemeToggleBtn) {
            menuThemeToggleBtn.addEventListener('click', toggleTheme);
        }
    }


    // =========================================
    // 8. HAPTIC HOVER SOUND & 3D MOUSE MOVE
    // =========================================
    const hapticSound = new Audio('audio/hover.wav');
    hapticSound.volume = 0.4;

    const scenes = document.querySelectorAll('.scene-visual');
    const chapterTextBoxes = document.querySelectorAll('#module1 .story-box, #module2 .story-box');

    function attachTiltHoverEffect(element, options = {}) {
        const maxTilt = options.maxTilt ?? 15;
        const scale = options.scale ?? 1.05;

        let hoverFrameId = null;
        let hoverTargetX = 0;
        let hoverTargetY = 0;

        element.addEventListener('mousemove', (e) => {
            const rect = element.getBoundingClientRect();

            hoverTargetX = e.clientX - rect.left;
            hoverTargetY = e.clientY - rect.top;

            if (hoverFrameId !== null) return;

            hoverFrameId = requestAnimationFrame(() => {
                hoverFrameId = null;

                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                const rotateX = ((hoverTargetY - centerY) / centerY) * -maxTilt;
                const rotateY = ((hoverTargetX - centerX) / centerX) * maxTilt;

                element.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(${scale}, ${scale}, ${scale})`;
                element.style.transition = 'none';
            });
        });

        element.addEventListener('mouseleave', () => {
            if (hoverFrameId !== null) {
                cancelAnimationFrame(hoverFrameId);
                hoverFrameId = null;
            }

            element.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
            element.style.transition = 'transform 0.5s ease';
        });
    }

    scenes.forEach(scene => {
        // 1. Sound Effect on Hover
        scene.addEventListener('mouseenter', () => {
            hapticSound.currentTime = 0;
            hapticSound.play().catch(e => console.log("Sound error:", e));
        });

        // 2. Smooth 3D Mouse Tracking Effect
        attachTiltHoverEffect(scene, { maxTilt: 15, scale: 1.05 });
    });

    // Same tilt effect for text boxes in Chapter 1 and 2 only.
    chapterTextBoxes.forEach(box => {
        attachTiltHoverEffect(box, { maxTilt: 12, scale: 1.03 });
    });
}
