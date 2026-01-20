// Mobile Navigation Toggle
const hamburger = document.querySelector('.hamburger');
const navbarContainer = document.querySelector('.navbar-container');

hamburger.addEventListener('click', () => {
    navbarContainer.classList.toggle('mobile-menu-active');
    hamburger.classList.toggle('active');
});

// Close mobile menu when clicking on a link
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        navbarContainer.classList.remove('mobile-menu-active');
        hamburger.classList.remove('active');
    });
});

// Close mobile menu when clicking outside
document.addEventListener('click', (e) => {
    if (!navbarContainer.contains(e.target) && !hamburger.contains(e.target)) {
        navbarContainer.classList.remove('mobile-menu-active');
        hamburger.classList.remove('active');
    }
});

// Smooth Scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const offsetTop = target.offsetTop - 70;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// Navbar glassmorphism effect on scroll
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Active section highlighting in navigation
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (window.scrollY >= (sectionTop - 200)) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});

// Fade in animation on scroll
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe all cards and sections
document.querySelectorAll('.cert-card, .project-card, .skill-item, .contact-item').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
});

// Animated Role Text
function initAnimatedRoles() {
    const animatedRoleElements = document.querySelectorAll('.animated-role');
    if (animatedRoleElements.length === 0) return;

    animatedRoleElements.forEach(element => {
        const roles = JSON.parse(element.dataset.roles || '[]');
        if (roles.length === 0) return;

        let currentIndex = 0;
        
        // Set initial text
        element.textContent = roles[currentIndex];

        function changeRole() {
            // Fade out
            element.classList.add('fade-out');
            
            setTimeout(() => {
                // Change text
                currentIndex = (currentIndex + 1) % roles.length;
                element.textContent = roles[currentIndex];
                
                // Fade in
                element.classList.remove('fade-out');
                element.classList.add('fade-in');
                
                setTimeout(() => {
                    element.classList.remove('fade-in');
                }, 300);
            }, 300);
        }

        // Change every 3 seconds (with slight delay between each element for variety)
        const delay = Math.random() * 500; // Random delay up to 500ms
        setTimeout(() => {
            setInterval(changeRole, 3000);
        }, delay);
    });
}

// Initialize animated roles when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAnimatedRoles);
} else {
    initAnimatedRoles();
}

// Initialize LogoLoop for Skills Section
document.addEventListener('DOMContentLoaded', () => {
    const skillsContainer = document.getElementById('skills-logoloop');
    if (skillsContainer) {
        const skillsLogos = [
            { 
                src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg',
                alt: 'HTML5',
                title: 'HTML5', 
                href: 'https://developer.mozilla.org/en-US/docs/Web/HTML' 
            },
            { 
                src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg',
                alt: 'CSS3',
                title: 'CSS3', 
                href: 'https://developer.mozilla.org/en-US/docs/Web/CSS' 
            },
            { 
                src: 'images/javascript-logo-javascript-icon-transparent-free-png.png',
                alt: 'JavaScript',
                title: 'JavaScript', 
                href: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript' 
            },
            { 
                src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/swift/swift-original.svg',
                alt: 'Swift',
                title: 'Swift', 
                href: 'https://www.swift.org' 
            },
            { 
                src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/figma/figma-original.svg',
                alt: 'Figma',
                title: 'Figma', 
                href: 'https://www.figma.com' 
            },
            { 
                src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/bootstrap/bootstrap-original.svg',
                alt: 'Bootstrap',
                title: 'Bootstrap', 
                href: 'https://getbootstrap.com' 
            },
            { 
                src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/angularjs/angularjs-original.svg',
                alt: 'Angular',
                title: 'Angular', 
                href: 'https://angular.io' 
            },
            { 
                src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg',
                alt: 'React',
                title: 'React', 
                href: 'https://react.dev' 
            },
            { 
                src: 'images/Microsoft_Excel-Logo.wine.png',
                alt: 'Microsoft Excel',
                title: 'Microsoft Excel', 
                href: 'https://www.microsoft.com/en-us/microsoft-365/excel' 
            },
            { 
                src: 'images/Microsoft_Word-Logo.wine.png',
                alt: 'Microsoft Word',
                title: 'Microsoft Word', 
                href: 'https://www.microsoft.com/en-us/microsoft-365/word' 
            }
        ];

        new LogoLoop(skillsContainer, {
            logos: skillsLogos,
            speed: 100,
            direction: 'left',
            logoHeight: 50,
            gap: 60,
            hoverSpeed: 10,
            scaleOnHover: true,
            fadeOut: true,
            fadeOutColor: '#050510',
            ariaLabel: 'Technology skills'
        });
    }

    // Initialize LogoLoop for Contact Section
    const contactContainer = document.getElementById('contact-logoloop');
    if (contactContainer) {
        const contactLogos = [
            { 
                node: '<i class="fas fa-envelope" style="color: #FF6B35; font-size: 50px;"></i>', 
                title: 'Email', 
                href: 'mailto:ejseno3@gmail.com' 
            },
            { 
                node: '<i class="fab fa-facebook" style="color: #1877F2; font-size: 50px;"></i>', 
                title: 'Facebook', 
                href: 'https://www.facebook.com/profile.php?id=61580123440317' 
            },
            { 
                node: '<i class="fab fa-instagram" style="color: #E4405F; font-size: 50px;"></i>', 
                title: 'Instagram', 
                href: 'https://www.instagram.com/leaweash_' 
            },
            { 
                node: '<i class="fab fa-github" style="color: #181717; font-size: 50px;"></i>', 
                title: 'GitHub', 
                href: 'https://github.com/errolljohnlaewaesh' 
            },
            { 
                node: '<i class="fab fa-linkedin" style="color: #0A66C2; font-size: 50px;"></i>', 
                title: 'LinkedIn', 
                href: 'https://www.linkedin.com/in/se%C3%B1o-erroll-john-laewaesh-6b4054384/' 
            },
            { 
                node: '<i class="fas fa-phone" style="color: #4CAF50; font-size: 50px;"></i>', 
                title: 'Phone', 
                href: 'tel:+639365015608' 
            }
        ];

        new LogoLoop(contactContainer, {
            logos: contactLogos,
            speed: 100,
            direction: 'left',
            logoHeight: 50,
            gap: 60,
            hoverSpeed: 10,
            scaleOnHover: true,
            fadeOut: true,
            fadeOutColor: '#050510',
            ariaLabel: 'Contact methods'
        });
    }

    // Initialize SplashCursor
    const splashCursorContainer = document.getElementById('splash-cursor-container');
    if (splashCursorContainer && typeof SplashCursor !== 'undefined') {
        window.splashCursor = new SplashCursor(splashCursorContainer);
    }

    // Initialize Projects Carousel
    initProjectsCarousel();
});

// Projects Carousel Functionality
function initProjectsCarousel() {
    const slidesContainer = document.querySelector('.carousel-slides-container');
    const slides = document.querySelectorAll('.carousel-slide');
    const dots = document.querySelectorAll('.dot');
    const prevBtn = document.querySelector('.carousel-btn-prev');
    const nextBtn = document.querySelector('.carousel-btn-next');
    
    if (slides.length === 0 || !slidesContainer) return;
    
    let currentIndex = 0;
    let autoSlideInterval;
    const totalSlides = slides.length;
    
    // Calculate slide width including margin
    function getSlideWidth() {
        const firstSlide = slides[0];
        if (!firstSlide) return 0;
        const slideStyle = window.getComputedStyle(firstSlide);
        const slideWidth = firstSlide.offsetWidth;
        const marginRight = parseFloat(slideStyle.marginRight) || 0;
        return slideWidth + marginRight;
    }
    
    // Function to update carousel position
    function updateCarousel() {
        const slideWidth = getSlideWidth();
        const translateX = -currentIndex * slideWidth;
        slidesContainer.style.transform = `translateX(${translateX}px)`;
        
        // Update dots
        dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === currentIndex);
        });
    }
    
    // Function to go to next slide
    function nextSlide() {
        currentIndex = (currentIndex + 1) % totalSlides;
        updateCarousel();
        resetAutoSlide();
    }
    
    // Function to go to previous slide
    function prevSlide() {
        currentIndex = (currentIndex - 1 + totalSlides) % totalSlides;
        updateCarousel();
        resetAutoSlide();
    }
    
    // Function to go to specific slide
    function goToSlide(index) {
        if (index >= 0 && index < totalSlides) {
            currentIndex = index;
            updateCarousel();
            resetAutoSlide();
        }
    }
    
    // Function to start auto-slide
    function startAutoSlide() {
        autoSlideInterval = setInterval(nextSlide, 5000); // Change slide every 5 seconds
    }
    
    // Function to reset auto-slide timer
    function resetAutoSlide() {
        clearInterval(autoSlideInterval);
        startAutoSlide();
    }
    
    // Event listeners for navigation buttons
    if (nextBtn) {
        nextBtn.addEventListener('click', nextSlide);
    }
    
    if (prevBtn) {
        prevBtn.addEventListener('click', prevSlide);
    }
    
    // Event listeners for dots
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            goToSlide(index);
        });
    });
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        const carouselWrapper = document.querySelector('.projects-carousel-wrapper');
        if (!carouselWrapper) return;
        
        // Check if carousel is in viewport
        const rect = carouselWrapper.getBoundingClientRect();
        const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
        
        if (isVisible) {
            if (e.key === 'ArrowLeft') {
                prevSlide();
            } else if (e.key === 'ArrowRight') {
                nextSlide();
            }
        }
    });
    
    // Pause auto-slide on hover
    const carousel = document.querySelector('.projects-carousel');
    if (carousel) {
        carousel.addEventListener('mouseenter', () => {
            clearInterval(autoSlideInterval);
        });
        
        carousel.addEventListener('mouseleave', () => {
            startAutoSlide();
        });
    }
    
    // Handle window resize
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            updateCarousel();
        }, 250);
    });
    
    // Initialize: show first slide and start auto-slide
    updateCarousel();
    startAutoSlide();
    
    // Initialize modal functionality
    initProjectModal();
}

// Project Modal Functionality
function initProjectModal() {
    const modal = document.getElementById('projectModal');
    const modalImage = document.getElementById('modalImage');
    const modalTitle = document.getElementById('modalTitle');
    const modalDescription = document.getElementById('modalDescription');
    const modalClose = document.querySelector('.modal-close');
    const modalOverlay = document.querySelector('.modal-overlay');
    const slides = document.querySelectorAll('.carousel-slide');
    
    if (!modal || !modalImage || !modalTitle || !modalDescription) return;
    
    // Function to open modal
    function openModal(imageSrc, title, description) {
        modalImage.src = imageSrc;
        modalImage.alt = title;
        modalTitle.textContent = title;
        modalDescription.textContent = description;
        
        // Trigger reflow to ensure initial state is applied
        void modal.offsetWidth;
        
        // Add active class for smooth animation
        modal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
    }
    
    // Function to close modal
    function closeModal() {
        // Remove active class for smooth closing animation
        modal.classList.remove('active');
        
        // Restore scrolling after animation completes
        setTimeout(() => {
            document.body.style.overflow = '';
        }, 500); // Match the transition duration
    }
    
    // Add click event listeners to slides
    slides.forEach(slide => {
        slide.addEventListener('click', (e) => {
            // Don't open modal if clicking on navigation buttons or dots
            if (e.target.closest('.carousel-btn') || e.target.closest('.dot')) {
                return;
            }
            
            const imageSrc = slide.getAttribute('data-modal-image');
            const title = slide.getAttribute('data-modal-title');
            const description = slide.getAttribute('data-modal-description');
            
            if (imageSrc && title && description) {
                openModal(imageSrc, title, description);
            }
        });
    });
    
    // Close modal when clicking close button
    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }
    
    // Close modal when clicking overlay
    if (modalOverlay) {
        modalOverlay.addEventListener('click', closeModal);
    }
    
    // Close modal with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });
    
    // Prevent modal content clicks from closing modal
    const modalContent = document.querySelector('.modal-content');
    if (modalContent) {
        modalContent.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    }
}
