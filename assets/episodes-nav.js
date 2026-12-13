/* ============================================================
   EPISODES NAV — comportamento compartilhado
   - menu vertical no mobile
   - fecha ao clicar fora / Escape
   - auto-esconde durante o gameplay do Rafsberry Valley
   ============================================================ */
(function () {
    'use strict';

    var nav = document.querySelector('.episodes-nav');
    if (!nav) return;

    var toggle = nav.querySelector('.episodes-nav__toggle');
    var links = nav.querySelectorAll('.episodes-nav__link');

    function close() {
        nav.classList.remove('is-open');
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
    }

    if (toggle) {
        toggle.addEventListener('click', function (event) {
            event.stopPropagation();
            var isOpen = !nav.classList.contains('is-open');
            nav.classList.toggle('is-open', isOpen);
            toggle.setAttribute('aria-expanded', String(isOpen));
        });
    }

    document.addEventListener('click', function (event) {
        if (!nav.contains(event.target)) close();
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') close();
    });

    Array.prototype.forEach.call(links, function (link) {
        link.addEventListener('click', close);
    });

    // No jogo, a barra some depois de alguns segundos para não cobrir a cena.
    if (nav.getAttribute('data-auto-hide') === 'true') {
        var hideTimer = null;

        function gameIsPlaying() {
            var gameWrapper = document.getElementById('game-wrapper');
            var passwordScreen = document.getElementById('password-screen');
            return !!(
                gameWrapper &&
                !gameWrapper.classList.contains('hidden') &&
                passwordScreen &&
                passwordScreen.classList.contains('hidden')
            );
        }

        function scheduleHide() {
            window.clearTimeout(hideTimer);
            if (!gameIsPlaying()) return;
            hideTimer = window.setTimeout(function () {
                if (gameIsPlaying()) nav.classList.add('is-hidden');
            }, 4200);
        }

        function reveal() {
            nav.classList.remove('is-hidden');
            scheduleHide();
        }

        ['pointermove', 'touchstart', 'keydown', 'wheel'].forEach(function (type) {
            document.addEventListener(type, reveal, { passive: true });
        });

        nav.addEventListener('mouseenter', function () {
            nav.classList.remove('is-hidden');
        });

        var observer = new MutationObserver(function () {
            nav.classList.remove('is-hidden');
            scheduleHide();
        });

        ['password-screen', 'game-wrapper'].forEach(function (id) {
            var element = document.getElementById(id);
            if (element) observer.observe(element, { attributes: true, attributeFilter: ['class'] });
        });

        scheduleHide();
    }
})();
