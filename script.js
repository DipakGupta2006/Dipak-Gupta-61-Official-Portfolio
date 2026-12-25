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

    // Only apply custom cursor on non-touch devices
    if (window.matchMedia("(pointer: fine)").matches) {
        window.addEventListener('mousemove', (e) => {
            const posX = e.clientX;
            const posY = e.clientY;

            cursorDot.style.left = `${posX}px`;
            cursorDot.style.top = `${posY}px`;

            // Adding a slight delay to the outline for a smooth effect
            cursorOutline.animate({
                left: `${posX}px`,
                top: `${posY}px`
            }, { duration: 500, fill: "forwards" });
        });

        // Hover effect for interactive elements
        const interactives = document.querySelectorAll('a, button, input, textarea, .logo');
        interactives.forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursorOutline.classList.add('hover');
            });
            el.addEventListener('mouseleave', () => {
                cursorOutline.classList.remove('hover');
            });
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

    // --- Navbar Scroll Effect ---
    const header = document.querySelector('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // --- Mobile Menu Toggle ---
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    hamburger.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        // Animate hamburger to X
        const spans = hamburger.querySelectorAll('span');
        if (navLinks.classList.contains('active')) {
            spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
            spans[1].style.opacity = '0';
            spans[2].style.transform = 'rotate(-45deg) translate(7px, -7px)';
        } else {
            spans[0].style.transform = 'none';
            spans[1].style.opacity = '1';
            spans[2].style.transform = 'none';
        }
    });

    // Close mobile menu on link click
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            const spans = hamburger.querySelectorAll('span');
            spans[0].style.transform = 'none';
            spans[1].style.opacity = '1';
            spans[2].style.transform = 'none';
        });
    });

    // --- Active Link Switching ---
    const sections = document.querySelectorAll('section');
    const navItems = document.querySelectorAll('.nav-links a');

    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (scrollY >= (sectionTop - sectionHeight / 3)) {
                current = section.getAttribute('id');
            }
        });

        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('href').slice(1) === current) {
                item.classList.add('active');
            }
        });
    });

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
   
           // --- Projects: page turn ---
    const slider = document.getElementById('projects-slider');
    const prevBtn = document.getElementById('prev-project');
    const nextBtn = document.getElementById('next-project');

    if (slider && prevBtn && nextBtn) {
        const cards = [...slider.querySelectorAll('.project-card')];
        const counter = document.createElement('div');
        counter.className = 'project-counter';
        slider.parentElement.appendChild(counter);

        let cur = 0, busy = false;
        const pad = n => String(n).padStart(2, '0');
        const update = () => {
            counter.textContent = pad(cur + 1) + ' / ' + pad(cards.length);
            prevBtn.style.opacity = cur === 0 ? '.4' : '1';
            nextBtn.style.opacity = cur === cards.length - 1 ? '.4' : '1';
        };
        cards[0].classList.add('is-active');
        update();

                const go = dir => {
            const to = cur + dir;
            if (busy || to < 0 || to >= cards.length) return;
            busy = true;
            const from = cards[cur], next = cards[to];
            next.classList.add('is-under');
            from.classList.add('fade');

            setTimeout(() => {
                from.classList.remove('is-active', 'fade');
                next.classList.remove('is-under');
                next.classList.add('is-active');
                cur = to; busy = false; update();
            }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 260);
        };

        prevBtn.addEventListener('click', () => go(-1));
        nextBtn.addEventListener('click', () => go(1));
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
});
