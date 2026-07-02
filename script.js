/* ==========================================================================
   ANNIVERSARY WEBSITE — SCRIPT
   Sections:
   1. Config & State
   2. Loading Screen
   3. Floating Hearts & Particles Generator
   4. Lock Screen / Keypad Logic
   5. Unlock Transition + Music Start
   6. Envelope Open Interaction
   7. Typewriter Letter Animation
   8. Scroll Reveal Observer
   9. Music Toggle Button
   10. Footer Year
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------------------- 1. CONFIG & STATE ---------------------- */
  const PASSCODE = '0203'; // date-based passcode: Feb 03
  let enteredCode = '';

  const lockScreen = document.getElementById('lock-screen');
  const mainContent = document.getElementById('main-content');
  const loadingScreen = document.getElementById('loading-screen');
  const dots = Array.from(document.querySelectorAll('.dot'));
  const lockError = document.getElementById('lock-error');
  const keys = Array.from(document.querySelectorAll('.key[data-key]'));
  const bgMusic = document.getElementById('bg-music');
  const musicToggle = document.getElementById('music-toggle');
  const envelope = document.getElementById('envelope');
  const envelopeHint = document.getElementById('envelope-hint');
  const letterPaper = document.getElementById('letter-paper');
  const typewriterEl = document.getElementById('typewriter-text');
  const letterSignoff = document.querySelector('.letter-signoff');

  /* ---------------------- 2. LOADING SCREEN ----------------------
     Simulate a short, elegant loading sequence before revealing
     the lock screen. Uses a minimum display time so it never
     feels like a jarring flash even on fast connections.
  ------------------------------------------------------------------ */
  const MIN_LOAD_TIME = 1600; // ms
  const loadStart = Date.now();

  function finishLoading() {
    const elapsed = Date.now() - loadStart;
    const remaining = Math.max(MIN_LOAD_TIME - elapsed, 0);
    setTimeout(() => {
      loadingScreen.classList.add('hidden');
    }, remaining);
  }

  window.addEventListener('load', finishLoading);
  // Fallback in case 'load' already fired
  setTimeout(finishLoading, MIN_LOAD_TIME + 500);

  /* ---------------------- 3. FLOATING HEARTS & PARTICLES ----------------------
     Continuously spawns small heart glyphs and soft particle dots
     that float upward across the whole page, behind the UI.
  ------------------------------------------------------------------------------ */
  const heartsContainer = document.getElementById('hearts-container');
  const particlesContainer = document.getElementById('particles-container');
  const HEART_GLYPHS = ['♥', '❤', '💗', '💕'];

  function spawnHeart() {
    const heart = document.createElement('span');
    heart.classList.add('floating-heart');
    heart.textContent = HEART_GLYPHS[Math.floor(Math.random() * HEART_GLYPHS.length)];

    const size = 14 + Math.random() * 22; // 14px - 36px
    const left = Math.random() * 100; // vw
    const duration = 9 + Math.random() * 10; // 9s - 19s
    const drift = (Math.random() * 120 - 60) + 'px';

    heart.style.left = left + 'vw';
    heart.style.fontSize = size + 'px';
    heart.style.animationDuration = duration + 's';
    heart.style.setProperty('--drift', drift);

    heartsContainer.appendChild(heart);

    // Clean up after animation completes to avoid DOM bloat
    setTimeout(() => heart.remove(), duration * 1000 + 500);
  }

  function spawnParticle() {
    const particle = document.createElement('span');
    particle.classList.add('floating-particle');

    const size = 4 + Math.random() * 8; // 4px - 12px
    const left = Math.random() * 100;
    const duration = 7 + Math.random() * 8;
    const drift = (Math.random() * 80 - 40) + 'px';

    particle.style.left = left + 'vw';
    particle.style.width = size + 'px';
    particle.style.height = size + 'px';
    particle.style.animationDuration = duration + 's';
    particle.style.setProperty('--drift', drift);

    particlesContainer.appendChild(particle);
    setTimeout(() => particle.remove(), duration * 1000 + 500);
  }

  // Spawn hearts and particles on an interval, for the whole session
  setInterval(spawnHeart, 900);
  setInterval(spawnParticle, 600);
  // Seed a handful immediately so the background isn't empty at first paint
  for (let i = 0; i < 6; i++) {
    setTimeout(spawnHeart, i * 250);
    setTimeout(spawnParticle, i * 150);
  }

  /* ---------------------- 4. LOCK SCREEN / KEYPAD LOGIC ---------------------- */

  function updateDots() {
    dots.forEach((dot, i) => {
      dot.classList.toggle('filled', i < enteredCode.length);
    });
  }

  function showError() {
    lockError.classList.add('show');
    dots.forEach(dot => {
      dot.classList.add('shake');
      setTimeout(() => dot.classList.remove('shake'), 400);
    });
    setTimeout(() => {
      lockError.classList.remove('show');
    }, 1400);
  }

  function resetCode() {
    enteredCode = '';
    updateDots();
  }

  function handleKeyPress(value) {
    if (value === 'del') {
      enteredCode = enteredCode.slice(0, -1);
      updateDots();
      return;
    }

    if (enteredCode.length >= 4) return;

    enteredCode += value;
    updateDots();

    if (enteredCode.length === 4) {
      // Small delay so the user sees the final dot fill before feedback
      setTimeout(() => {
        if (enteredCode === PASSCODE) {
          unlockSite();
        } else {
          showError();
          setTimeout(resetCode, 350);
        }
      }, 200);
    }
  }

  keys.forEach(key => {
    key.addEventListener('click', () => {
      key.classList.add('pressed');
      setTimeout(() => key.classList.remove('pressed'), 150);
      handleKeyPress(key.dataset.key);
    });
  });

  // Allow physical keyboard input too (0-9, backspace, enter)
  document.addEventListener('keydown', (e) => {
    if (lockScreen.classList.contains('unlocked')) return;

    if (/^[0-9]$/.test(e.key)) {
      handleKeyPress(e.key);
      const matchingKey = keys.find(k => k.dataset.key === e.key);
      if (matchingKey) {
        matchingKey.classList.add('pressed');
        setTimeout(() => matchingKey.classList.remove('pressed'), 150);
      }
    } else if (e.key === 'Backspace') {
      handleKeyPress('del');
    }
  });

  /* ---------------------- 5. UNLOCK TRANSITION + MUSIC START ---------------------- */

  function unlockSite() {
    lockScreen.classList.add('unlocked');

    // Reveal main content shortly after the lock screen begins sliding away
    setTimeout(() => {
      mainContent.classList.add('visible');
      startMusic();
    }, 400);
  }

  function startMusic() {
    if (!bgMusic) return;
    bgMusic.volume = 0.6;
    const playPromise = bgMusic.play();

    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          musicToggle.classList.remove('paused');
        })
        .catch(() => {
          // Autoplay might be blocked by the browser; wait for first user
          // interaction anywhere on the page and try again once.
          musicToggle.classList.add('paused');
          const resumeOnInteract = () => {
            bgMusic.play().then(() => musicToggle.classList.remove('paused'));
            document.removeEventListener('click', resumeOnInteract);
          };
          document.addEventListener('click', resumeOnInteract, { once: true });
        });
    }
  }

  /* ---------------------- 6. ENVELOPE OPEN INTERACTION ---------------------- */

  let envelopeOpened = false;

  function openEnvelope() {
    if (envelopeOpened) return;
    envelopeOpened = true;

    envelope.classList.add('open');
    envelopeHint.style.opacity = '0';

    // After the flap animation + letter peek finishes, scroll to the
    // letter section and begin the typewriter reveal.
    setTimeout(() => {
      const letterSection = document.getElementById('letter-section');
      letterSection.scrollIntoView({ behavior: 'smooth' });

      setTimeout(() => {
        letterPaper.classList.add('revealed');
        startTypewriter();
      }, 500);
    }, 1100);
  }

  envelope.addEventListener('click', openEnvelope);
  envelope.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' || e.key === ' ') openEnvelope();
  });

  /* ---------------------- 7. TYPEWRITER LETTER ANIMATION ---------------------- */

  const LOVE_LETTER = `My Dearest Wabbyy,

Hii wabbyyy. It's been 5 months already since we started talking, and I still can't believe how lucky I am that you chose me. Thank you for letting me be part of your life, for trusting me, and for staying even on the days when things aren't easy. 

One of the things I love the most is when you lean on me and let me be your safe place. I never want you to feel like you're carrying everything alone. If you're tired, scared, overthinking, or just need someone, I'll always be here. You don't have to face everything by yourself anymore.

I hope you know that I'll never get tired of choosing you, reassuring you, listening to you, or helping you through whatever you're going through. Loving and caring for you will never feel like a burden to me. If anything, I'm grateful that you let me be the person you run to. 

I'll keep reminding you that you're enough, you're loved, and you'll always have me by your side. Thank you for these amazing five months, wabbyyy. Here's to many more memories, more laughter, and more days of choosing each other, over and over again. I love you so much. ❤️
.`;

  let typewriterStarted = false;

  function startTypewriter() {
    if (typewriterStarted) return;
    typewriterStarted = true;

    let i = 0;
    const speed = 28; // ms per character — feels natural, not too slow

    typewriterEl.textContent = '';
    typewriterEl.classList.remove('done');

    function typeNextChar() {
      if (i < LOVE_LETTER.length) {
        typewriterEl.textContent += LOVE_LETTER.charAt(i);
        i++;
        setTimeout(typeNextChar, speed);
      } else {
        typewriterEl.classList.add('done');
        letterSignoff.classList.add('show');
      }
    }

    typeNextChar();
  }

  /* ---------------------- 8. SCROLL REVEAL OBSERVER ----------------------
     Gently fades/slides sections into view as the user scrolls,
     giving the page a soft, intentional feel beyond the letter.
  --------------------------------------------------------------------------- */
  const revealTargets = document.querySelectorAll('.photo-card, .closing-card');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  revealTargets.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
    revealObserver.observe(el);
  });

  /* ---------------------- 9. MUSIC TOGGLE BUTTON ---------------------- */

  musicToggle.addEventListener('click', () => {
    if (!bgMusic) return;

    if (bgMusic.paused) {
      bgMusic.play();
      musicToggle.classList.remove('paused');
    } else {
      bgMusic.pause();
      musicToggle.classList.add('paused');
    }
  });

  /* ---------------------- 10. FOOTER YEAR ---------------------- */
  const footerYear = document.getElementById('footer-year');
  if (footerYear) {
    footerYear.textContent = new Date().getFullYear();
  }

});