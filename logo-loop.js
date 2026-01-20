// LogoLoop Vanilla JavaScript Implementation
const ANIMATION_CONFIG = { SMOOTH_TAU: 0.25, MIN_COPIES: 2, COPY_HEADROOM: 2 };

function toCssLength(value) {
  return typeof value === 'number' ? `${value}px` : (value ?? undefined);
}

class LogoLoop {
  constructor(container, options = {}) {
    this.container = typeof container === 'string' ? document.querySelector(container) : container;
    if (!this.container) return;

    this.options = {
      logos: options.logos || [],
      speed: options.speed || 120,
      direction: options.direction || 'left',
      width: options.width || '100%',
      logoHeight: options.logoHeight || 28,
      gap: options.gap || 32,
      pauseOnHover: options.pauseOnHover,
      hoverSpeed: options.hoverSpeed,
      fadeOut: options.fadeOut || false,
      fadeOutColor: options.fadeOutColor,
      scaleOnHover: options.scaleOnHover || false,
      ariaLabel: options.ariaLabel || 'Partner logos',
      ...options
    };

    this.seqWidth = 0;
    this.seqHeight = 0;
    this.copyCount = ANIMATION_CONFIG.MIN_COPIES;
    this.isHovered = false;
    this.offset = 0;
    this.velocity = 0;
    this.lastTimestamp = null;
    this.rafId = null;

    this.isVertical = this.options.direction === 'up' || this.options.direction === 'down';
    this.targetVelocity = this.calculateTargetVelocity();
    this.effectiveHoverSpeed = this.calculateEffectiveHoverSpeed();

    this.init();
  }

  calculateTargetVelocity() {
    const magnitude = Math.abs(this.options.speed);
    let directionMultiplier;
    if (this.isVertical) {
      directionMultiplier = this.options.direction === 'up' ? 1 : -1;
    } else {
      directionMultiplier = this.options.direction === 'left' ? 1 : -1;
    }
    const speedMultiplier = this.options.speed < 0 ? -1 : 1;
    return magnitude * directionMultiplier * speedMultiplier;
  }

  calculateEffectiveHoverSpeed() {
    if (this.options.hoverSpeed !== undefined) return this.options.hoverSpeed;
    if (this.options.pauseOnHover === true) return 0;
    if (this.options.pauseOnHover === false) return undefined;
    return 0;
  }

  init() {
    this.setupContainer();
    this.createTrack();
    this.setupResizeObserver();
    this.setupImageLoader();
    this.startAnimation();
  }

  setupContainer() {
    this.container.className = this.getRootClassName();
    this.container.setAttribute('role', 'region');
    this.container.setAttribute('aria-label', this.options.ariaLabel);
    
    const containerStyle = {
      width: this.isVertical
        ? toCssLength(this.options.width) === '100%'
          ? undefined
          : toCssLength(this.options.width)
        : (toCssLength(this.options.width) ?? '100%'),
      '--logoloop-gap': `${this.options.gap}px`,
      '--logoloop-logoHeight': `${this.options.logoHeight}px`,
      ...(this.options.fadeOutColor && { '--logoloop-fadeColor': this.options.fadeOutColor })
    };

    Object.assign(this.container.style, containerStyle);
  }

  getRootClassName() {
    const classes = [
      'logoloop',
      this.isVertical ? 'logoloop--vertical' : 'logoloop--horizontal',
      this.options.fadeOut && 'logoloop--fade',
      this.options.scaleOnHover && 'logoloop--scale-hover'
    ].filter(Boolean);
    return classes.join(' ');
  }

  createTrack() {
    this.track = document.createElement('div');
    this.track.className = 'logoloop__track';
    this.container.appendChild(this.track);

    if (this.effectiveHoverSpeed !== undefined) {
      this.track.addEventListener('mouseenter', () => {
        this.isHovered = true;
      });
      this.track.addEventListener('mouseleave', () => {
        this.isHovered = false;
      });
    }

    this.updateLogoLists();
  }

  renderLogoItem(item, key) {
    const li = document.createElement('li');
    li.className = 'logoloop__item';
    li.setAttribute('role', 'listitem');
    li.setAttribute('data-key', key);

    const isNodeItem = 'node' in item;
    let content;

    if (isNodeItem) {
      const span = document.createElement('span');
      span.className = 'logoloop__node';
      if (item.href && !item.ariaLabel) {
        span.setAttribute('aria-hidden', 'true');
      }
      if (typeof item.node === 'string') {
        span.innerHTML = item.node;
      } else if (item.node instanceof HTMLElement) {
        span.appendChild(item.node);
      }
      content = span;
    } else {
      const img = document.createElement('img');
      img.src = item.src;
      if (item.srcSet) img.srcset = item.srcSet;
      if (item.sizes) img.sizes = item.sizes;
      if (item.width) img.width = item.width;
      if (item.height) img.height = item.height;
      img.alt = item.alt ?? '';
      if (item.title) img.title = item.title;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.draggable = false;
      content = img;
    }

    const itemAriaLabel = isNodeItem 
      ? (item.ariaLabel ?? item.title) 
      : (item.alt ?? item.title);

    if (item.href) {
      const link = document.createElement('a');
      link.className = 'logoloop__link';
      link.href = item.href;
      link.setAttribute('aria-label', itemAriaLabel || 'logo link');
      link.target = '_blank';
      link.rel = 'noreferrer noopener';
      link.appendChild(content);
      li.appendChild(link);
    } else {
      li.appendChild(content);
    }

    return li;
  }

  updateLogoLists() {
    this.track.innerHTML = '';
    this.seqRef = null;
    
    for (let copyIndex = 0; copyIndex < this.copyCount; copyIndex++) {
      const ul = document.createElement('ul');
      ul.className = 'logoloop__list';
      ul.setAttribute('role', 'list');
      if (copyIndex > 0) {
        ul.setAttribute('aria-hidden', 'true');
      }
      if (copyIndex === 0) {
        this.seqRef = ul;
      }

      this.options.logos.forEach((item, itemIndex) => {
        const li = this.renderLogoItem(item, `${copyIndex}-${itemIndex}`);
        ul.appendChild(li);
      });

      this.track.appendChild(ul);
    }

    // Update resize observer if seqRef changed
    if (this.seqRef && this.resizeObserver) {
      this.resizeObserver.observe(this.seqRef);
    }

    // Setup image loader after DOM is updated
    setTimeout(() => {
      this.setupImageLoader();
      this.updateDimensions();
    }, 0);
  }

  updateDimensions() {
    const containerWidth = this.container.clientWidth;
    const sequenceRect = this.seqRef?.getBoundingClientRect();
    const sequenceWidth = sequenceRect?.width ?? 0;
    const sequenceHeight = sequenceRect?.height ?? 0;

    if (this.isVertical) {
      const parentHeight = this.container.parentElement?.clientHeight ?? 0;
      if (this.container && parentHeight > 0) {
        const targetHeight = Math.ceil(parentHeight);
        if (this.container.style.height !== `${targetHeight}px`) {
          this.container.style.height = `${targetHeight}px`;
        }
      }
      if (sequenceHeight > 0) {
        this.seqHeight = Math.ceil(sequenceHeight);
        const viewport = this.container.clientHeight ?? parentHeight ?? sequenceHeight;
        const copiesNeeded = Math.ceil(viewport / sequenceHeight) + ANIMATION_CONFIG.COPY_HEADROOM;
        const newCopyCount = Math.max(ANIMATION_CONFIG.MIN_COPIES, copiesNeeded);
        if (newCopyCount !== this.copyCount) {
          this.copyCount = newCopyCount;
          this.updateLogoLists();
        }
      }
    } else if (sequenceWidth > 0) {
      this.seqWidth = Math.ceil(sequenceWidth);
      const copiesNeeded = Math.ceil(containerWidth / sequenceWidth) + ANIMATION_CONFIG.COPY_HEADROOM;
      const newCopyCount = Math.max(ANIMATION_CONFIG.MIN_COPIES, copiesNeeded);
      if (newCopyCount !== this.copyCount) {
        this.copyCount = newCopyCount;
        this.updateLogoLists();
      }
    }
  }

  setupResizeObserver() {
    if (window.ResizeObserver) {
      this.resizeObserver = new ResizeObserver(() => {
        this.updateDimensions();
      });
      this.resizeObserver.observe(this.container);
      if (this.seqRef) {
        this.resizeObserver.observe(this.seqRef);
      }
    } else {
      const handleResize = () => {
        this.updateDimensions();
      };
      window.addEventListener('resize', handleResize);
      this.handleResize = handleResize;
    }
  }

  setupImageLoader() {
    if (!this.seqRef) return;

    const images = this.seqRef.querySelectorAll('img');
    if (images.length === 0) {
      this.updateDimensions();
      return;
    }

    let remainingImages = images.length;
    const handleImageLoad = () => {
      remainingImages -= 1;
      if (remainingImages === 0) {
        this.updateDimensions();
      }
    };

    images.forEach(img => {
      if (img.complete) {
        handleImageLoad();
      } else {
        img.addEventListener('load', handleImageLoad, { once: true });
        img.addEventListener('error', handleImageLoad, { once: true });
      }
    });
  }

  startAnimation() {
    const seqSize = this.isVertical ? this.seqHeight : this.seqWidth;

    if (seqSize > 0) {
      this.offset = ((this.offset % seqSize) + seqSize) % seqSize;
      const transformValue = this.isVertical
        ? `translate3d(0, ${-this.offset}px, 0)`
        : `translate3d(${-this.offset}px, 0, 0)`;
      this.track.style.transform = transformValue;
    }

    const animate = (timestamp) => {
      if (this.lastTimestamp === null) {
        this.lastTimestamp = timestamp;
      }

      const deltaTime = Math.max(0, timestamp - this.lastTimestamp) / 1000;
      this.lastTimestamp = timestamp;

      const target = this.isHovered && this.effectiveHoverSpeed !== undefined 
        ? this.effectiveHoverSpeed 
        : this.targetVelocity;

      const easingFactor = 1 - Math.exp(-deltaTime / ANIMATION_CONFIG.SMOOTH_TAU);
      this.velocity += (target - this.velocity) * easingFactor;

      if (seqSize > 0) {
        let nextOffset = this.offset + this.velocity * deltaTime;
        nextOffset = ((nextOffset % seqSize) + seqSize) % seqSize;
        this.offset = nextOffset;

        const transformValue = this.isVertical
          ? `translate3d(0, ${-this.offset}px, 0)`
          : `translate3d(${-this.offset}px, 0, 0)`;
        this.track.style.transform = transformValue;
      }

      this.rafId = requestAnimationFrame(animate);
    };

    this.rafId = requestAnimationFrame(animate);
  }

  destroy() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
    if (this.handleResize) {
      window.removeEventListener('resize', this.handleResize);
    }
    if (this.track && this.track.parentNode) {
      this.track.parentNode.removeChild(this.track);
    }
  }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = LogoLoop;
}
