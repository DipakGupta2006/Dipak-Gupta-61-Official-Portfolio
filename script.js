document.addEventListener('DOMContentLoaded', () => {
    // --- Theme Toggle (Light / Dark) ---
    const themeToggle = document.getElementById('theme-toggle');
    const themeStorageKey = 'portfolioTheme';
    const rootEl = document.documentElement;
    let themeTimer = null;

    const syncThemeButton = (isDark) => {
        if (!themeToggle) return;
        themeToggle.setAttribute('aria-pressed', String(isDark));
        themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
        themeToggle.setAttribute('title', isDark ? 'Light mode' : 'Dark mode');
    };

    const setTheme = (theme, animate = false) => {
        const isDark = theme === 'dark';
        if (animate) {
            clearTimeout(themeTimer);
            rootEl.classList.add('is-theme-switching');
            themeTimer = setTimeout(() => {
                rootEl.classList.remove('is-theme-switching');
            }, 320);
        }
        if (isDark) {
            rootEl.setAttribute('data-theme', 'dark');
        } else {
            rootEl.removeAttribute('data-theme');
        }
        syncThemeButton(isDark);
        try {
            localStorage.setItem(themeStorageKey, isDark ? 'dark' : 'light');
        } catch {
            // Ignore storage errors (e.g., privacy mode)
        }
    };

    syncThemeButton(rootEl.getAttribute('data-theme') === 'dark');

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const nextTheme = rootEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            setTheme(nextTheme, true);
        });
    }

    // --- Custom Cursor ---
    const cursorDot = document.querySelector('.cursor-dot');
    const cursorOutline = document.querySelector('.cursor-outline');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Only apply custom cursor on non-touch devices
    if (cursorDot && cursorOutline && window.matchMedia("(pointer: fine)").matches && !prefersReducedMotion) {
        window.addEventListener('mousemove', (e) => {
            const posX = e.clientX;
            const posY = e.clientY;
            document.body.classList.add('has-cursor-moved');

            cursorDot.style.left = `${posX}px`;
            cursorDot.style.top = `${posY}px`;

            cursorOutline.animate({
                left: `${posX}px`,
                top: `${posY}px`
            }, { duration: 260, fill: "forwards" });
        });

        document.addEventListener('mouseover', (e) => {
            if (e.target.closest('a, button, input, textarea, .logo, kbd')) {
                cursorOutline.classList.add('hover');
            }
        });

        document.addEventListener('mouseout', (e) => {
            if (e.target.closest('a, button, input, textarea, .logo, kbd')) {
                cursorOutline.classList.remove('hover');
            }
        });
    }

    // --- Typewriter Effect ---
    const words = [
        "Modern Web Applications",
        "Scalable MERN Solutions",
        "Robust Python Backends",
        "High-Performance APIs",
        "Seamless User Experiences"
    ];
    let i = 0;
    let timer;
    let isDeleting = false;
    let txt = '';
    const typewriterElement = document.querySelector('.typewriter');
    
    // Initial delay before typing starts
    setTimeout(typeNow, 1000);

    function typeNow() {
        let currentWord = words[i];
        
        if (isDeleting) {
            txt = currentWord.substring(0, txt.length - 1);
        } else {
            txt = currentWord.substring(0, txt.length + 1);
        }

        typewriterElement.textContent = txt;

        let typeSpeed = 100;
        
        if (isDeleting) {
            typeSpeed /= 2;
        }

        if (!isDeleting && txt === currentWord) {
            typeSpeed = 2000; // Pause at end of word
            isDeleting = true;
        } else if (isDeleting && txt === '') {
            isDeleting = false;
            i = (i + 1) % words.length;
            typeSpeed = 500; // Pause before new word
        }

        timer = setTimeout(typeNow, typeSpeed);
    }

    // --- Navbar Scroll Effect & Floating Bottom Dock ---
    const header = document.querySelector('header');
    const floatingDock = document.getElementById('floating-dock');
    const dockPill = document.getElementById('dock-pill');
    const sections = document.querySelectorAll('section');
    const navItems = [...document.querySelectorAll('.floating-dock .nav-links a')];

    const syncDockPill = (activeLink) => {
        if (!floatingDock || !dockPill || !activeLink) return;
        const dockRect = floatingDock.getBoundingClientRect();
        const linkRect = activeLink.getBoundingClientRect();
        const offsetX = linkRect.left - dockRect.left - floatingDock.clientLeft;
        dockPill.style.width = `${linkRect.width}px`;
        dockPill.style.transform = `translateX(${offsetX}px)`;
        dockPill.classList.add('is-visible');
    };

    const sectionToNavId = (id) => {
        if (id === 'education' || id === 'achievements') return 'experience';
        return id;
    };

    let navScrollRaf = false;
    const updateActiveNav = () => {
        navScrollRaf = false;
        if (header) {
            header.classList.toggle('scrolled', window.scrollY > 50);
        }

        let current = 'home';
        const probeY = window.scrollY + window.innerHeight * 0.36;
        sections.forEach(section => {
            if (probeY >= section.offsetTop) {
                current = section.getAttribute('id') || current;
            }
        });

        const targetId = sectionToNavId(current);
        let activeLink = null;
        navItems.forEach(item => {
            const isMatch = item.getAttribute('href').slice(1) === targetId;
            item.classList.toggle('active', isMatch);
            if (isMatch) {
                item.setAttribute('aria-current', 'page');
                activeLink = item;
            } else {
                item.removeAttribute('aria-current');
            }
        });
        syncDockPill(activeLink || navItems[0]);
    };

    window.addEventListener('scroll', () => {
        if (!navScrollRaf) {
            navScrollRaf = true;
            requestAnimationFrame(updateActiveNav);
        }
    }, { passive: true });

    window.addEventListener('resize', () => {
        const currentActive = navItems.find(item => item.classList.contains('active')) || navItems[0];
        syncDockPill(currentActive);
    });

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navItems.forEach(n => {
                n.classList.remove('active');
                n.removeAttribute('aria-current');
            });
            item.classList.add('active');
            item.setAttribute('aria-current', 'page');
            syncDockPill(item);
        });
    });

    // Align sliding pill on initial load & after web fonts finish rendering
    updateActiveNav();
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
            const currentActive = navItems.find(item => item.classList.contains('active')) || navItems[0];
            syncDockPill(currentActive);
        });
    }

    // --- Scroll Animations (Intersection Observer) ---
    const observerOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('show');
                // Optional: Stop observing once shown
                // observer.unobserve(entry.target);
            } else {
                // Optional: Remove class when scrolling up to replay animation
                // entry.target.classList.remove('show');
            }
        });
    }, observerOptions);

    const hiddenElements = document.querySelectorAll('.hidden');
    hiddenElements.forEach((el, index) => {
        // Add staggered delay for grid items
        if(el.classList.contains('skill-card') || el.classList.contains('project-card')) {
            el.style.transitionDelay = `${(index % 4) * 0.1}s`;
        }
        observer.observe(el);
    });

    // Set current year in footer
    document.getElementById('year').textContent = new Date().getFullYear();

    // --- Counter Animation ---
    const statNumbers = document.querySelectorAll('.stat-number');
    let hasCounted = false;

    const countUp = () => {
        statNumbers.forEach(stat => {
            const target = +stat.getAttribute('data-target');
            const suffix = stat.getAttribute('data-suffix');
            const duration = 2000; // 2 seconds
            const increment = target / (duration / 16);

            let current = 0;
            const updateCount = () => {
                current += increment;
                if (current < target) {
                    stat.innerText = Math.ceil(current) + suffix;
                    requestAnimationFrame(updateCount);
                } else {
                    stat.innerText = target + suffix;
                }
            };
            updateCount();
        });
    };

    const statsObserver = new IntersectionObserver((entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && !hasCounted) {
            countUp();
            hasCounted = true;
        }
    }, { threshold: 0.5 });

    const statsSection = document.querySelector('.about-stats');
    if (statsSection) {
        statsObserver.observe(statsSection);
    }
        // --- Projects: book layout ---
    document.querySelectorAll('.project-card').forEach(card => {
        const img = card.querySelector('.project-image');
        const info = card.querySelector('.project-info');
        const tags = card.querySelector('.project-tags');
        const title = info?.querySelector('h3');
        const description = info?.querySelector('ul');
        const links = info?.querySelector('.project-links');
        if (!img || !info || !tags || !title || !description || !links || card.querySelector('.page-left')) return;

        const titleText = title.textContent.trim();
        const editor = document.createElement('div');
        editor.className = 'project-code-editor';
        editor.setAttribute('aria-label', `${titleText} project summary`);

        const editorBar = document.createElement('div');
        editorBar.className = 'ed-bar';
        ['r', 'y', 'g'].forEach(color => {
            const dot = document.createElement('span');
            dot.className = `dot ${color}`;
            editorBar.appendChild(dot);
        });
        const fileName = document.createElement('b');
        fileName.textContent = `${titleText.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'project'}.js`;
        editorBar.appendChild(fileName);
        editor.appendChild(editorBar);

        const editorBody = document.createElement('div');
        editorBody.className = 'project-code-body';
        editorBody.setAttribute('role', 'group');
        const accessibleTitle = document.createElement('h3');
        accessibleTitle.className = 'project-code-title';
        accessibleTitle.textContent = titleText;
        editorBody.appendChild(accessibleTitle);

        const addCodeLine = (container, parts, caret = false) => {
            const line = document.createElement('div');
            line.className = 'l';
            const content = document.createElement('span');
            content.className = 'project-code-content';
            parts.forEach(part => {
                if (typeof part === 'string') {
                    content.appendChild(document.createTextNode(part));
                } else if (part instanceof Node) {
                    content.appendChild(part);
                } else {
                    const token = document.createElement('span');
                    token.className = part.className;
                    token.textContent = part.text;
                    content.appendChild(token);
                }
            });
            if (caret) {
                const cursor = document.createElement('span');
                cursor.className = 'caret';
                content.appendChild(cursor);
            }
            line.appendChild(content);
            container.appendChild(line);
        };
        const token = (className, text) => ({ className, text });
        const descriptionItems = [...description.querySelectorAll('li')]
            .map(item => item.textContent.trim().replace(/\s+/g, ' '));

        addCodeLine(editorBody, [token('k', 'const'), ' ', token('p', 'project'), ' = {']);
        addCodeLine(editorBody, ['  ', token('p', 'name'), ': ', token('s', JSON.stringify(titleText)), ',']);
        addCodeLine(editorBody, ['  ', token('p', 'output'), ': [']);
        descriptionItems.forEach((text, index) => {
            addCodeLine(editorBody, ['    ', token('s', JSON.stringify(text)), index < descriptionItems.length - 1 ? ',' : '']);
        });
        addCodeLine(editorBody, ['  ]']);
        addCodeLine(editorBody, ['};'], true);
        editor.appendChild(editorBody);

        const highlightsEditor = document.createElement('div');
        highlightsEditor.className = 'project-highlights-editor';
        highlightsEditor.setAttribute('aria-label', `${titleText} technology highlights`);
        const highlightsBar = editorBar.cloneNode(true);
        highlightsBar.querySelector('b').textContent = 'highlights.js';
        highlightsEditor.appendChild(highlightsBar);

        const highlightsBody = document.createElement('div');
        highlightsBody.className = 'project-code-body project-highlights-body';
        const highlightValues = [...tags.querySelectorAll('span')].map(tag => tag.textContent.trim());
        const highlightParts = [token('k', 'const'), ' ', token('p', 'highlights'), ' = [ '];
        highlightValues.forEach((value, index) => {
            highlightParts.push(token('s project-highlight-value', `${JSON.stringify(value)}${index < highlightValues.length - 1 ? ',' : ''}`));
            if (index < highlightValues.length - 1) highlightParts.push(' ');
        });
        highlightParts.push(' ];');
        addCodeLine(highlightsBody, highlightParts);
        addCodeLine(highlightsBody, ['']);
        addCodeLine(highlightsBody, [token('k', 'const'), ' ', token('p', 'projectLinks'), ' = {']);
        [...links.querySelectorAll('a')].forEach((sourceLink, index, projectLinks) => {
            const link = document.createElement('a');
            link.className = 'project-code-link';
            link.href = sourceLink.href;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.textContent = JSON.stringify(sourceLink.href);
            addCodeLine(highlightsBody, [
                '  ', token('p', JSON.stringify(sourceLink.textContent.trim())), ': ',
                link, index < projectLinks.length - 1 ? ',' : ''
            ]);
        });
        addCodeLine(highlightsBody, ['};'], true);
        highlightsEditor.appendChild(highlightsBody);

        const left = document.createElement('div');
        left.className = 'project-summary-panel';
        left.appendChild(editor);

        const right = document.createElement('div');
        right.className = 'project-showcase-panel';
        img.querySelector('img').alt = `${titleText} project preview`;
        right.append(img, highlightsEditor);
        info.remove();
        card.append(left, right);
    });
   
           // --- Projects: page turn, quick-jump dots, keyboard & swipe ---
    const slider = document.getElementById('projects-slider');
    const prevBtn = document.getElementById('prev-project');
    const nextBtn = document.getElementById('next-project');

    if (slider && prevBtn && nextBtn) {
        const cards = [...slider.querySelectorAll('.project-card')];
        const counter = document.createElement('div');
        counter.className = 'project-counter';
        slider.parentElement.appendChild(counter);

        const dotsWrap = document.createElement('div');
        dotsWrap.className = 'project-dots';
        dotsWrap.setAttribute('role', 'tablist');
        dotsWrap.setAttribute('aria-label', 'Jump to project');
        const dots = cards.map((_, idx) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'project-dot';
            dot.textContent = String(idx + 1).padStart(2, '0');
            dot.setAttribute('aria-label', `View project ${idx + 1}`);
            dot.addEventListener('click', () => goTo(idx));
            dotsWrap.appendChild(dot);
            return dot;
        });
        slider.parentElement.appendChild(dotsWrap);

        let cur = 0, busy = false;
        const pad = n => String(n).padStart(2, '0');
        const update = () => {
            counter.textContent = pad(cur + 1) + ' / ' + pad(cards.length);
            prevBtn.style.opacity = cur === 0 ? '.4' : '1';
            nextBtn.style.opacity = cur === cards.length - 1 ? '.4' : '1';
            prevBtn.disabled = cur === 0;
            nextBtn.disabled = cur === cards.length - 1;
            dots.forEach((dot, idx) => {
                const active = idx === cur;
                dot.classList.toggle('is-active', active);
                dot.setAttribute('aria-selected', String(active));
            });
        };
        cards[0].classList.add('is-active');
        update();

        const goTo = (to) => {
            if (busy || to === cur || to < 0 || to >= cards.length) return;
            busy = true;
            const dir = to > cur ? 1 : -1;
            const from = cards[cur], next = cards[to];
            const fadeClass = dir > 0 ? 'fade-left' : 'fade-right';
            next.classList.add('is-under');
            from.classList.add(fadeClass);

            setTimeout(() => {
                from.classList.remove('is-active', 'fade-left', 'fade-right');
                next.classList.remove('is-under');
                next.classList.add('is-active');
                cur = to; busy = false; update();
            }, prefersReducedMotion ? 0 : 280);
        };

        const go = dir => goTo(cur + dir);

        prevBtn.addEventListener('click', () => go(-1));
        nextBtn.addEventListener('click', () => go(1));

        // Keyboard ArrowLeft / ArrowRight when Projects section is visible
        const projectsSection = document.getElementById('projects');
        document.addEventListener('keydown', (e) => {
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
            const tag = document.activeElement?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA') return;
            if (document.getElementById('terminal-modal')?.open) return;
            if (!projectsSection) return;
            const rect = projectsSection.getBoundingClientRect();
            const inView = rect.top < window.innerHeight * 0.7 && rect.bottom > window.innerHeight * 0.25;
            if (!inView) return;
            go(e.key === 'ArrowRight' ? 1 : -1);
        });

        // Touch swipe support on project cards
        let swipeStartX = 0;
        let swipeStartY = 0;
        slider.addEventListener('touchstart', (e) => {
            swipeStartX = e.changedTouches[0].clientX;
            swipeStartY = e.changedTouches[0].clientY;
        }, { passive: true });
        slider.addEventListener('touchend', (e) => {
            const dx = e.changedTouches[0].clientX - swipeStartX;
            const dy = e.changedTouches[0].clientY - swipeStartY;
            if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
                go(dx < 0 ? 1 : -1);
            }
        }, { passive: true });
    }

    // --- Radial Semicircle Quick Links Dock (Draggable Left/Right Edge) ---
    const radialDock = document.querySelector('.radial-dock');
    if (radialDock) {
        const radialToggle = radialDock.querySelector('.radial-toggle');
        const radialMenu = radialDock.querySelector('#radial-links-menu');
        const radialLabel = radialDock.querySelector('.radial-label');
        const radialLinks = radialDock.querySelectorAll('.radial-links a');
        const defaultLabel = 'Quick Links';
        const storageKey = 'portfolioRadialDockPos';
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        let closeTimer = null;

        let dockSide = 'right';
        let dockTopRatio = 0.5;

        try {
            const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
            if (saved && (saved.side === 'left' || saved.side === 'right')) {
                dockSide = saved.side;
            }
            if (saved && typeof saved.topRatio === 'number' && Number.isFinite(saved.topRatio)) {
                dockTopRatio = Math.min(0.95, Math.max(0.05, saved.topRatio));
            }
        } catch {
            // Ignore storage errors (e.g., privacy mode)
        }

        const savePosition = () => {
            try {
                localStorage.setItem(storageKey, JSON.stringify({
                    side: dockSide,
                    topRatio: dockTopRatio
                }));
            } catch {
                // Ignore storage errors
            }
        };

        const getMetrics = () => {
            const styles = getComputedStyle(radialDock);
            const glassR = parseFloat(styles.getPropertyValue('--dock-glass-r')) || 80;
            const openMargin = parseFloat(styles.getPropertyValue('--dock-open-margin')) || 22;
            const closedR = (parseFloat(styles.getPropertyValue('--dock-btn-closed')) || 64) / 2;
            const vw = document.documentElement.clientWidth || window.innerWidth;
            const vh = window.innerHeight;
            return { glassR, openMargin, closedR, vw, vh };
        };

        const clampY = (y, isOpen) => {
            const { glassR, closedR, vh } = getMetrics();
            const minClosed = 84 + closedR; // clears fixed navbar cleanly
            const maxClosed = Math.max(minClosed, vh - closedR - 12);
            if (!isOpen) {
                return Math.min(Math.max(y, minClosed), maxClosed);
            }
            const minOpen = 84 + glassR;
            const maxOpen = vh - glassR - 46; // leaves room for bottom label pill
            if (minOpen > maxOpen) {
                return vh / 2;
            }
            return Math.min(Math.max(y, minOpen), maxOpen);
        };

        const applyDockPosition = (overrideX, overrideY) => {
            const { glassR, openMargin, vw, vh } = getMetrics();
            const isOpen = radialDock.classList.contains('is-open');
            radialDock.classList.toggle('is-left', dockSide === 'left');

            let x;
            let y;
            if (typeof overrideX === 'number' && typeof overrideY === 'number') {
                x = overrideX;
                y = overrideY;
            } else {
                x = dockSide === 'left'
                    ? (isOpen ? glassR + openMargin : 0)
                    : (isOpen ? vw - (glassR + openMargin) : vw);
                y = clampY(dockTopRatio * vh, isOpen);
            }

            radialDock.style.setProperty('--dock-x', `${x}px`);
            radialDock.style.setProperty('--dock-y', `${y}px`);
        };

        const setOpen = (open, restoreFocus = false) => {
            clearTimeout(closeTimer);

            if (open) {
                radialDock.classList.remove('is-closing');
                radialDock.classList.add('is-open');
                radialToggle.setAttribute('aria-expanded', 'true');
                radialToggle.setAttribute('aria-label', 'Close quick links');
                radialToggle.setAttribute('title', 'Close');
                radialMenu.setAttribute('aria-hidden', 'false');
                radialMenu.removeAttribute('inert');
                if (radialLabel) radialLabel.textContent = defaultLabel;
                applyDockPosition();
            } else {
                const wasOpen = radialDock.classList.contains('is-open');
                radialDock.classList.remove('is-open');
                radialToggle.setAttribute('aria-expanded', 'false');
                radialToggle.setAttribute('aria-label', 'Open quick links');
                radialToggle.setAttribute('title', 'Quick Links — Drag to move');
                radialMenu.setAttribute('aria-hidden', 'true');
                radialMenu.setAttribute('inert', '');
                applyDockPosition();

                if (wasOpen && !reduceMotion.matches) {
                    radialDock.classList.add('is-closing');
                    closeTimer = setTimeout(() => {
                        radialDock.classList.remove('is-closing');
                    }, 520);
                } else {
                    radialDock.classList.remove('is-closing');
                }

                if (restoreFocus) {
                    radialToggle.focus();
                }
            }
        };

        // Initial placement without fly-in animation
        radialToggle.setAttribute('title', 'Quick Links — Drag to move');
        applyDockPosition();
        requestAnimationFrame(() => {
            radialDock.classList.add('is-ready');
        });

        window.addEventListener('resize', () => {
            if (!radialDock.classList.contains('is-dragging')) {
                applyDockPosition();
            }
        });

        // Dragging & snapping to left/right edge
        let dragPointerId = null;
        let dragStartX = 0;
        let dragStartY = 0;
        let hasDragged = false;
        let suppressClick = false;

        radialToggle.addEventListener('pointerdown', (e) => {
            if (e.button !== 0 && e.pointerType === 'mouse') return;
            if (radialDock.classList.contains('is-open')) return;
            dragPointerId = e.pointerId;
            dragStartX = e.clientX;
            dragStartY = e.clientY;
            hasDragged = false;
            try {
                radialToggle.setPointerCapture(e.pointerId);
            } catch {
                // Ignore if capture is unavailable
            }
        });

        radialToggle.addEventListener('pointermove', (e) => {
            if (e.pointerId !== dragPointerId) return;
            if (radialDock.classList.contains('is-open')) return;
            const dx = e.clientX - dragStartX;
            const dy = e.clientY - dragStartY;

            if (!hasDragged) {
                if (Math.hypot(dx, dy) < 6) return;
                hasDragged = true;
                suppressClick = true;
                radialDock.classList.add('is-dragging');
                document.body.classList.add('is-radial-dragging');
            }

            const { closedR, vw, vh } = getMetrics();
            const minX = closedR;
            const maxX = Math.max(minX, vw - closedR);
            const minY = 84 + closedR;
            const maxY = Math.max(minY, vh - closedR - 12);
            const x = Math.min(Math.max(e.clientX, minX), maxX);
            const y = Math.min(Math.max(e.clientY, minY), maxY);
            applyDockPosition(x, y);
        });

        const finishDrag = (e) => {
            if (e.pointerId !== dragPointerId) return;
            try {
                if (radialToggle.hasPointerCapture(e.pointerId)) {
                    radialToggle.releasePointerCapture(e.pointerId);
                }
            } catch {
                // Ignore
            }
            dragPointerId = null;

            if (!hasDragged) return;

            const { vw, vh } = getMetrics();
            dockSide = e.clientX < vw / 2 ? 'left' : 'right';
            dockTopRatio = Math.min(0.95, Math.max(0.05, clampY(e.clientY, false) / vh));
            savePosition();

            radialDock.classList.remove('is-dragging');
            document.body.classList.remove('is-radial-dragging');
            applyDockPosition();
            hasDragged = false;
            setTimeout(() => {
                suppressClick = false;
            }, 0);
        };

        radialToggle.addEventListener('pointerup', finishDrag);
        radialToggle.addEventListener('pointercancel', finishDrag);

        radialToggle.addEventListener('click', (e) => {
            if (suppressClick) {
                e.preventDefault();
                suppressClick = false;
                return;
            }
            const nextState = !radialDock.classList.contains('is-open');
            setOpen(nextState);
        });

        radialLinks.forEach(link => {
            const label = link.getAttribute('data-label') || link.getAttribute('title') || defaultLabel;
            link.addEventListener('mouseenter', () => {
                if (radialLabel) radialLabel.textContent = label;
            });
            link.addEventListener('focus', () => {
                if (radialLabel) radialLabel.textContent = label;
            });
            link.addEventListener('mouseleave', () => {
                if (radialLabel) radialLabel.textContent = defaultLabel;
            });
            link.addEventListener('blur', () => {
                if (radialLabel) radialLabel.textContent = defaultLabel;
            });
        });

        document.addEventListener('click', (e) => {
            if (radialDock.classList.contains('is-open') && !radialDock.contains(e.target)) {
                setOpen(false);
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && radialDock.classList.contains('is-open')) {
                setOpen(false, true);
            }
        });
    }

    // --- Live Auto-Typing Code Editors (Hero + Skills) ---
    const codeBodies = document.querySelectorAll('.editor .ed-body, .skill-code-card .ed-body');
    if (codeBodies.length > 0) {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const parseCodeLine = (lineEl) => {
            const segments = [];
            lineEl.childNodes.forEach(node => {
                if (node.nodeType === Node.TEXT_NODE) {
                    if (node.textContent.length > 0) {
                        segments.push({ chars: Array.from(node.textContent), text: node.textContent, className: null });
                    }
                } else if (node.nodeType === Node.ELEMENT_NODE && !node.classList.contains('caret')) {
                    if (node.textContent.length > 0) {
                        segments.push({ chars: Array.from(node.textContent), text: node.textContent, className: node.className || null });
                    }
                }
            });
            return segments;
        };

        const createCaret = () => {
            const caret = document.createElement('span');
            caret.className = 'caret';
            return caret;
        };

        const editorStates = new Map();

        codeBodies.forEach(edBody => {
            const isHero = Boolean(edBody.closest('.editor'));
            const lines = [...edBody.querySelectorAll('.l')].map(parseCodeLine);
            if (lines.length === 0) return;

            if (reduceMotion) return; // Leave full code visible with blinking cursor

            const lockedHeight = edBody.offsetHeight;
            if (lockedHeight > 0) {
                edBody.style.minHeight = `${lockedHeight}px`;
            }

            edBody.textContent = '';
            const firstLine = document.createElement('div');
            firstLine.className = 'l';
            const caret = createCaret();
            firstLine.appendChild(caret);
            edBody.appendChild(firstLine);

            editorStates.set(edBody, {
                lines,
                caret,
                isHero,
                started: false
            });
        });

        const typeEditor = (edBody) => {
            const state = editorStates.get(edBody);
            if (!state || state.started) return;
            state.started = true;

            const { lines, caret, isHero } = state;
            const charMin = isHero ? 34 : 26;
            const charRange = isHero ? 36 : 28;
            const linePause = isHero ? 170 : 120;
            const blankPause = isHero ? 240 : 170;

            let lineIdx = 0;
            let segIdx = 0;
            let charIdx = 0;
            let currentLineEl = edBody.querySelector('.l');
            let currentNode = null;
            let indentDone = false;

            caret.classList.add('is-typing');

            const schedule = (delay) => setTimeout(step, delay);

            const ensureLine = () => {
                const newLine = document.createElement('div');
                newLine.className = 'l';
                newLine.appendChild(caret);
                edBody.appendChild(newLine);
                currentLineEl = newLine;
                currentNode = null;
                segIdx = 0;
                charIdx = 0;
                indentDone = false;
            };

            const finish = () => {
                caret.classList.remove('is-typing');
                edBody.style.minHeight = '';
            };

            const step = () => {
                if (lineIdx >= lines.length) {
                    finish();
                    return;
                }

                const segments = lines[lineIdx];

                // Blank line or finished line -> press Enter
                if (segIdx >= segments.length) {
                    lineIdx += 1;
                    if (lineIdx >= lines.length) {
                        finish();
                        return;
                    }
                    const isBlank = segments.length === 0 || (segments.length === 1 && segments[0].text.trim() === '');
                    ensureLine();
                    schedule(isBlank ? blankPause : linePause);
                    return;
                }

                const seg = segments[segIdx];

                // Create target span or text node directly before the cursor
                if (!currentNode) {
                    if (seg.className) {
                        const span = document.createElement('span');
                        span.className = seg.className;
                        currentLineEl.insertBefore(span, caret);
                        currentNode = span;
                    } else {
                        const textNode = document.createTextNode('');
                        currentLineEl.insertBefore(textNode, caret);
                        currentNode = textNode;
                    }
                    charIdx = 0;
                }

                // Auto-indent leading spaces on a line quickly like a real code editor
                if (segIdx === 0 && !seg.className && !indentDone) {
                    const leadingSpaces = seg.text.match(/^ +/);
                    indentDone = true;
                    if (leadingSpaces) {
                        const count = leadingSpaces[0].length;
                        currentNode.textContent += leadingSpaces[0];
                        charIdx = count;
                        if (charIdx >= seg.chars.length) {
                            currentNode = null;
                            segIdx += 1;
                        }
                        schedule(isHero ? 65 : 50);
                        return;
                    }
                }

                const ch = seg.chars[charIdx];
                currentNode.textContent += ch;
                charIdx += 1;

                if (charIdx >= seg.chars.length) {
                    currentNode = null;
                    segIdx += 1;
                }

                let delay = charMin + Math.random() * charRange;
                if (ch === ',' || ch === ';') {
                    delay += isHero ? 75 : 55;
                } else if (ch === '{' || ch === '}') {
                    delay += isHero ? 60 : 45;
                }
                schedule(delay);
            };

            step();
        };

        if (!reduceMotion && editorStates.size > 0) {
            const codeObserver = new IntersectionObserver((entries) => {
                let batchIndex = 0;
                entries.forEach(entry => {
                    if (!entry.isIntersecting) return;
                    const edBody = entry.target;
                    codeObserver.unobserve(edBody);
                    const state = editorStates.get(edBody);
                    if (!state || state.started) return;

                    const delay = state.isHero ? 380 : batchIndex * 220;
                    batchIndex += 1;
                    setTimeout(() => typeEditor(edBody), delay);
                });
            }, {
                threshold: 0.18,
                rootMargin: '0px 0px -20px 0px'
            });

            editorStates.forEach((_, edBody) => {
                codeObserver.observe(edBody);
            });
        }
    }

    // --- Profile Photo Temporary Reveal (Cartoon <-> Real) ---
    const photoSwapBtn = document.getElementById('photo-swap-btn');
    const aboutImage = document.querySelector('.about-image');
    if (photoSwapBtn && aboutImage) {
        let photoTimer = null;
        const revealDuration = 7000;

        const showCartoon = () => {
            clearTimeout(photoTimer);
            photoTimer = null;
            aboutImage.classList.remove('is-showing-real');
            photoSwapBtn.setAttribute('aria-pressed', 'false');
            photoSwapBtn.setAttribute('aria-label', 'Show real photo briefly');
            photoSwapBtn.setAttribute('title', 'View real photo');
        };

        const showRealBriefly = () => {
            clearTimeout(photoTimer);
            aboutImage.classList.remove('is-showing-real');
            // Restart countdown ring cleanly if re-triggered
            void aboutImage.offsetWidth;
            aboutImage.classList.add('is-showing-real');
            photoSwapBtn.setAttribute('aria-pressed', 'true');
            photoSwapBtn.setAttribute('aria-label', 'Switch back to illustrated portrait');
            photoSwapBtn.setAttribute('title', 'Back to illustrated portrait');

            photoTimer = setTimeout(showCartoon, revealDuration);
        };

        photoSwapBtn.addEventListener('click', () => {
            if (aboutImage.classList.contains('is-showing-real')) {
                showCartoon();
            } else {
                showRealBriefly();
            }
        });
    }

    // --- Scroll Progress Bar & Live Timeline Spines ---
    const scrollProgress = document.querySelector('.scroll-progress');
    const timelines = [...document.querySelectorAll('.timeline')].map(el => ({
        el,
        bar: el.querySelector('.timeline-progress')
    })).filter(item => item.bar);
    let scrollTicking = false;

    const updateScrollEffects = () => {
        scrollTicking = false;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (scrollProgress && docHeight > 0) {
            const ratio = Math.min(1, Math.max(0, window.scrollY / docHeight));
            scrollProgress.style.transform = `scaleX(${ratio})`;
        }

        const anchor = window.innerHeight * 0.72;
        timelines.forEach(({ el, bar }) => {
            const rect = el.getBoundingClientRect();
            const progress = Math.min(1, Math.max(0, (anchor - rect.top) / Math.max(rect.height, 1)));
            bar.style.transform = `scaleY(${progress})`;
        });
    };

    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            scrollTicking = true;
            requestAnimationFrame(updateScrollEffects);
        }
    }, { passive: true });
    updateScrollEffects();

    // --- Scroll Reveal for Section Titles & Milestone Cards ---
    if (!prefersReducedMotion) {
        document.documentElement.classList.add('js-reveal');
        const revealTargets = document.querySelectorAll('.section-title, .reveal-card');
        const revealObserver = new IntersectionObserver((entries) => {
            let stagger = 0;
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                if (el.classList.contains('reveal-card')) {
                    el.style.transitionDelay = `${stagger * 85}ms`;
                    stagger += 1;
                }
                el.classList.add('is-revealed');
                revealObserver.unobserve(el);
            });
        }, { threshold: 0.14, rootMargin: '0px 0px -30px 0px' });

        revealTargets.forEach(el => revealObserver.observe(el));
    }

    // --- Subtle 3D Tilt on Hero Code Card & About Portrait ---
    if (window.matchMedia('(pointer: fine)').matches && !prefersReducedMotion) {
        const attachTilt = (wrapper, target, maxDeg) => {
            if (!wrapper || !target) return;
            wrapper.addEventListener('mousemove', (e) => {
                const rect = wrapper.getBoundingClientRect();
                const px = (e.clientX - rect.left) / rect.width - 0.5;
                const py = (e.clientY - rect.top) / rect.height - 0.5;
                target.style.transform = `rotateX(${(-py * maxDeg).toFixed(2)}deg) rotateY(${(px * maxDeg).toFixed(2)}deg)`;
            });
            wrapper.addEventListener('mouseleave', () => {
                target.style.transform = '';
            });
        };

        attachTilt(document.querySelector('.hero-visual'), document.querySelector('.hero-visual .editor'), 5);
        attachTilt(document.querySelector('.about-image-wrapper'), document.querySelector('.about-image'), 6);

        // Magnetic micro-pull on Hero pastel buttons
        document.querySelectorAll('.hero-cta .btn').forEach(btn => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 7;
                const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 6;
                btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
            });
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = '';
            });
        });
    }

    // --- Dynamic Contact Editor Console Status ---
    const contactForm = document.querySelector('.contact-editor');
    const contactConsole = document.querySelector('.contact-console');
    if (contactForm && contactConsole) {
        const nameInput = document.getElementById('name');
        const emailInput = document.getElementById('email');
        const messageInput = document.getElementById('message');

        const setConsoleText = (msg) => {
            contactConsole.textContent = '';
            const gt = document.createElement('span');
            gt.className = 'k';
            gt.textContent = '>';
            contactConsole.appendChild(gt);
            contactConsole.appendChild(document.createTextNode(` ${msg}`));
            const caret = document.createElement('span');
            caret.className = 'caret';
            contactConsole.appendChild(caret);
        };

        const updateConsole = () => {
            const nameVal = nameInput?.value.trim() || '';
            const filled = [nameVal, emailInput?.value.trim(), messageInput?.value.trim()].filter(Boolean).length;
            const runStatus = document.getElementById('contact-run-status');
            if (filled === 0) {
                setConsoleText('Ready to execute your message');
                if (runStatus) {
                    runStatus.textContent = '';
                    runStatus.appendChild(document.createElement('span'));
                    runStatus.appendChild(document.createTextNode(' Write Your Code Here'));
                }
            } else if (filled < 3) {
                setConsoleText(`${nameVal ? `Hi ${nameVal}! ` : ''}Drafting... (${filled}/3 fields ready)`);
                if (runStatus) {
                    runStatus.textContent = '';
                    runStatus.appendChild(document.createElement('span'));
                    runStatus.appendChild(document.createTextNode(` ${filled}/3 fields ready`));
                }
            } else {
                setConsoleText(`All set${nameVal ? `, ${nameVal}` : ''}! Hit Execute to send`);
                if (runStatus) {
                    runStatus.textContent = '';
                    runStatus.appendChild(document.createElement('span'));
                    runStatus.appendChild(document.createTextNode(' Ready to execute!'));
                }
            }
        };

        [nameInput, emailInput, messageInput].forEach(el => {
            if (el) el.addEventListener('input', updateConsole);
        });
    }

    // --- One-Click Email Copy Button + Contact Spotlight ---
    const copyEmailBtn = document.getElementById('copy-email-btn');
    if (copyEmailBtn) {
        let copyTimer = null;
        copyEmailBtn.addEventListener('click', async () => {
            const email = copyEmailBtn.getAttribute('data-copy') || 'idipakgupta2006@gmail.com';
            const icon = copyEmailBtn.querySelector('i');
            const label = copyEmailBtn.querySelector('.copy-label');
            try {
                await navigator.clipboard.writeText(email);
            } catch {
                const temp = document.createElement('textarea');
                temp.value = email;
                temp.style.position = 'fixed';
                temp.style.opacity = '0';
                document.body.appendChild(temp);
                temp.select();
                document.execCommand('copy');
                temp.remove();
            }
            clearTimeout(copyTimer);
            copyEmailBtn.classList.add('is-copied');
            if (icon) icon.className = 'fa-solid fa-check';
            if (label) label.textContent = 'Copied!';
            copyTimer = setTimeout(() => {
                copyEmailBtn.classList.remove('is-copied');
                if (icon) icon.className = 'fa-regular fa-copy';
                if (label) label.textContent = 'Copy';
            }, 2000);
        });
    }

    // --- Lightweight Pastel Confetti Engine ---
    const confettiCanvas = document.getElementById('confetti-canvas');
    let confettiParticles = [];
    let confettiRaf = null;

    const fireConfetti = (originX = window.innerWidth / 2, originY = window.innerHeight * 0.45) => {
        if (!confettiCanvas || prefersReducedMotion) return;
        const ctx = confettiCanvas.getContext('2d');
        if (!ctx) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        confettiCanvas.width = window.innerWidth * dpr;
        confettiCanvas.height = window.innerHeight * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const colors = ['#ffd23f', '#c4f1d8', '#ffd0c2', '#e8d7ff', '#ffd6e7', '#2b44ff'];
        for (let idx = 0; idx < 72; idx += 1) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 3 + Math.random() * 8.5;
            confettiParticles.push({
                x: originX,
                y: originY,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 4.5,
                size: 5 + Math.random() * 6,
                rot: Math.random() * Math.PI * 2,
                vRot: (Math.random() - 0.5) * 0.25,
                color: colors[idx % colors.length],
                life: 1
            });
        }

        const renderConfetti = () => {
            ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
            confettiParticles = confettiParticles.filter(p => p.life > 0.02);
            confettiParticles.forEach(p => {
                p.vy += 0.22;
                p.vx *= 0.99;
                p.x += p.vx;
                p.y += p.vy;
                p.rot += p.vRot;
                p.life -= 0.013;

                ctx.save();
                ctx.globalAlpha = Math.max(0, p.life);
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot);
                ctx.fillStyle = p.color;
                ctx.strokeStyle = '#10131a';
                ctx.lineWidth = 1;
                ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.72);
                ctx.strokeRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.72);
                ctx.restore();
            });

            if (confettiParticles.length > 0) {
                confettiRaf = requestAnimationFrame(renderConfetti);
            } else {
                confettiRaf = null;
                ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
            }
        };

        if (!confettiRaf) {
            confettiRaf = requestAnimationFrame(renderConfetti);
        }
    };

    // Easter egg: heart click or 3x logo click fires confetti
    const footerHeart = document.getElementById('footer-heart');
    if (footerHeart) {
        footerHeart.addEventListener('click', () => {
            const rect = footerHeart.getBoundingClientRect();
            fireConfetti(rect.left + rect.width / 2, rect.top);
        });
    }

    const logoEl = document.querySelector('.logo');
    if (logoEl) {
        let logoClicks = 0;
        let logoReset = null;
        logoEl.style.cursor = 'pointer';
        logoEl.addEventListener('click', () => {
            logoClicks += 1;
            clearTimeout(logoReset);
            logoReset = setTimeout(() => { logoClicks = 0; }, 900);
            if (logoClicks >= 3) {
                logoClicks = 0;
                const rect = logoEl.getBoundingClientRect();
                fireConfetti(rect.left + rect.width / 2, rect.bottom + 20);
            }
        });
    }

    // Back to top button
    const backToTopBtn = document.getElementById('back-to-top');
    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    }

    // --- Interactive Command Palette Terminal (<dialog>) ---
    const terminalModal = document.getElementById('terminal-modal');
    const terminalToggle = document.getElementById('terminal-toggle');
    const terminalClose = document.getElementById('terminal-close');
    const terminalOutput = document.getElementById('terminal-output');
    const terminalForm = document.getElementById('terminal-form');
    const terminalInput = document.getElementById('terminal-input');
    const footerKbd = document.querySelector('footer kbd');

    if (terminalModal && terminalOutput && terminalForm && terminalInput) {
        const appendEntry = (text, cls = '') => {
            const div = document.createElement('div');
            div.className = `term-entry ${cls}`.trim();
            div.textContent = text;
            terminalOutput.appendChild(div);
            terminalOutput.scrollTop = terminalOutput.scrollHeight;
            return div;
        };

        const appendLinkLine = (label, href) => {
            const div = document.createElement('div');
            div.className = 'term-entry';
            div.appendChild(document.createTextNode(`  • ${label}: `));
            const a = document.createElement('a');
            a.href = href;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.className = 'term-link';
            a.textContent = href;
            div.appendChild(a);
            terminalOutput.appendChild(div);
            terminalOutput.scrollTop = terminalOutput.scrollHeight;
        };

        const welcome = () => {
            appendEntry("Welcome to Dipak Gupta 6.1's interactive portfolio terminal.", 'term-accent');
            appendEntry("Type 'help' or tap a chip above to explore!", 'term-muted');
        };
        welcome();

        const runCommand = (raw) => {
            const cmd = raw.trim().toLowerCase();
            if (!cmd) return;
            appendEntry(`$ ${raw.trim()}`, 'term-cmd');

            switch (cmd) {
                case 'help':
                    appendEntry('Available commands:\n  about        - Who is Dipak?\n  experience   - Internship & education\n  skills       - Core tech stack\n  projects     - Featured projects (with links)\n  achievements - Certifications & milestones\n  resume       - Open latest CV\n  contact      - Email, WhatsApp & jump to form\n  theme        - Toggle Dark / Light mode\n  photo        - Reveal Dipak\'s real photo (7s)\n  confetti     - Launch celebration!\n  clear        - Clear terminal output\n  exit         - Close terminal', 'term-muted');
                    break;
                case 'about':
                    appendEntry('Dipak Gupta — B.Tech AI & DS @ TCET (CGPA: 9.42)\nMERN Stack Developer focused on Full-Stack & Backend Engineering.\n500+ LeetCode problems solved · Working knowledge of Data Analytics.');
                    break;
                case 'experience':
                    appendEntry('1. Web Development Intern @ InAmigos Foundation (07/2026 – 08/2026, Remote)\n   • NGO awareness webpage, 5 color themes, UI/UX/SEO/perf audit (31 notes, 8.7s LCP)\n   • Built CodeVerse AI-assisted learning site · LoR + Certificate of Appreciation\n2. B.Tech AI & DS — TCET, Kandivali, Mumbai (2024 – 2028) · CGPA 9.42\n3. HSC Science — Shri LP Raval College (2022 – 2024) · 81.83%');
                    break;
                case 'skills':
                    appendEntry('Languages : Java, JavaScript, Python, SQL, C++, C\nFrontend  : React.js, HTML5, CSS3, Tailwind CSS\nBackend   : Node.js, Express.js, REST APIs, JWT Auth\nDatabases : MongoDB Atlas, Mongoose, MySQL, MS SQL Server, Redis\nData      : Pandas, NumPy, Matplotlib, Seaborn, SciPy\nCloud     : Render, Railway, Vercel, Netlify, Aiven');
                    break;
                case 'projects':
                    appendEntry('Featured Projects (7 total):', 'term-accent');
                    appendLinkLine('01 Zentrix (Live)', 'https://zentrix-roan.vercel.app');
                    appendLinkLine('01 Zentrix (API)', 'https://zentrix-api-hhda.onrender.com');
                    appendLinkLine('01 Zentrix (Code)', 'https://github.com/DipakGupta2006/Zentrix');
                    appendLinkLine('02 Notes Keeper (Live)', 'https://notes-keeper-gold.vercel.app');
                    appendLinkLine('02 Notes Keeper (Code)', 'https://github.com/DipakGupta2006/Notes-Keeper');
                    appendLinkLine('03 Data Analyser', 'https://github.com/DipakGupta2006/Data-Analyser');
                    appendLinkLine('04 NoteFlow', 'https://github.com/DipakGupta2006/NoteFlow-Django');
                    appendLinkLine('05 BuyForever', 'https://github.com/DipakGupta2006/buyForever-Premium-E-Commerce-Wardrobe-Experience');
                    appendLinkLine('06 Cartify', 'https://cartifyshopnow.vercel.app/');
                    appendLinkLine('07 VaultX', 'https://vaultx-hayz.onrender.com/');
                    break;
                case 'achievements':
                    appendEntry('• Infosys Springboard: React.js, Node.js, Express.js, MongoDB\n• HackerRank Verified: SQL (Basic), Node.js (Basic)\n• LeetCode: 500+ DSA problems solved\n• InAmigos Foundation: LoR (Founder & CEO) & Certificate of Appreciation');
                    break;
                case 'resume':
                    appendLinkLine('Latest CV', 'https://flowcv.com/resume/ojckp6qt5ckk');
                    window.open('https://flowcv.com/resume/ojckp6qt5ckk', '_blank', 'noopener,noreferrer');
                    break;
                case 'contact':
                    appendLinkLine('Email', 'mailto:idipakgupta2006@gmail.com');
                    appendLinkLine('WhatsApp', 'https://wa.me/918779264482?text=Hi');
                    terminalModal.close();
                    document.getElementById('contact')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
                    break;
                case 'theme': {
                    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
                    setTheme(isDark ? 'light' : 'dark', true);
                    appendEntry(`Switched to ${isDark ? 'light' : 'dark'} mode!`, 'term-accent');
                    break;
                }
                case 'photo':
                    terminalModal.close();
                    document.getElementById('about')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
                    setTimeout(() => {
                        const swap = document.getElementById('photo-swap-btn');
                        if (swap && !document.querySelector('.about-image')?.classList.contains('is-showing-real')) {
                            swap.click();
                        }
                    }, 480);
                    break;
                case 'confetti':
                    fireConfetti(window.innerWidth / 2, window.innerHeight * 0.4);
                    appendEntry('Boom! Pastel confetti deployed.', 'term-accent');
                    break;
                case 'clear':
                    terminalOutput.textContent = '';
                    welcome();
                    break;
                case 'exit':
                    terminalModal.close();
                    break;
                default:
                    appendEntry(`Command not found: '${raw.trim()}'. Type 'help' to see available commands.`, 'term-muted');
            }
        };

        const openTerminal = () => {
            if (!terminalModal.open) {
                terminalModal.showModal();
                setTimeout(() => terminalInput.focus(), 60);
            }
        };

        if (terminalToggle) terminalToggle.addEventListener('click', openTerminal);
        if (footerKbd) footerKbd.addEventListener('click', openTerminal);
        if (terminalClose) terminalClose.addEventListener('click', () => terminalModal.close());

        terminalModal.addEventListener('click', (e) => {
            if (e.target === terminalModal) terminalModal.close();
        });

        terminalForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const val = terminalInput.value;
            terminalInput.value = '';
            runCommand(val);
        });

        terminalModal.querySelectorAll('.terminal-chips button').forEach(btn => {
            btn.addEventListener('click', () => {
                runCommand(btn.getAttribute('data-cmd') || '');
                terminalInput.focus();
            });
        });

        document.addEventListener('keydown', (e) => {
            const isShortcut = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k';
            const tag = document.activeElement?.tagName;
            const isSlash = e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && !terminalModal.open;
            if (isShortcut || isSlash) {
                e.preventDefault();
                if (terminalModal.open) {
                    terminalModal.close();
                } else {
                    openTerminal();
                }
            }
        });
    }

    // --- Interactive Cursor Aurora Halo & Card Hover Spotlights ---
    const cursorAurora = document.getElementById('cursor-aurora');
    if (cursorAurora && window.matchMedia('(pointer: fine)').matches && !prefersReducedMotion) {
        let auroraX = window.innerWidth / 2;
        let auroraY = window.innerHeight / 2;
        let targetX = auroraX;
        let targetY = auroraY;
        let auroraRunning = false;

        const tickAurora = () => {
            auroraX += (targetX - auroraX) * 0.08;
            auroraY += (targetY - auroraY) * 0.08;
            cursorAurora.style.transform = `translate3d(${auroraX}px, ${auroraY}px, 0) translate(-50%, -50%)`;
            if (Math.hypot(targetX - auroraX, targetY - auroraY) > 0.5) {
                requestAnimationFrame(tickAurora);
            } else {
                auroraRunning = false;
            }
        };

        window.addEventListener('mousemove', (e) => {
            targetX = e.clientX;
            targetY = e.clientY;
            if (!auroraRunning) {
                auroraRunning = true;
                requestAnimationFrame(tickAurora);
            }
        }, { passive: true });
    }

    document.querySelectorAll('.skill-code-card, .timeline-card, .achievement-card, .contact-info').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
            card.style.setProperty('--my', `${e.clientY - rect.top}px`);
        });
    });

    // --- Live Accent Color Mood Picker (Footer Dots) ---
    const accentDots = document.querySelectorAll('.accent-dot');
    const accentStorageKey = 'portfolioAccent';

    const applyAccent = (color) => {
        if (!color) return;
        document.documentElement.style.setProperty('--sun', color);
        accentDots.forEach(dot => {
            dot.classList.toggle('is-active', dot.getAttribute('data-accent') === color);
        });
        try {
            localStorage.setItem(accentStorageKey, color);
        } catch {
            // Ignore storage errors
        }
    };

    try {
        const savedAccent = localStorage.getItem(accentStorageKey);
        if (savedAccent && /^#[0-9a-f]{6}$/i.test(savedAccent)) {
            applyAccent(savedAccent);
        }
    } catch {
        // Ignore storage errors
    }

    accentDots.forEach(dot => {
        dot.addEventListener('click', () => {
            const color = dot.getAttribute('data-accent');
            applyAccent(color);
            const rect = dot.getBoundingClientRect();
            fireConfetti(rect.left + rect.width / 2, rect.top);
        });
    });
});
