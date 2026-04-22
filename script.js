// Mobile Navigation Toggle
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');
const links = document.querySelectorAll('.nav-links li a');

hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    
    // Toggle icon (bars to times)
    const icon = hamburger.querySelector('i');
    if (navLinks.classList.contains('active')) {
        icon.classList.remove('fa-bars');
        icon.classList.add('fa-times');
    } else {
        icon.classList.remove('fa-times');
        icon.classList.add('fa-bars');
    }
});

// Close mobile menu when a link is clicked
links.forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        const icon = hamburger.querySelector('i');
        icon.classList.remove('fa-times');
        icon.classList.add('fa-bars');
    });
});

// Dark Mode Toggle
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = themeToggle.querySelector('i');
const htmlElement = document.documentElement;

// Check for saved theme preference or system preference
const savedTheme = localStorage.getItem('theme');
const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
    htmlElement.setAttribute('data-theme', 'dark');
    themeIcon.classList.remove('fa-moon');
    themeIcon.classList.add('fa-sun');
}

themeToggle.addEventListener('click', () => {
    const isDarkMode = htmlElement.getAttribute('data-theme') === 'dark';
    
    if (isDarkMode) {
        htmlElement.removeAttribute('data-theme');
        localStorage.setItem('theme', 'light');
        themeIcon.classList.remove('fa-sun');
        themeIcon.classList.add('fa-moon');
    } else {
        htmlElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
        themeIcon.classList.remove('fa-moon');
        themeIcon.classList.add('fa-sun');
    }
});

// Typing Animation
const typingElement = document.querySelector('.typing-text');
const phrases = [
    "Computer Science Engineer",
    "Problem Solver",
    "Building Real-World Solutions"
];

let phraseIndex = 0;
let charIndex = 0;
let isDeleting = false;
let typingSpeed = 100;

function typeEffect() {
    const currentPhrase = phrases[phraseIndex];
    
    if (isDeleting) {
        // Remove char
        typingElement.textContent = currentPhrase.substring(0, charIndex - 1);
        charIndex--;
        typingSpeed = 50; // Delete faster
    } else {
        // Add char
        typingElement.textContent = currentPhrase.substring(0, charIndex + 1);
        charIndex++;
        typingSpeed = 100;
    }
    
    // Pause at end of phrase
    if (!isDeleting && charIndex === currentPhrase.length) {
        isDeleting = true;
        typingSpeed = 2000; // Pause before deleting
    } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        typingSpeed = 500; // Pause before typing new phrase
    }
    
    setTimeout(typeEffect, typingSpeed);
}

// Start typing animation when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (typingElement) {
        setTimeout(typeEffect, 1000); // Initial delay
    }
});

// Form Validation and Submission
const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');

if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault(); // Prevent actual form submission for demo purposes
        
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const message = document.getElementById('message').value.trim();
        
        // Basic validation
        if (name && email && message) {
            // Simulate sending interaction
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;
            submitBtn.style.opacity = '0.7';
            
            setTimeout(() => {
                formStatus.textContent = "Thank you! Your message has been sent successfully.";
                formStatus.className = "form-status success";
                
                // Reset form
                contactForm.reset();
                
                // Re-enable button
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
                submitBtn.style.opacity = '1';
                
                // Clear message after 5 seconds
                setTimeout(() => {
                    formStatus.textContent = "";
                    formStatus.className = "form-status";
                }, 5000);
            }, 1500);
        } else {
            formStatus.textContent = "Please fill out all fields.";
            formStatus.className = "form-status error";
        }
    });
}

// Scroll Reveal Animation
document.addEventListener('DOMContentLoaded', () => {
    const revealElements = document.querySelectorAll('.skill-card, .project-card, .section-title, .about-content, .contact-container');
    
    // Add reveal class to elements
    revealElements.forEach(el => {
        el.classList.add('reveal');
    });

    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealOnScroll = new IntersectionObserver(function(entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            } else {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, revealOptions);

    revealElements.forEach(el => {
        revealOnScroll.observe(el);
    });
});
// Heatmap Generation
function generateHeatmap(submissionCalendar = null) {
    const grid = document.getElementById('heatmap-grid');
    if (!grid) return;
    grid.innerHTML = ''; // Clear existing

    // Generate squares for the last 91 days
    for (let i = 0; i < 91; i++) {
        const square = document.createElement('div');
        square.classList.add('heatmap-square');
        
        const date = new Date();
        date.setDate(date.getDate() - (90 - i));
        const timestamp = Math.floor(date.getTime() / 1000);
        
        // Find if there was activity on this day (approximate match to timestamp in calendar)
        let count = 0;
        if (submissionCalendar) {
            // LeetCode timestamps are seconds. We check if any timestamp in calendar falls on this day.
            const dateStr = date.toISOString().split('T')[0];
            for (let ts in submissionCalendar) {
                const tsDate = new Date(ts * 1000).toISOString().split('T')[0];
                if (tsDate === dateStr) {
                    count = submissionCalendar[ts];
                    break;
                }
            }
        } else {
            // Fallback to random for demo if no data
            count = Math.floor(Math.random() * 4);
        }

        // Assign levels (0: none, 1: 1-2, 2: 3-5, 3: 6+)
        let level = 0;
        if (count > 0 && count <= 2) level = 1;
        else if (count > 2 && count <= 5) level = 2;
        else if (count > 5) level = 3;
        
        square.classList.add(`level-${level}`);
        
        const dateLabel = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        square.title = `${dateLabel}: ${count > 0 ? count + ' problems solved' : 'No activity'}`;
        
        grid.appendChild(square);
    }
}

// Animated Counter function
function animateValue(id, start, end, duration) {
    const obj = document.getElementById(id);
    if (!obj) return;
    
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        obj.innerHTML = Math.floor(progress * (end - start) + start);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

// Fetch LeetCode Data
async function fetchLeetCodeStats() {
    const loading = document.getElementById('leetcode-loading');
    const error = document.getElementById('leetcode-error');
    const container = document.getElementById('leetcode-container');
    
    if (!loading || !container) return;

    try {
        const username = 'samruddhi_hande'; 
        const response = await fetch(`http://localhost:5000/api/leetcode/${username}`);
        
        if (!response.ok) throw new Error('Network response was not ok');
        
        const data = await response.json();
        
        loading.style.display = 'none';
        container.style.display = 'grid';
        
        // Update stats
        animateValue('total-solved', 0, data.totalSolved, 1500);
        animateValue('contest-rating', 0, data.rating, 1500);
        animateValue('easy-solved', 0, data.easySolved, 1500);
        animateValue('medium-solved', 0, data.mediumSolved, 1500);
        animateValue('hard-solved', 0, data.hardSolved, 1500);
        
        // Update heatmap and streak
        document.getElementById('streak-count').textContent = data.streak;
        generateHeatmap(data.calendar);
        
    } catch (err) {
        console.error('Fetch error:', err);
        loading.style.display = 'none';
        error.style.display = 'block';
        
        // Fallback to random demo data
        setTimeout(() => {
            error.style.display = 'none';
            container.style.display = 'grid';
            animateValue('total-solved', 0, 154, 1500);
            animateValue('contest-rating', 0, 1450, 1500);
            animateValue('easy-solved', 0, 82, 1500);
            animateValue('medium-solved', 0, 64, 1500);
            animateValue('hard-solved', 0, 8, 1500);
            generateHeatmap(); 
        }, 2000);
    }
}


// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    generateHeatmap();
    fetchLeetCodeStats();
    
    const refreshBtn = document.getElementById('refresh-stats');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', () => {
            const container = document.getElementById('leetcode-container');
            const loading = document.getElementById('leetcode-loading');
            container.style.display = 'none';
            loading.style.display = 'block';
            fetchLeetCodeStats();
        });
    }
});
