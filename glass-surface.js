// GlassSurface Vanilla JavaScript Implementation
class GlassSurface {
  constructor(container, options = {}) {
    this.container = typeof container === 'string' ? document.querySelector(container) : container;
    if (!this.container) return;

    this.options = {
      width: options.width || 'auto',
      height: options.height || 'auto',
      borderRadius: options.borderRadius || 20,
      borderWidth: options.borderWidth || 0.07,
      brightness: options.brightness || 50,
      opacity: options.opacity || 0.93,
      blur: options.blur || 11,
      displace: options.displace || 0,
      backgroundOpacity: options.backgroundOpacity || 0,
      saturation: options.saturation || 1,
      distortionScale: options.distortionScale || -180,
      redOffset: options.redOffset || 0,
      greenOffset: options.greenOffset || 10,
      blueOffset: options.blueOffset || 20,
      xChannel: options.xChannel || 'R',
      yChannel: options.yChannel || 'G',
      mixBlendMode: options.mixBlendMode || 'difference',
      className: options.className || '',
      ...options
    };

    this.uniqueId = `glass-${Math.random().toString(36).substr(2, 9)}`;
    this.filterId = `glass-filter-${this.uniqueId}`;
    this.redGradId = `red-grad-${this.uniqueId}`;
    this.blueGradId = `blue-grad-${this.uniqueId}`;
    this.svgSupported = false;

    this.init();
  }

  supportsSVGFilters() {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return false;
    }

    const isWebkit = /Safari/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent);
    const isFirefox = /Firefox/.test(navigator.userAgent);

    if (isWebkit || isFirefox) {
      return false;
    }

    const div = document.createElement('div');
    div.style.backdropFilter = `url(#${this.filterId})`;

    return div.style.backdropFilter !== '';
  }

  generateDisplacementMap() {
    const rect = this.container.getBoundingClientRect();
    const actualWidth = rect?.width || 400;
    const actualHeight = rect?.height || 200;
    const edgeSize = Math.min(actualWidth, actualHeight) * (this.options.borderWidth * 0.5);

    const svgContent = `
      <svg viewBox="0 0 ${actualWidth} ${actualHeight}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="${this.redGradId}" x1="100%" y1="0%" x2="0%" y2="0%">
            <stop offset="0%" stop-color="#0000"/>
            <stop offset="100%" stop-color="red"/>
          </linearGradient>
          <linearGradient id="${this.blueGradId}" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#0000"/>
            <stop offset="100%" stop-color="blue"/>
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="${actualWidth}" height="${actualHeight}" fill="black"></rect>
        <rect x="0" y="0" width="${actualWidth}" height="${actualHeight}" rx="${this.options.borderRadius}" fill="url(#${this.redGradId})" />
        <rect x="0" y="0" width="${actualWidth}" height="${actualHeight}" rx="${this.options.borderRadius}" fill="url(#${this.blueGradId})" style="mix-blend-mode: ${this.options.mixBlendMode}" />
        <rect x="${edgeSize}" y="${edgeSize}" width="${actualWidth - edgeSize * 2}" height="${actualHeight - edgeSize * 2}" rx="${this.options.borderRadius}" fill="hsl(0 0% ${this.options.brightness}% / ${this.options.opacity})" style="filter:blur(${this.options.blur}px)" />
      </svg>
    `;

    return `data:image/svg+xml,${encodeURIComponent(svgContent)}`;
  }

  updateDisplacementMap() {
    if (this.feImageRef) {
      this.feImageRef.setAttribute('href', this.generateDisplacementMap());
    }
  }

  init() {
    this.svgSupported = this.supportsSVGFilters();
    
    // Add glass-surface class
    this.container.classList.add('glass-surface');
    if (this.svgSupported) {
      this.container.classList.add('glass-surface--svg');
    } else {
      this.container.classList.add('glass-surface--fallback');
    }
    
    if (this.options.className) {
      this.container.classList.add(...this.options.className.split(' '));
    }

    // Set container styles
    const containerStyle = {
      borderRadius: `${this.options.borderRadius}px`,
      '--glass-frost': this.options.backgroundOpacity,
      '--glass-saturation': this.options.saturation,
      '--filter-id': this.svgSupported ? `url(#${this.filterId})` : 'none'
    };

    if (this.options.width !== 'auto') {
      containerStyle.width = typeof this.options.width === 'number' 
        ? `${this.options.width}px` 
        : this.options.width;
    }

    if (this.options.height !== 'auto') {
      containerStyle.height = typeof this.options.height === 'number' 
        ? `${this.options.height}px` 
        : this.options.height;
    }

    Object.assign(this.container.style, containerStyle);

    // Create SVG filter if supported
    if (this.svgSupported) {
      this.createSVGFilter();
    }

    // Setup resize observer
    this.setupResizeObserver();

    // Initial update
    setTimeout(() => {
      this.updateDisplacementMap();
      this.updateFilterAttributes();
    }, 0);
  }

  createSVGFilter() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.className = 'glass-surface__filter';
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
    filter.setAttribute('id', this.filterId);
    filter.setAttribute('colorInterpolationFilters', 'sRGB');
    filter.setAttribute('x', '0%');
    filter.setAttribute('y', '0%');
    filter.setAttribute('width', '100%');
    filter.setAttribute('height', '100%');

    // feImage
    const feImage = document.createElementNS('http://www.w3.org/2000/svg', 'feImage');
    feImage.setAttribute('x', '0');
    feImage.setAttribute('y', '0');
    feImage.setAttribute('width', '100%');
    feImage.setAttribute('height', '100%');
    feImage.setAttribute('preserveAspectRatio', 'none');
    feImage.setAttribute('result', 'map');
    this.feImageRef = feImage;

    // Red channel displacement
    const redDisplace = document.createElementNS('http://www.w3.org/2000/svg', 'feDisplacementMap');
    redDisplace.setAttribute('in', 'SourceGraphic');
    redDisplace.setAttribute('in2', 'map');
    redDisplace.setAttribute('id', 'redchannel');
    redDisplace.setAttribute('result', 'dispRed');
    this.redChannelRef = redDisplace;

    const redMatrix = document.createElementNS('http://www.w3.org/2000/svg', 'feColorMatrix');
    redMatrix.setAttribute('in', 'dispRed');
    redMatrix.setAttribute('type', 'matrix');
    redMatrix.setAttribute('values', '1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0');
    redMatrix.setAttribute('result', 'red');

    // Green channel displacement
    const greenDisplace = document.createElementNS('http://www.w3.org/2000/svg', 'feDisplacementMap');
    greenDisplace.setAttribute('in', 'SourceGraphic');
    greenDisplace.setAttribute('in2', 'map');
    greenDisplace.setAttribute('id', 'greenchannel');
    greenDisplace.setAttribute('result', 'dispGreen');
    this.greenChannelRef = greenDisplace;

    const greenMatrix = document.createElementNS('http://www.w3.org/2000/svg', 'feColorMatrix');
    greenMatrix.setAttribute('in', 'dispGreen');
    greenMatrix.setAttribute('type', 'matrix');
    greenMatrix.setAttribute('values', '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0');
    greenMatrix.setAttribute('result', 'green');

    // Blue channel displacement
    const blueDisplace = document.createElementNS('http://www.w3.org/2000/svg', 'feDisplacementMap');
    blueDisplace.setAttribute('in', 'SourceGraphic');
    blueDisplace.setAttribute('in2', 'map');
    blueDisplace.setAttribute('id', 'bluechannel');
    blueDisplace.setAttribute('result', 'dispBlue');
    this.blueChannelRef = blueDisplace;

    const blueMatrix = document.createElementNS('http://www.w3.org/2000/svg', 'feColorMatrix');
    blueMatrix.setAttribute('in', 'dispBlue');
    blueMatrix.setAttribute('type', 'matrix');
    blueMatrix.setAttribute('values', '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0');
    blueMatrix.setAttribute('result', 'blue');

    // Blend operations
    const blendRG = document.createElementNS('http://www.w3.org/2000/svg', 'feBlend');
    blendRG.setAttribute('in', 'red');
    blendRG.setAttribute('in2', 'green');
    blendRG.setAttribute('mode', 'screen');
    blendRG.setAttribute('result', 'rg');

    const blendRGB = document.createElementNS('http://www.w3.org/2000/svg', 'feBlend');
    blendRGB.setAttribute('in', 'rg');
    blendRGB.setAttribute('in2', 'blue');
    blendRGB.setAttribute('mode', 'screen');
    blendRGB.setAttribute('result', 'output');

    // Gaussian blur
    const gaussianBlur = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur');
    gaussianBlur.setAttribute('in', 'output');
    gaussianBlur.setAttribute('stdDeviation', '0.7');
    this.gaussianBlurRef = gaussianBlur;

    // Assemble filter
    filter.appendChild(feImage);
    filter.appendChild(redDisplace);
    filter.appendChild(redMatrix);
    filter.appendChild(greenDisplace);
    filter.appendChild(greenMatrix);
    filter.appendChild(blueDisplace);
    filter.appendChild(blueMatrix);
    filter.appendChild(blendRG);
    filter.appendChild(blendRGB);
    filter.appendChild(gaussianBlur);

    defs.appendChild(filter);
    svg.appendChild(defs);
    this.container.appendChild(svg);
  }

  updateFilterAttributes() {
    if (!this.svgSupported) return;

    const offsets = [
      { ref: this.redChannelRef, offset: this.options.redOffset },
      { ref: this.greenChannelRef, offset: this.options.greenOffset },
      { ref: this.blueChannelRef, offset: this.options.blueOffset }
    ];

    offsets.forEach(({ ref, offset }) => {
      if (ref) {
        ref.setAttribute('scale', (this.options.distortionScale + offset).toString());
        ref.setAttribute('xChannelSelector', this.options.xChannel);
        ref.setAttribute('yChannelSelector', this.options.yChannel);
      }
    });

    if (this.gaussianBlurRef) {
      this.gaussianBlurRef.setAttribute('stdDeviation', this.options.displace.toString());
    }
  }

  setupResizeObserver() {
    if (!window.ResizeObserver) {
      window.addEventListener('resize', () => {
        setTimeout(() => this.updateDisplacementMap(), 0);
      });
      return;
    }

    this.resizeObserver = new ResizeObserver(() => {
      setTimeout(() => {
        this.updateDisplacementMap();
      }, 0);
    });

    this.resizeObserver.observe(this.container);
  }

  destroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = GlassSurface;
}
