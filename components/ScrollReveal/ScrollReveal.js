// ScrollReveal Component - Vanilla JavaScript Version
// Requires GSAP and ScrollTrigger

class ScrollReveal {
  constructor(element, options = {}) {
    this.element = element;
    this.options = {
      enableBlur: options.enableBlur !== undefined ? options.enableBlur : true,
      baseOpacity: options.baseOpacity !== undefined ? options.baseOpacity : 0.1,
      baseRotation: options.baseRotation !== undefined ? options.baseRotation : 3,
      blurStrength: options.blurStrength !== undefined ? options.blurStrength : 4,
      rotationEnd: options.rotationEnd || 'bottom bottom',
      wordAnimationEnd: options.wordAnimationEnd || 'bottom bottom',
      scrollContainerRef: options.scrollContainerRef || null,
      ...options
    };

    this.init();
  }

  init() {
    if (!this.element) return;

    // Split text into words
    this.splitTextIntoWords();

    // Setup animations
    this.setupAnimations();
  }

  splitTextIntoWords() {
    const text = this.element.textContent.trim();
    const words = text.split(/(\s+)/);
    
    this.element.innerHTML = '';
    const textWrapper = document.createElement('p');
    textWrapper.className = 'scroll-reveal-text';
    
    words.forEach((word, index) => {
      if (word.match(/^\s+$/)) {
        // Preserve whitespace
        textWrapper.appendChild(document.createTextNode(word));
      } else {
        const wordSpan = document.createElement('span');
        wordSpan.className = 'word';
        wordSpan.textContent = word;
        textWrapper.appendChild(wordSpan);
      }
    });

    this.element.appendChild(textWrapper);
  }

  setupAnimations() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      console.error('GSAP and ScrollTrigger are required for ScrollReveal');
      return;
    }

    const scroller = this.options.scrollContainerRef 
      ? this.options.scrollContainerRef 
      : window;

    // Rotation animation
    gsap.fromTo(
      this.element,
      { 
        transformOrigin: '0% 50%', 
        rotate: this.options.baseRotation 
      },
      {
        ease: 'none',
        rotate: 0,
        scrollTrigger: {
          trigger: this.element,
          scroller: scroller,
          start: 'top bottom',
          end: this.options.rotationEnd,
          scrub: true
        }
      }
    );

    // Word elements
    const wordElements = this.element.querySelectorAll('.word');

    // Opacity animation
    gsap.fromTo(
      wordElements,
      { 
        opacity: this.options.baseOpacity, 
        willChange: 'opacity' 
      },
      {
        ease: 'none',
        opacity: 1,
        stagger: 0.05,
        scrollTrigger: {
          trigger: this.element,
          scroller: scroller,
          start: 'top bottom-=20%',
          end: this.options.wordAnimationEnd,
          scrub: true
        }
      }
    );

    // Blur animation (if enabled)
    if (this.options.enableBlur) {
      gsap.fromTo(
        wordElements,
        { 
          filter: `blur(${this.options.blurStrength}px)` 
        },
        {
          ease: 'none',
          filter: 'blur(0px)',
          stagger: 0.05,
          scrollTrigger: {
            trigger: this.element,
            scroller: scroller,
            start: 'top bottom-=20%',
            end: this.options.wordAnimationEnd,
            scrub: true
          }
        }
      );
    }
  }

  destroy() {
    // Clean up ScrollTrigger instances
    const triggers = ScrollTrigger.getAll();
    triggers.forEach(trigger => {
      if (trigger.vars && trigger.vars.trigger === this.element) {
        trigger.kill();
      }
    });
  }
}

// Initialize all ScrollReveal elements on page load
function initScrollReveal() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    console.error('GSAP and ScrollTrigger are required for ScrollReveal');
    return;
  }

  // Register ScrollTrigger plugin
  gsap.registerPlugin(ScrollTrigger);

  // Find all elements with scroll-reveal class
  const scrollRevealElements = document.querySelectorAll('.scroll-reveal');
  
  scrollRevealElements.forEach(element => {
    // Get options from data attributes
    const options = {
      enableBlur: element.dataset.enableBlur !== 'false',
      baseOpacity: parseFloat(element.dataset.baseOpacity) || 0.1,
      baseRotation: parseFloat(element.dataset.baseRotation) || 3,
      blurStrength: parseFloat(element.dataset.blurStrength) || 4,
      rotationEnd: element.dataset.rotationEnd || 'bottom bottom',
      wordAnimationEnd: element.dataset.wordAnimationEnd || 'bottom bottom'
    };

    new ScrollReveal(element, options);
  });
}

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initScrollReveal);
} else {
  initScrollReveal();
}

// Export for manual initialization if needed
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ScrollReveal;
}
