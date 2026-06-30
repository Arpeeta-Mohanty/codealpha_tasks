// Image Gallery JavaScript
class ImageGallery {
    constructor() {
        this.galleryItems = document.querySelectorAll('.gallery-item');
        this.filterButtons = document.querySelectorAll('.filter-btn');
        this.lightbox = document.getElementById('lightbox');
        this.lightboxImg = document.getElementById('lightbox-img');
        this.lightboxTitle = document.getElementById('lightbox-title');
        this.lightboxDescription = document.getElementById('lightbox-description');
        this.closeBtn = document.getElementById('close-btn');
        this.prevBtn = document.getElementById('prev-btn');
        this.nextBtn = document.getElementById('next-btn');
        this.loading = document.getElementById('loading');
        
        this.currentIndex = 0;
        this.filteredItems = Array.from(this.galleryItems);
        this.isAnimating = false;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupKeyboardNavigation();
        this.setupIntersectionObserver();
        this.preloadImages();
        
        // Add loading animation for initial load
        this.showLoading();
        setTimeout(() => this.hideLoading(), 1000);
    }

    setupEventListeners() {
        // Filter buttons
        this.filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.handleFilter(e));
        });

        // Gallery items
        this.galleryItems.forEach((item, index) => {
            item.addEventListener('click', () => this.openLightbox(index));
            item.setAttribute('tabindex', '0');
            
            // Add keyboard support for gallery items
            item.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.openLightbox(index);
                }
            });
        });

        // Lightbox controls
        this.closeBtn.addEventListener('click', () => this.closeLightbox());
        this.prevBtn.addEventListener('click', () => this.previousImage());
        this.nextBtn.addEventListener('click', () => this.nextImage());

        // Close lightbox when clicking outside
        this.lightbox.addEventListener('click', (e) => {
            if (e.target === this.lightbox) {
                this.closeLightbox();
            }
        });

        // Touch/swipe support for mobile
        this.setupTouchNavigation();

        // Window resize handling
        window.addEventListener('resize', this.debounce(() => {
            this.handleResize();
        }, 250));
    }

    setupKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            if (!this.lightbox.classList.contains('active')) return;

            switch (e.key) {
                case 'Escape':
                    this.closeLightbox();
                    break;
                case 'ArrowLeft':
                    e.preventDefault();
                    this.previousImage();
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    this.nextImage();
                    break;
            }
        });
    }

    setupTouchNavigation() {
        let startX = 0;
        let startY = 0;
        const minSwipeDistance = 50;

        this.lightbox.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        });

        this.lightbox.addEventListener('touchend', (e) => {
            if (!startX || !startY) return;

            const endX = e.changedTouches[0].clientX;
            const endY = e.changedTouches[0].clientY;
            
            const deltaX = startX - endX;
            const deltaY = startY - endY;

            // Check if it's a horizontal swipe
            if (Math.abs(deltaX) > Math.abs(deltaY)) {
                if (Math.abs(deltaX) > minSwipeDistance) {
                    if (deltaX > 0) {
                        this.nextImage(); // Swipe left - next image
                    } else {
                        this.previousImage(); // Swipe right - previous image
                    }
                }
            }

            startX = 0;
            startY = 0;
        });
    }

    setupIntersectionObserver() {
        const options = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.animationDelay = `${Math.random() * 0.3}s`;
                    entry.target.classList.add('animate-in');
                }
            });
        }, options);

        this.galleryItems.forEach(item => {
            observer.observe(item);
        });
    }

    preloadImages() {
        // Preload images for better performance
        const images = Array.from(this.galleryItems).map(item => 
            item.querySelector('img').src
        );

        images.forEach(src => {
            const img = new Image();
            img.src = src;
        });
    }

    handleFilter(e) {
        if (this.isAnimating) return;
        
        const filter = e.target.dataset.filter;
        
        // Update active button
        this.filterButtons.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');

        this.isAnimating = true;
        this.showLoading();

        // Animate items out
        this.galleryItems.forEach(item => {
            item.style.transition = 'all 0.3s ease';
            item.classList.add('hide');
        });

        setTimeout(() => {
            // Filter items
            this.filteredItems = Array.from(this.galleryItems).filter(item => {
                if (filter === 'all') return true;
                return item.dataset.category === filter;
            });

            // Show filtered items
            this.galleryItems.forEach(item => {
                if (filter === 'all' || item.dataset.category === filter) {
                    item.classList.remove('hide');
                    item.style.display = 'block';
                } else {
                    item.style.display = 'none';
                }
            });

            this.hideLoading();
            this.isAnimating = false;

            // Add stagger animation
            this.filteredItems.forEach((item, index) => {
                setTimeout(() => {
                    item.classList.add('animate-in');
                }, index * 100);
            });

        }, 300);
    }

    openLightbox(index) {
        // Find the index in filtered items
        const actualItem = this.galleryItems[index];
        this.currentIndex = this.filteredItems.indexOf(actualItem);
        
        if (this.currentIndex === -1) {
            // If item is not in filtered items, use all items
            this.filteredItems = Array.from(this.galleryItems);
            this.currentIndex = index;
        }

        this.updateLightboxContent();
        this.lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';

        // Animate lightbox appearance
        setTimeout(() => {
            this.lightbox.style.opacity = '1';
        }, 10);

        // Focus management for accessibility
        this.closeBtn.focus();
    }

    closeLightbox() {
        this.lightbox.style.opacity = '0';
        setTimeout(() => {
            this.lightbox.classList.remove('active');
            document.body.style.overflow = '';
        }, 300);

        // Return focus to the gallery item
        if (this.filteredItems[this.currentIndex]) {
            this.filteredItems[this.currentIndex].focus();
        }
    }

    previousImage() {
        if (this.filteredItems.length === 0) return;
        
        this.currentIndex = (this.currentIndex - 1 + this.filteredItems.length) % this.filteredItems.length;
        this.updateLightboxContent();
        this.addNavAnimation('prev');
    }

    nextImage() {
        if (this.filteredItems.length === 0) return;
        
        this.currentIndex = (this.currentIndex + 1) % this.filteredItems.length;
        this.updateLightboxContent();
        this.addNavAnimation('next');
    }

    updateLightboxContent() {
        const currentItem = this.filteredItems[this.currentIndex];
        if (!currentItem) return;

        const img = currentItem.querySelector('img');
        const overlay = currentItem.querySelector('.overlay');
        const title = overlay.querySelector('h3').textContent;
        const description = overlay.querySelector('p').textContent;

        // Add loading effect
        this.lightboxImg.style.opacity = '0.5';
        
        // Update content
        this.lightboxImg.src = img.src;
        this.lightboxImg.alt = img.alt;
        this.lightboxTitle.textContent = title;
        this.lightboxDescription.textContent = description;

        // Fade in when loaded
        this.lightboxImg.onload = () => {
            this.lightboxImg.style.opacity = '1';
        };

        // Update navigation button states
        this.updateNavigationButtons();
    }

    updateNavigationButtons() {
        if (this.filteredItems.length <= 1) {
            this.prevBtn.style.display = 'none';
            this.nextBtn.style.display = 'none';
        } else {
            this.prevBtn.style.display = 'flex';
            this.nextBtn.style.display = 'flex';
        }
    }

    addNavAnimation(direction) {
        const content = document.querySelector('.lightbox-content');
        content.style.transform = direction === 'next' ? 'translateX(-20px)' : 'translateX(20px)';
        content.style.opacity = '0.8';
        
        setTimeout(() => {
            content.style.transform = 'translateX(0)';
            content.style.opacity = '1';
        }, 150);
    }

    showLoading() {
        this.loading.classList.add('show');
    }

    hideLoading() {
        this.loading.classList.remove('show');
    }

    handleResize() {
        // Recalculate layout if needed
        if (this.lightbox.classList.contains('active')) {
            this.updateLightboxContent();
        }
    }

    // Utility function for debouncing
    debounce(func, wait) {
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
}

// Additional utility functions
const ImageUtils = {
    // Lazy loading implementation
    setupLazyLoading() {
        const images = document.querySelectorAll('img[loading="lazy"]');
        
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.classList.add('fade-in');
                        imageObserver.unobserve(img);
                    }
                });
            });

            images.forEach(img => imageObserver.observe(img));
        }
    },

    // Image error handling
    setupImageErrorHandling() {
        const images = document.querySelectorAll('img');
        images.forEach(img => {
            img.addEventListener('error', function() {
                this.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="%23f0f0f0"/><text x="200" y="150" text-anchor="middle" fill="%23999" font-family="Arial" font-size="16">Image not found</text></svg>';
                this.alt = 'Image not available';
            });
        });
    },

    // Performance monitoring
    measurePerformance() {
        if ('performance' in window) {
            window.addEventListener('load', () => {
                const loadTime = performance.timing.loadEventEnd - performance.timing.navigationStart;
                console.log(`Gallery loaded in ${loadTime}ms`);
                
                // Report to analytics if needed
                if (loadTime > 3000) {
                    console.warn('Gallery loading time is above recommended threshold');
                }
            });
        }
    }
};

// Advanced features
const AdvancedFeatures = {
    // Add zoom functionality to lightbox
    setupImageZoom() {
        let isZoomed = false;
        let scale = 1;
        
        const lightboxImg = document.getElementById('lightbox-img');
        
        lightboxImg.addEventListener('click', function(e) {
            e.stopPropagation();
            
            if (!isZoomed) {
                scale = 2;
                isZoomed = true;
                this.style.transform = `scale(${scale})`;
                this.style.cursor = 'zoom-out';
            } else {
                scale = 1;
                isZoomed = false;
                this.style.transform = 'scale(1)';
                this.style.cursor = 'zoom-in';
            }
        });

        // Reset zoom when changing images
        document.addEventListener('lightboxImageChanged', () => {
            scale = 1;
            isZoomed = false;
            lightboxImg.style.transform = 'scale(1)';
            lightboxImg.style.cursor = 'zoom-in';
        });
    },

    // Add fullscreen mode
    setupFullscreen() {
        const fullscreenBtn = document.createElement('button');
        fullscreenBtn.innerHTML = '⛶';
        fullscreenBtn.className = 'fullscreen-btn';
        fullscreenBtn.style.cssText = `
            position: absolute;
            top: 1rem;
            left: 1rem;
            background: rgba(0, 0, 0, 0.7);
            color: white;
            border: none;
            width: 40px;
            height: 40px;
            border-radius: 50%;
            cursor: pointer;
            font-size: 1.2rem;
            transition: all 0.3s ease;
            z-index: 1001;
        `;

        const lightboxContent = document.querySelector('.lightbox-content');
        lightboxContent.appendChild(fullscreenBtn);

        fullscreenBtn.addEventListener('click', () => {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen();
            } else {
                document.exitFullscreen();
            }
        });
    },

    // Add download functionality
    setupImageDownload() {
        const downloadBtn = document.createElement('button');
        downloadBtn.innerHTML = '⬇';
        downloadBtn.className = 'download-btn';
        downloadBtn.style.cssText = `
            position: absolute;
            top: 1rem;
            left: 4rem;
            background: rgba(0, 0, 0, 0.7);
            color: white;
            border: none;
            width: 40px;
            height: 40px;
            border-radius: 50%;
            cursor: pointer;
            font-size: 1.2rem;
            transition: all 0.3s ease;
            z-index: 1001;
        `;

        const lightboxContent = document.querySelector('.lightbox-content');
        lightboxContent.appendChild(downloadBtn);

        downloadBtn.addEventListener('click', async () => {
            const img = document.getElementById('lightbox-img');
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            
            const image = new Image();
            image.crossOrigin = 'anonymous';
            image.src = img.src;
            
            image.onload = () => {
                ctx.drawImage(image, 0, 0);
                const link = document.createElement('a');
                link.download = `gallery-image-${Date.now()}.jpg`;
                link.href = canvas.toDataURL();
                link.click();
            };
        });
    }
};

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Initialize main gallery
    const gallery = new ImageGallery();
    
    // Setup additional features
    ImageUtils.setupLazyLoading();
    ImageUtils.setupImageErrorHandling();
    ImageUtils.measurePerformance();
    
    // Setup advanced features
    AdvancedFeatures.setupImageZoom();
    AdvancedFeatures.setupFullscreen();
    AdvancedFeatures.setupImageDownload();
    
    // Add smooth scroll for page navigation
    document.documentElement.style.scrollBehavior = 'smooth';
    
    // Console welcome message
    console.log('🖼️ Image Gallery loaded successfully!');
    console.log('Features: Filtering, Lightbox, Responsive Design, Keyboard Navigation, Touch Support');
});