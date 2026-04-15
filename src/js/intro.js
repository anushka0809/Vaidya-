/* ============================================
   VAIDYA — Video Intro Module
   ============================================ */

/**
 * Initialize the video intro section
 * @param {function} onComplete - Callback when intro is skipped or complete
 */
export function initIntro(onComplete) {
  const introSection = document.getElementById('intro-section');
  const introVideo = document.getElementById('intro-video');
  const skipBtn = document.getElementById('intro-skip-btn');

  if (!introSection) {
    onComplete?.();
    return;
  }

  // Animate intro content with staggered delays
  const badge = introSection.querySelector('.intro-badge');
  const title = introSection.querySelector('.intro-title');
  const subtitle = introSection.querySelector('.intro-subtitle');

  if (badge) {
    badge.style.opacity = '0';
    badge.style.transform = 'translateY(20px)';
    setTimeout(() => {
      badge.style.transition = 'all 0.8s ease';
      badge.style.opacity = '1';
      badge.style.transform = 'translateY(0)';
    }, 500);
  }

  if (title) {
    title.style.opacity = '0';
    title.style.transform = 'translateY(30px)';
    setTimeout(() => {
      title.style.transition = 'all 0.8s ease';
      title.style.opacity = '1';
      title.style.transform = 'translateY(0)';
    }, 800);
  }

  if (subtitle) {
    subtitle.style.opacity = '0';
    subtitle.style.transform = 'translateY(20px)';
    setTimeout(() => {
      subtitle.style.transition = 'all 0.8s ease';
      subtitle.style.opacity = '1';
      subtitle.style.transform = 'translateY(0)';
    }, 1100);
  }

  if (skipBtn) {
    skipBtn.style.opacity = '0';
    skipBtn.style.transform = 'translateY(20px)';
    setTimeout(() => {
      skipBtn.style.transition = 'all 0.8s ease';
      skipBtn.style.opacity = '1';
      skipBtn.style.transform = 'translateY(0)';
    }, 1400);
  }

  // Handle skip/enter button
  if (skipBtn) {
    skipBtn.addEventListener('click', () => {
      introSection.style.transition = 'opacity 0.6s ease';
      introSection.style.opacity = '0';
      setTimeout(() => {
        onComplete?.();
      }, 600);
    });
  }

  // Handle video end (if not looping)
  if (introVideo) {
    introVideo.addEventListener('error', () => {
      // Video failed to load — show static background fallback
      const container = introSection.querySelector('.intro-video-container');
      if (container) {
        container.style.background = 'linear-gradient(135deg, #0a0e17 0%, #1a2332 50%, #0a0e17 100%)';
      }
    });
  }

  // Auto-skip after 15 seconds if user hasn't interacted
  setTimeout(() => {
    if (introSection.style.display !== 'none') {
      // Don't auto-skip — let user choose
    }
  }, 15000);
}
