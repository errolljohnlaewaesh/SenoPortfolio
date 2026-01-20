// Component ported from https://codepen.io/JuanFuentes/full/rgXKGQ
// Converted from React to Vanilla JavaScript

const dist = (a, b) => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.sqrt(dx * dx + dy * dy);
};

const getAttr = (distance, maxDist, minVal, maxVal) => {
  const val = maxVal - Math.abs((maxVal * distance) / maxDist);
  return Math.max(minVal, val + minVal);
};

const debounce = (func, delay) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      func.apply(this, args);
    }, delay);
  };
};

class TextPressure {
  constructor(container, options = {}) {
    this.container = typeof container === 'string' ? document.querySelector(container) : container;
    if (!this.container) {
      console.error('TextPressure: Container element not found');
      return;
    }

    this.options = {
      text: 'Compressa',
      fontFamily: 'Compressa VF',
      fontUrl: 'https://res.cloudinary.com/dr6lvwubh/raw/upload/v1529908256/CompressaPRO-GX.woff2',
      width: true,
      weight: true,
      italic: true,
      alpha: false,
      flex: true,
      stroke: false,
      scale: false,
      textColor: '#FFFFFF',
      strokeColor: '#FF0000',
      className: '',
      minFontSize: 24,
      ...options
    };

    this.mouse = { x: 0, y: 0 };
    this.cursor = { x: 0, y: 0 };
    this.fontSize = this.options.minFontSize;
    this.scaleY = 1;
    this.lineHeight = 1;
    this.chars = this.options.text.split('');
    this.spans = [];

    this.init();
  }

  init() {
    this.createStyleElement();
    this.createTitleElement();
    this.setupEventListeners();
    this.setSize();
    this.animate();
  }

  createStyleElement() {
    const styleId = `text-pressure-style-${Math.random().toString(36).substr(2, 9)}`;
    if (document.getElementById(styleId)) {
      this.styleElement = document.getElementById(styleId);
      return;
    }

    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      @font-face {
        font-family: '${this.options.fontFamily}';
        src: url('${this.options.fontUrl}');
        font-style: normal;
      }

      .text-pressure-flex {
        display: flex;
        justify-content: space-between;
      }

      .text-pressure-stroke span {
        position: relative;
        color: ${this.options.textColor};
      }
      .text-pressure-stroke span::after {
        content: attr(data-char);
        position: absolute;
        left: 0;
        top: 0;
        color: transparent;
        z-index: -1;
        -webkit-text-stroke-width: 3px;
        -webkit-text-stroke-color: ${this.options.strokeColor};
      }

      .text-pressure-title {
        color: ${this.options.textColor};
      }
    `;
    document.head.appendChild(style);
    this.styleElement = style;
  }

  createTitleElement() {
    // Clear container
    this.container.innerHTML = '';

    // Create title element
    this.title = document.createElement('h1');
    this.title.className = 'text-pressure-title';
    
    if (this.options.flex) {
      this.title.classList.add('text-pressure-flex');
    }
    if (this.options.stroke) {
      this.title.classList.add('text-pressure-stroke');
    }
    if (this.options.className) {
      this.title.classList.add(this.options.className);
    }

    this.title.style.cssText = `
      font-family: ${this.options.fontFamily};
      text-transform: uppercase;
      font-size: ${this.fontSize}px;
      line-height: ${this.lineHeight};
      transform: scale(1, ${this.scaleY});
      transform-origin: center top;
      margin: 0;
      text-align: center;
      user-select: none;
      white-space: nowrap;
      font-weight: 100;
      width: 100%;
    `;

    // Create spans for each character
    this.chars.forEach((char, i) => {
      const span = document.createElement('span');
      span.setAttribute('data-char', char);
      span.style.cssText = `
        display: inline-block;
        color: ${this.options.stroke ? 'transparent' : this.options.textColor};
      `;
      span.textContent = char;
      this.title.appendChild(span);
      this.spans.push(span);
    });

    this.container.appendChild(this.title);
  }

  setupEventListeners() {
    const handleMouseMove = (e) => {
      this.cursor.x = e.clientX;
      this.cursor.y = e.clientY;
    };

    const handleTouchMove = (e) => {
      const t = e.touches[0];
      this.cursor.x = t.clientX;
      this.cursor.y = t.clientY;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    // Initialize mouse position to center of container
    if (this.container) {
      const rect = this.container.getBoundingClientRect();
      this.mouse.x = rect.left + rect.width / 2;
      this.mouse.y = rect.top + rect.height / 2;
      this.cursor.x = this.mouse.x;
      this.cursor.y = this.mouse.y;
    }

    // Store handlers for cleanup
    this.handlers = { handleMouseMove, handleTouchMove };
  }

  setSize() {
    if (!this.container || !this.title) return;

    const rect = this.container.getBoundingClientRect();
    const containerW = rect.width;
    const containerH = rect.height;

    let newFontSize = containerW / (this.chars.length / 2);
    newFontSize = Math.max(newFontSize, this.options.minFontSize);

    this.fontSize = newFontSize;
    this.scaleY = 1;
    this.lineHeight = 1;

    this.title.style.fontSize = `${this.fontSize}px`;
    this.title.style.lineHeight = this.lineHeight;
    this.title.style.transform = `scale(1, ${this.scaleY})`;

    requestAnimationFrame(() => {
      if (!this.title) return;
      const textRect = this.title.getBoundingClientRect();

      if (this.options.scale && textRect.height > 0) {
        const yRatio = containerH / textRect.height;
        this.scaleY = yRatio;
        this.lineHeight = yRatio;
        this.title.style.lineHeight = this.lineHeight;
        this.title.style.transform = `scale(1, ${this.scaleY})`;
      }
    });
  }

  animate() {
    const animate = () => {
      this.mouse.x += (this.cursor.x - this.mouse.x) / 15;
      this.mouse.y += (this.cursor.y - this.mouse.y) / 15;

      if (this.title) {
        const titleRect = this.title.getBoundingClientRect();
        const maxDist = titleRect.width / 2;

        this.spans.forEach((span) => {
          if (!span) return;

          const rect = span.getBoundingClientRect();
          const charCenter = {
            x: rect.x + rect.width / 2,
            y: rect.y + rect.height / 2
          };

          const d = dist(this.mouse, charCenter);

          const wdth = this.options.width ? Math.floor(getAttr(d, maxDist, 5, 200)) : 100;
          const wght = this.options.weight ? Math.floor(getAttr(d, maxDist, 100, 900)) : 400;
          const italVal = this.options.italic ? getAttr(d, maxDist, 0, 1).toFixed(2) : 0;
          const alphaVal = this.options.alpha ? getAttr(d, maxDist, 0, 1).toFixed(2) : 1;

          const newFontVariationSettings = `'wght' ${wght}, 'wdth' ${wdth}, 'ital' ${italVal}`;

          if (span.style.fontVariationSettings !== newFontVariationSettings) {
            span.style.fontVariationSettings = newFontVariationSettings;
          }
          if (this.options.alpha && span.style.opacity !== alphaVal) {
            span.style.opacity = alphaVal;
          }
        });
      }

      this.rafId = requestAnimationFrame(animate);
    };

    animate();

    // Setup resize handler
    const debouncedSetSize = debounce(() => this.setSize(), 100);
    window.addEventListener('resize', debouncedSetSize);
    this.resizeHandler = debouncedSetSize;
  }

  destroy() {
    if (this.handlers) {
      window.removeEventListener('mousemove', this.handlers.handleMouseMove);
      window.removeEventListener('touchmove', this.handlers.handleTouchMove);
    }
    if (this.resizeHandler) {
      window.removeEventListener('resize', this.resizeHandler);
    }
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
    }
    if (this.styleElement && this.styleElement.parentNode) {
      this.styleElement.parentNode.removeChild(this.styleElement);
    }
  }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = TextPressure;
} else {
  window.TextPressure = TextPressure;
}
