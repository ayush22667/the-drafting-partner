/**
 * The Drafting Partner - Interactive Website Script
 * Handles navigation, animations, and form functionality
 */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize all modules
    initNavigation();
    initScrollEffects();
    initRevealAnimations();
    initContactForm();
});

/**
 * Navigation Module
 * Handles mobile menu toggle and navbar scroll effect
 */
function initNavigation() {
    const navbar = document.querySelector('.navbar');
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    const navLinksItems = document.querySelectorAll('.nav-links a');

    // Mobile menu toggle
    if (mobileMenuBtn && navLinks) {
        const toggleMenu = (open) => {
            const isOpen = open !== undefined ? open : !navLinks.classList.contains('active');
            
            mobileMenuBtn.classList.toggle('active', isOpen);
            navLinks.classList.toggle('active', isOpen);
            document.body.style.overflow = isOpen ? 'hidden' : '';
            
            // Update ARIA attributes for accessibility
            mobileMenuBtn.setAttribute('aria-expanded', isOpen);
            navLinks.setAttribute('aria-hidden', !isOpen);
        };

        mobileMenuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleMenu();
        });

        // Close menu when clicking a link
        navLinksItems.forEach(link => {
            link.addEventListener('click', () => {
                toggleMenu(false);
            });
        });

        // Close menu when clicking outside or on overlay
        document.addEventListener('click', (e) => {
            if (navLinks.classList.contains('active') && 
                !navLinks.contains(e.target) && 
                !mobileMenuBtn.contains(e.target)) {
                toggleMenu(false);
            }
        });

        // Close menu on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navLinks.classList.contains('active')) {
                toggleMenu(false);
                mobileMenuBtn.focus();
            }
        });

        // Handle touch events for swipe to close
        let touchStartX = 0;
        let touchEndX = 0;
        
        navLinks.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });
        
        navLinks.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            // Swipe right to close
            if (touchEndX - touchStartX > 50) {
                toggleMenu(false);
            }
        }, { passive: true });
    }

    // Navbar scroll effect
    if (navbar) {
        const updateNavbar = () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        };

        window.addEventListener('scroll', updateNavbar, { passive: true });
        updateNavbar(); // Check initial state
    }

    // Active link highlighting
    const sections = document.querySelectorAll('section[id]');
    
    const highlightActiveLink = () => {
        const scrollPos = window.scrollY + 100;
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');
            const correspondingLink = document.querySelector(`.nav-links a[href="#${sectionId}"]`);
            
            if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                navLinksItems.forEach(link => link.classList.remove('active'));
                if (correspondingLink) {
                    correspondingLink.classList.add('active');
                }
            }
        });
    };

    window.addEventListener('scroll', highlightActiveLink, { passive: true });
}

/**
 * Smooth Scroll Module
 * Handles smooth scrolling for anchor links
 */
function initScrollEffects() {
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    
    anchorLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            
            // Skip if it's just "#"
            if (href === '#') return;
            
            const target = document.querySelector(href);
            
            if (target) {
                e.preventDefault();
                
                const navbarHeight = document.querySelector('.navbar').offsetHeight;
                const targetPosition = target.offsetTop - navbarHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

/**
 * Reveal Animations Module
 * Animates elements as they come into view
 */
function initRevealAnimations() {
    // Add reveal class to elements that should animate
    const revealElements = document.querySelectorAll(
        '.service-card, .feature, .reason, .contact-item, .testimonial-card, ' +
        '.about-content, .about-visual, .contact-info, .contact-form-wrapper'
    );
    
    revealElements.forEach(el => {
        el.classList.add('reveal');
    });

    // Intersection Observer for reveal animations
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Add staggered delay for grid items
                const parent = entry.target.parentElement;
                if (parent) {
                    const siblings = Array.from(parent.children).filter(
                        child => child.classList.contains('reveal')
                    );
                    const index = siblings.indexOf(entry.target);
                    entry.target.style.transitionDelay = `${index * 100}ms`;
                }
                
                entry.target.classList.add('active');
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });
}

/**
 * Contact Form Module
 * Handles form validation and WhatsApp submission
 */
function initContactForm() {
    const form = document.getElementById('contactForm');
    const WHATSAPP_NUMBER = '917480896469'; // India country code + number
    
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalBtnContent = submitBtn.innerHTML;
        
        // Get form data
        const formData = new FormData(form);
        const data = {
            name: formData.get('name'),
            phone: formData.get('phone'),
            service: formData.get('service'),
            message: formData.get('message')
        };
        
        // Validate
        if (!validateForm(data)) return;
        
        // Show loading state
        submitBtn.disabled = true;
        submitBtn.innerHTML = `
            <span>Opening WhatsApp...</span>
            <svg class="spinner" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2" opacity="0.25"/>
                <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" stroke-width="2"/>
            </svg>
        `;
        
        // Get service label from select option
        const serviceSelect = form.querySelector('#service');
        const serviceLabel = serviceSelect.options[serviceSelect.selectedIndex].text;
        
        // Build WhatsApp message
        const whatsappMessage = buildWhatsAppMessage(data, serviceLabel);
        
        // Open WhatsApp
        const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;
        
        // Small delay for UX
        setTimeout(() => {
            // Open WhatsApp in new tab
            window.open(whatsappURL, '_blank');
            
            // Success state
            submitBtn.innerHTML = `
                <span>WhatsApp Opened!</span>
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M5 13l4 4L19 7" stroke="currentColor" stroke-width="2"/>
                </svg>
            `;
            submitBtn.style.background = '#25D366'; // WhatsApp green
            
            // Show success message
            showNotification('WhatsApp opened! Please send the message to complete your inquiry.', 'success');
            
            // Reset form
            form.reset();
            
            // Reset button after delay
            setTimeout(() => {
                submitBtn.innerHTML = originalBtnContent;
                submitBtn.style.background = '';
                submitBtn.disabled = false;
            }, 3000);
        }, 500);
    });
    
    // Real-time validation for phone field
    const phoneInput = form.querySelector('#phone');
    if (phoneInput) {
        phoneInput.addEventListener('input', (e) => {
            // Allow only numbers
            e.target.value = e.target.value.replace(/[^0-9]/g, '');
        });
    }
}

/**
 * Build WhatsApp message from form data
 */
function buildWhatsAppMessage(data, serviceLabel) {
    let message = `*New Drafting Inquiry*\n\n`;
    message += `*Name:* ${data.name}\n`;
    message += `*Phone:* ${data.phone}\n`;
    message += `*Service Required:* ${serviceLabel}\n`;
    
    if (data.message && data.message.trim()) {
        message += `\n*Details:*\n${data.message}\n`;
    }
    
    message += `\n---\n_Sent from The Drafting Partner website_`;
    
    return message;
}

/**
 * Form validation helper
 */
function validateForm(data) {
    if (!data.name || data.name.trim().length < 2) {
        showNotification('Please enter a valid name.', 'error');
        return false;
    }
    
    if (!data.phone || !/^[0-9]{10}$/.test(data.phone)) {
        showNotification('Please enter a valid 10-digit phone number.', 'error');
        return false;
    }
    
    if (!data.service) {
        showNotification('Please select a service.', 'error');
        return false;
    }
    
    return true;
}


/**
 * Notification system
 */
function showNotification(message, type = 'info') {
    // Remove any existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button class="notification-close">&times;</button>
    `;
    
    // Add styles if not already present
    if (!document.querySelector('#notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                bottom: 20px;
                right: 20px;
                display: flex;
                align-items: center;
                gap: 12px;
                padding: 16px 20px;
                background: #1a1d24;
                border: 1px solid #2a2e38;
                border-radius: 8px;
                color: #f5f5f5;
                font-size: 0.95rem;
                box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
                z-index: 10000;
                animation: slideInRight 0.3s ease;
            }
            
            .notification-success {
                border-color: #22c55e;
                background: linear-gradient(135deg, rgba(34, 197, 94, 0.1), #1a1d24);
            }
            
            .notification-error {
                border-color: #ef4444;
                background: linear-gradient(135deg, rgba(239, 68, 68, 0.1), #1a1d24);
            }
            
            .notification-close {
                background: none;
                border: none;
                color: #9a9da6;
                font-size: 1.25rem;
                cursor: pointer;
                padding: 0;
                line-height: 1;
            }
            
            .notification-close:hover {
                color: #f5f5f5;
            }
            
            @keyframes slideInRight {
                from {
                    opacity: 0;
                    transform: translateX(100%);
                }
                to {
                    opacity: 1;
                    transform: translateX(0);
                }
            }
            
            @keyframes slideOutRight {
                from {
                    opacity: 1;
                    transform: translateX(0);
                }
                to {
                    opacity: 0;
                    transform: translateX(100%);
                }
            }
            
            .spinner {
                width: 18px;
                height: 18px;
                animation: spin 1s linear infinite;
            }
            
            @keyframes spin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
            }
        `;
        document.head.appendChild(styles);
    }
    
    // Add to DOM
    document.body.appendChild(notification);
    
    // Close button handler
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        removeNotification(notification);
    });
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (document.body.contains(notification)) {
            removeNotification(notification);
        }
    }, 5000);
}

/**
 * Remove notification with animation
 */
function removeNotification(notification) {
    notification.style.animation = 'slideOutRight 0.3s ease forwards';
    setTimeout(() => {
        if (document.body.contains(notification)) {
            notification.remove();
        }
    }, 300);
}

/**
 * Parallax effect for hero section (optional enhancement)
 */
function initParallax() {
    const heroVisual = document.querySelector('.hero-visual');
    
    if (heroVisual && window.innerWidth > 1024) {
        window.addEventListener('scroll', () => {
            const scrolled = window.scrollY;
            heroVisual.style.transform = `translateY(calc(-50% + ${scrolled * 0.3}px))`;
        }, { passive: true });
    }
}

// Initialize parallax on load
window.addEventListener('load', initParallax);

/**
 * Utility: Debounce function for performance
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Handle window resize events
 */
window.addEventListener('resize', debounce(() => {
    // Reset mobile menu on desktop resize
    if (window.innerWidth > 768) {
        const navLinks = document.querySelector('.nav-links');
        const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
        
        if (navLinks && mobileMenuBtn) {
            navLinks.classList.remove('active');
            mobileMenuBtn.classList.remove('active');
            document.body.style.overflow = '';
        }
    }
}, 250));

/**
 * Viewport height fix for mobile browsers
 * Handles the dynamic viewport height (100vh issue on mobile)
 */
function setViewportHeight() {
    const vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty('--vh', `${vh}px`);
}

setViewportHeight();
window.addEventListener('resize', debounce(setViewportHeight, 100));

/**
 * Prevent zoom on double-tap for buttons (iOS)
 */
function preventDoubleTapZoom() {
    let lastTouchEnd = 0;
    
    document.addEventListener('touchend', (e) => {
        const now = Date.now();
        if (now - lastTouchEnd <= 300) {
            // Check if the target is a button or link
            if (e.target.closest('button, a, .btn')) {
                e.preventDefault();
            }
        }
        lastTouchEnd = now;
    }, { passive: false });
}

// Only apply on touch devices
if ('ontouchstart' in window) {
    preventDoubleTapZoom();
}

/**
 * Lazy load images for better mobile performance
 */
function initLazyLoading() {
    if ('IntersectionObserver' in window) {
        const lazyImages = document.querySelectorAll('img[data-src]');
        
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    imageObserver.unobserve(img);
                }
            });
        }, {
            rootMargin: '50px 0px'
        });
        
        lazyImages.forEach(img => imageObserver.observe(img));
    }
}

initLazyLoading();

/**
 * Add touch feedback for interactive elements
 */
function initTouchFeedback() {
    const interactiveElements = document.querySelectorAll('.btn, .service-card, .feature, .testimonial-card, .nav-links a');
    
    interactiveElements.forEach(el => {
        el.addEventListener('touchstart', () => {
            el.style.opacity = '0.8';
        }, { passive: true });
        
        el.addEventListener('touchend', () => {
            el.style.opacity = '';
        }, { passive: true });
        
        el.addEventListener('touchcancel', () => {
            el.style.opacity = '';
        }, { passive: true });
    });
}

if ('ontouchstart' in window) {
    initTouchFeedback();
}

