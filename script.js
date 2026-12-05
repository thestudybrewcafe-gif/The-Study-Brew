document.documentElement.classList.add('js');

var replayCount = function () {};
var replayReveal = function () {};


function loadingScreen() {
    var loader = document.getElementById('loader');
    if (!loader) return;

    var html = document.documentElement;
    var fill = loader.querySelector('.ld-fill');
    var percentText = document.getElementById('ldPct');
    var minTime = 2200;
    var waveSize = 7;
    var startTime = performance.now();
    var progress = 0;
    var wavePhase = 0;
    var pageLoaded = document.readyState === 'complete';

    html.classList.add('is-loading');
    window.addEventListener('load', function () { pageLoaded = true; });
    setTimeout(function () { pageLoaded = true; }, 8000);

    function animate(now) {
        var elapsed = now - startTime;
        var target = Math.min(90, (elapsed / minTime) * 90);
        if (pageLoaded && elapsed >= minTime) target = 100;

        progress += (target - progress) * 0.08;
        if (target === 100 && progress > 99.4) progress = 100;

        var level = 100 + waveSize - (progress / 100) * (100 + 2 * waveSize);
        var points = [];
        wavePhase += 0.07;

        for (var x = 0; x <= 100; x += 4) {
            var y = level + waveSize * Math.sin(x / 100 * Math.PI * 3 + wavePhase);
            points.push(x + '% ' + y.toFixed(2) + '%');
        }

        fill.style.clipPath = 'polygon(' + points.join(',') + ',100% 100%,0% 100%)';
        percentText.textContent = Math.round(progress);

        if (progress < 100) {
            requestAnimationFrame(animate);
            return;
        }

        setTimeout(function () {
            loader.classList.add('done');
            html.classList.remove('is-loading');
            setTimeout(function () { loader.remove(); }, 1000);
        }, 450);
    }

    requestAnimationFrame(animate);
}


function mobileMenu() {
    var button = document.querySelector('.menu-toggle');
    var nav = document.getElementById('nav');

    button.addEventListener('click', function () {
        button.setAttribute('aria-expanded', nav.classList.toggle('open'));
    });

    nav.addEventListener('click', function (e) {
        if (e.target.tagName === 'A') {
            nav.classList.remove('open');
            button.setAttribute('aria-expanded', 'false');
        }
    });
}


function updateStatus() {
    try {
        var now = new Date();
        var hour = Number(new Intl.DateTimeFormat('en-US', { hour: 'numeric', hour12: false, timeZone: 'Asia/Manila' }).format(now)) % 24;
        var isOpen = hour >= 5;

        var status = document.getElementById('status');
        status.hidden = false;
        status.classList.toggle('closed', !isOpen);
        document.getElementById('status-text').textContent = isOpen ? 'Open now until 12:00 AM' : 'Closed. Opens at 5:00 AM';

        document.getElementById('visitState').classList.toggle('closed', !isOpen);
        document.getElementById('visitText').textContent = isOpen ? 'Open now' : 'Closed. Opens at 5:00 AM';
        document.getElementById('clock').textContent = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Manila' }).format(now);
    } catch (e) {}
}


function scrollEffects() {
    var bar = document.getElementById('progress');
    var hero = document.querySelector('.hero');

    function onScroll() {
        var scrolled = window.scrollY;
        var maxScroll = document.documentElement.scrollHeight - innerHeight;

        bar.style.transform = 'scaleX(' + (maxScroll > 0 ? scrolled / maxScroll : 0) + ')';

        if (scrolled < innerHeight) {
            hero.style.setProperty('--py', (scrolled * 0.12).toFixed(1));
        }
    }

    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
}


function countUpNumbers() {
    var stats = document.querySelector('.stats');
    if (!stats || !('IntersectionObserver' in window)) return;

    var numbers = stats.querySelectorAll('strong');
    var observer = null;

    numbers.forEach(function (item) {
        item.dataset.final = item.textContent;
    });

    function countUp(item) {
        var match = item.dataset.final.match(/^₱(\d+)$/);
        if (!match) return;

        var end = Number(match[1]);
        var startTime = performance.now();

        function tick(time) {
            var p = Math.min(1, (time - startTime) / 1300);
            var ease = 1 - Math.pow(1 - p, 3);
            item.textContent = '₱' + Math.round(end * ease);
            if (p < 1) requestAnimationFrame(tick);
        }

        tick(startTime);
    }

    function watchStats() {
        observer = new IntersectionObserver(function (entries) {
            if (!entries[0].isIntersecting) return;
            observer.disconnect();
            numbers.forEach(countUp);
        }, { threshold: 0.6 });

        observer.observe(stats);
    }

    replayCount = function () {
        if (observer) observer.disconnect();

        numbers.forEach(function (item) {
            if (/^₱\d+$/.test(item.dataset.final)) item.textContent = '₱0';
        });

        watchStats();
    };

    watchStats();
}


function coffeeCups() {
    var box = document.querySelector('.cups');
    if (!box) return;

    for (var i = 0; i < 15; i++) {
        var cup = document.createElement('i');
        cup.style.setProperty('--i', i);
        box.appendChild(cup);
    }
}


function serviceCarousel() {
    var carousel = document.getElementById('svcCarousel');
    if (!carousel) return;

    var track = carousel.querySelector('.svc-track');
    var cards = carousel.querySelectorAll('.svc-card');
    var dotsBox = carousel.querySelector('.svc-dots');
    var total = cards.length;
    var current = 0;
    var dots = [];
    var startX = 0;
    var swiped = false;

    cards.forEach(function (card, i) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'svc-dot';
        dot.setAttribute('aria-label', 'Show ' + card.querySelector('h3').textContent);
        dot.addEventListener('click', function () { goTo(i); });
        dotsBox.appendChild(dot);
        dots.push(dot);

        card.addEventListener('click', function () {
            if (swiped) return;
            var position = Number(card.dataset.pos);
            if (position !== 0) goTo(current + position);
        });
    });

    function showCards() {
        cards.forEach(function (card, i) {
            var position = ((i - current) % total + total) % total;
            if (position > total / 2) position -= total;

            var hidden = Math.abs(position) > 1;
            card.dataset.pos = position;
            card.classList.toggle('is-active', position === 0);
            card.setAttribute('aria-hidden', hidden ? 'true' : 'false');
            card.tabIndex = hidden ? -1 : 0;
        });

        dots.forEach(function (dot, i) {
            dot.classList.toggle('active', i === current);
            if (i === current) dot.setAttribute('aria-current', 'true');
            else dot.removeAttribute('aria-current');
        });
    }

    function goTo(index) {
        current = ((index % total) + total) % total;
        showCards();
    }

    carousel.querySelector('.prev').addEventListener('click', function () { goTo(current - 1); });
    carousel.querySelector('.next').addEventListener('click', function () { goTo(current + 1); });

    carousel.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') goTo(current - 1);
        if (e.key === 'ArrowRight') goTo(current + 1);
    });

    track.addEventListener('pointerdown', function (e) {
        startX = e.clientX;
        swiped = false;
    });

    track.addEventListener('pointerup', function (e) {
        var distance = e.clientX - startX;
        if (Math.abs(distance) > 50) {
            swiped = true;
            goTo(current + (distance < 0 ? 1 : -1));
        }
    });

    showCards();
}


function imageViewer() {
    var html = document.documentElement;
    var lastFocused = null;

    var viewer = document.createElement('div');
    viewer.className = 'lb';
    viewer.setAttribute('role', 'dialog');
    viewer.setAttribute('aria-modal', 'true');
    viewer.setAttribute('aria-label', 'Enlarged image');
    viewer.innerHTML =
        '<div class="lb-box">' +
            '<div class="lb-frame">' +
                '<img class="lb-img" alt="">' +
                '<button class="lb-close" type="button" aria-label="Close image">' +
                    '<svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
                '</button>' +
            '</div>' +
            '<p class="lb-cap"></p>' +
        '</div>';
    document.body.appendChild(viewer);

    var bigImage = viewer.querySelector('.lb-img');
    var caption = viewer.querySelector('.lb-cap');
    var closeButton = viewer.querySelector('.lb-close');

    function openViewer(src, alt, hideCaption) {
        lastFocused = document.activeElement;
        bigImage.src = src;
        bigImage.alt = alt || '';
        caption.textContent = hideCaption ? '' : (alt || '');
        caption.hidden = !!hideCaption;
        viewer.classList.add('open');
        html.classList.add('lb-open');
        closeButton.focus();
    }

    function closeViewer() {
        if (!viewer.classList.contains('open')) return;
        viewer.classList.remove('open');
        html.classList.remove('lb-open');
        if (lastFocused && lastFocused.focus) lastFocused.focus();
    }

    document.querySelectorAll('main img').forEach(function (img) {
        if (img.closest('.svc-card')) return;
        img.tabIndex = 0;
        img.setAttribute('role', 'button');
    });

    document.addEventListener('click', function (e) {
        var mapLink = e.target.closest('[data-lightbox]');
        if (mapLink) {
            openViewer(mapLink.getAttribute('data-lightbox'), mapLink.getAttribute('data-alt'));
            return;
        }

        var img = e.target.closest('main img');
        if (!img) return;

        var card = img.closest('.svc-card');
        if (card && !card.classList.contains('is-active')) return;

        openViewer(img.currentSrc || img.src, img.alt, !!img.closest('#gallery, #about'));
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeViewer();

        var onImage = e.target.matches && e.target.matches('main img');
        if ((e.key === 'Enter' || e.key === ' ') && onImage) {
            e.preventDefault();
            openViewer(e.target.currentSrc || e.target.src, e.target.alt, !!e.target.closest('#gallery, #about'));
        }
    });

    viewer.addEventListener('click', function (e) {
        var clickedBackdrop = e.target === viewer || e.target.closest('.lb-box') === e.target;
        if (clickedBackdrop || e.target.closest('.lb-close')) closeViewer();
    });
}


function pricePlanner() {
    var hoursSlider = document.getElementById('hours');
    if (!hoursSlider) return;

    var hoursText = document.getElementById('hours-out');
    var lines = document.getElementById('lines');
    var totalText = document.getElementById('total');
    var tip = document.getElementById('tip');
    var bwInput = document.getElementById('bw');
    var colorInput = document.getElementById('col');
    var shownTotal = 0;

    function peso(amount) {
        return '₱' + amount.toLocaleString('en-PH');
    }

    function animateTotal(newTotal) {
        var oldTotal = shownTotal;
        var startTime = performance.now();
        shownTotal = newTotal;

        function tick(time) {
            var p = Math.min(1, (time - startTime) / 450);
            var ease = 1 - Math.pow(1 - p, 3);
            totalText.textContent = peso(Math.round(oldTotal + (newTotal - oldTotal) * ease));
            if (p < 1) requestAnimationFrame(tick);
        }

        tick(startTime);
    }

    function calculate() {
        var selected = document.querySelector('input[name=space]:checked');
        var rate = Number(selected.dataset.rate);
        var spaceName = selected.nextElementSibling.textContent.split(' · ')[0];
        var hours = Number(hoursSlider.value);
        var bwPages = Math.max(0, Number(bwInput.value) || 0);
        var colorPages = Math.max(0, Number(colorInput.value) || 0);

        hoursText.textContent = hours + (hours === 1 ? ' hour' : ' hours');

        var rows = [[spaceName + ' × ' + hours + ' h', rate * hours]];
        if (bwPages) rows.push(['B&W printing × ' + bwPages, bwPages * 3]);
        if (colorPages) rows.push(['Color printing × ' + colorPages, colorPages * 5]);

        var html = '';
        var total = 0;
        rows.forEach(function (row) {
            html += '<li><span>' + row[0] + '</span><b>' + peso(row[1]) + '</b></li>';
            total += row[1];
        });
        lines.innerHTML = html;
        animateTotal(total);

        var message = '';
        if (rate === 40) {
            if (hours === 3) message = 'Tip: the 3-hour check-in is ₱100, which saves you ₱20.';
            else if (hours >= 8) message = 'Tip: the 16-hour check-in is ₱300, which saves you ' + peso(40 * hours - 300) + '.';
            else if (hours > 3) message = 'Staying 8 hours or more? The ₱300 check-in is cheaper.';
        }

        tip.hidden = !message;
        tip.textContent = message;
    }

    document.querySelector('.planner-controls').addEventListener('input', calculate);
    calculate();
}


function scrollReveal() {
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.documentElement.classList.remove('js');
        return;
    }

    var items = [];

    function show(el) {
        el.classList.add('in');

        var delay = parseFloat(el.style.getPropertyValue('--d')) || 0;
        clearTimeout(el.timer);
        el.timer = setTimeout(function () {
            el.removeAttribute('data-anim');
            el.classList.remove('in');
            el.style.removeProperty('--d');
        }, delay * 1000 + 2400);
    }

    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            observer.unobserve(entry.target);

            var group = entry.target.kids || [entry.target];
            group.forEach(show);
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    function addAnimation(selector, type, step) {
        document.querySelectorAll(selector).forEach(function (el) {
            var position = Array.prototype.indexOf.call(el.parentNode.children, el);
            var delay = position * step;

            el.setAttribute('data-anim', type);
            el.style.setProperty('--d', delay + 's');
            items.push({ el: el, type: type, delay: delay, watch: el });
            observer.observe(el);
        });
    }

    addAnimation('.head > *', 'up', 0.1);
    addAnimation('.stats > div', 'pop', 0.1);
    addAnimation('.about-text > *', 'up', 0.08);
    addAnimation('.about-media', 'right', 0);
    addAnimation('.mini', 'zoom', 0.1);
    addAnimation('.compare', 'left', 0);
    addAnimation('.promo-text > *', 'up', 0.08);
    addAnimation('.checks li', 'left', 0.1);
    addAnimation('.planner-controls', 'left', 0);
    addAnimation('.receipt', 'right', 0.15);
    addAnimation('.visit-text > *', 'up', 0.08);
    addAnimation('.status-card', 'right', 0.1);

    var grid = document.querySelector('.gallery-grid');
    var wipes = ['wipe-l', 'wipe-d', 'wipe-r', 'wipe-u', 'wipe-l', 'wipe-d'];
    var galleryItems = Array.prototype.slice.call(grid.children);

    galleryItems.forEach(function (el, i) {
        var type = i < 6 ? wipes[i] : 'zoom';
        var delay = i * 0.13;

        el.setAttribute('data-anim', type);
        el.style.setProperty('--d', delay + 's');
        items.push({ el: el, type: type, delay: delay, watch: grid });
    });

    grid.kids = galleryItems;
    observer.observe(grid);

    replayReveal = function (sections) {
        var toReplay = items.filter(function (item) {
            return sections.some(function (section) {
                return section && section.contains(item.el);
            });
        });

        toReplay.forEach(function (item) {
            var el = item.el;
            clearTimeout(el.timer);
            el.style.transition = 'none';
            el.classList.remove('in');
            el.setAttribute('data-anim', item.type);
            el.style.setProperty('--d', item.delay + 's');
        });

        void document.body.offsetHeight;

        toReplay.forEach(function (item) {
            item.el.style.removeProperty('transition');
            observer.observe(item.watch);
        });
    };
}


function navReplay() {
    var links = document.querySelectorAll('.nav a, .brand');

    function restartAnimation(selector) {
        document.querySelectorAll(selector).forEach(function (el) {
            el.style.animation = 'none';
            void el.offsetWidth;
            el.style.animation = '';
        });
    }

    links.forEach(function (link) {
        link.addEventListener('click', function () {
            var hash = link.getAttribute('href');
            if (!hash || hash.charAt(0) !== '#') return;

            var section = document.querySelector(hash);
            if (!section) return;

            if (hash === '#home') {
                restartAnimation('.hero .status, .hero .eyebrow, .hero h1, .hero .lead, .hero-tags');
                replayReveal([section, document.querySelector('.stats')]);
                replayCount();
            } else {
                replayReveal([section]);
            }
        });
    });
}


loadingScreen();
mobileMenu();
updateStatus();
setInterval(updateStatus, 20000);
scrollEffects();
countUpNumbers();
coffeeCups();
serviceCarousel();
imageViewer();
pricePlanner();
scrollReveal();
navReplay();