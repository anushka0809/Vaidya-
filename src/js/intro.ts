/* ============================================
   VAIDYA — Video Intro Module
   ============================================ */

/**
 * Initialize the video intro section
 */
export function initIntro(onComplete?: () => void): void {
  const introSection = document.getElementById('intro-section') as HTMLElement | null;
  const introVideo = document.getElementById('intro-video') as HTMLVideoElement | null;
  const skipBtn = document.getElementById('intro-skip-btn') as HTMLButtonElement | null;

  if (!introSection) {
    onComplete?.();
    return;
  }

  // Animate intro content with staggered delays
  const elements: Array<{ el: HTMLElement | null; delay: number }> = [
    { el: introSection.querySelector('.intro-badge'), delay: 500 },
    { el: introSection.querySelector('.intro-title'), delay: 800 },
    { el: introSection.querySelector('.intro-subtitle'), delay: 1100 },
    { el: skipBtn, delay: 1400 },
  ];

  elements.forEach(({ el, delay }) => {
    if (!el) return;
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    setTimeout(() => {
      el.style.transition = 'all 0.8s ease';
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }, delay);
  });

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

  // Handle video error
  if (introVideo) {
    introVideo.addEventListener('error', () => {
      const container = introSection.querySelector('.intro-video-container') as HTMLElement | null;
      if (container) {
        container.style.background = 'linear-gradient(135deg, #0a0e17 0%, #1a2332 50%, #0a0e17 100%)';
      }
    });
  }
}
