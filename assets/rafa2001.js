/* ============================================================
   RAFA 2001 — EDIÇÃO DE COLECIONADOR
   Interações: álbum, fita, raspadinhas, cabine, quiz, elogios,
   mural, certificado, disquetes escondidos e Rafa FM.
   ============================================================ */
(function () {
    'use strict';

    document.documentElement.classList.add('js');

    /* ---------- Atalhos e utilidades ---------- */

    var $ = function (selector, scope) {
        return (scope || document).querySelector(selector);
    };

    var $$ = function (selector, scope) {
        return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
    };

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function clamp(value, min, max) {
        return Math.min(max, Math.max(min, value));
    }

    function randomInt(max) {
        return Math.floor(Math.random() * max);
    }

    function pick(list) {
        return list[randomInt(list.length)];
    }

    function pad(value) {
        return String(value).padStart(2, '0');
    }

    function shuffle(list) {
        var copy = list.slice();
        for (var i = copy.length - 1; i > 0; i--) {
            var j = randomInt(i + 1);
            var tmp = copy[i];
            copy[i] = copy[j];
            copy[j] = tmp;
        }
        return copy;
    }

    function storeGet(key, fallback) {
        try {
            var raw = window.localStorage.getItem(key);
            return raw === null ? fallback : JSON.parse(raw);
        } catch (error) {
            return fallback;
        }
    }

    function storeSet(key, value) {
        try {
            window.localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            /* modo privado / storage cheio */
        }
    }

    function photoSrc(index) {
        return 'assets/rafa2001/thumbs/foto' + index + '.jpg';
    }

    var PHOTO_COUNT = 44;
    var ALL_PHOTOS = [];
    for (var photoIndex = 1; photoIndex <= PHOTO_COUNT; photoIndex++) {
        ALL_PHOTOS.push(photoIndex);
    }

    var CURATED_PHOTOS = [1, 2, 3, 5, 7, 9, 11, 14, 17, 20, 24, 27, 31, 35, 39, 43];

    /* ---------- Toasts ---------- */

    var toastHost = $('#toasts');

    function toast(message, tone, icon) {
        if (!toastHost) return;

        while (toastHost.children.length >= 4) {
            toastHost.removeChild(toastHost.firstElementChild);
        }

        var item = document.createElement('div');
        item.className = 'toast toast--' + (tone || 'dark');

        var iconEl = document.createElement('span');
        iconEl.className = 'toast__icon';
        iconEl.setAttribute('aria-hidden', 'true');
        iconEl.textContent = icon || '★';

        var textEl = document.createElement('span');
        textEl.textContent = message;

        item.appendChild(iconEl);
        item.appendChild(textEl);
        toastHost.appendChild(item);

        window.setTimeout(function () {
            item.classList.add('is-out');
            window.setTimeout(function () {
                if (item.parentNode) item.parentNode.removeChild(item);
            }, 320);
        }, 3800);
    }

    /* ---------- Flash e confete ---------- */

    var flashEl = $('#flash');
    var flashTimer = null;

    function flash() {
        if (!flashEl || reduceMotion) return;
        flashEl.classList.remove('is-flashing');
        void flashEl.offsetWidth;
        flashEl.classList.add('is-flashing');
        window.clearTimeout(flashTimer);
        flashTimer = window.setTimeout(function () {
            flashEl.classList.remove('is-flashing');
        }, 560);
    }

    var fxCanvas = $('#fxCanvas');
    var fxContext = fxCanvas ? fxCanvas.getContext('2d') : null;
    var particles = [];
    var fxFrame = null;
    var fxDpr = 1;
    var CONFETTI_COLORS = ['#ff3ea5', '#2b2bff', '#c9f04d', '#ffd9ec', '#cdb4ff', '#ffe45c', '#141414'];

    function sizeFxCanvas() {
        if (!fxCanvas || !fxContext) return;
        fxDpr = Math.min(window.devicePixelRatio || 1, 2);
        fxCanvas.width = Math.floor(window.innerWidth * fxDpr);
        fxCanvas.height = Math.floor(window.innerHeight * fxDpr);
        fxContext.setTransform(fxDpr, 0, 0, fxDpr, 0, 0);
    }

    function runFx() {
        if (!fxContext) return;
        fxContext.clearRect(0, 0, window.innerWidth, window.innerHeight);

        for (var i = particles.length - 1; i >= 0; i--) {
            var p = particles[i];
            p.vy += p.gravity;
            p.vx *= 0.995;
            p.x += p.vx;
            p.y += p.vy;
            p.spin += p.spinSpeed;
            p.life -= 1;

            if (p.life <= 0 || p.y > window.innerHeight + 40) {
                particles.splice(i, 1);
                continue;
            }

            fxContext.save();
            fxContext.translate(p.x, p.y);
            fxContext.rotate(p.spin);
            fxContext.globalAlpha = Math.min(1, p.life / 28);
            fxContext.fillStyle = p.color;

            if (p.round) {
                fxContext.beginPath();
                fxContext.arc(0, 0, p.size / 2, 0, Math.PI * 2);
                fxContext.fill();
            } else {
                fxContext.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
            }

            fxContext.restore();
        }

        if (particles.length) {
            fxFrame = window.requestAnimationFrame(runFx);
        } else {
            fxFrame = null;
            fxContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
        }
    }

    function confetti(x, y, amount) {
        if (!fxContext || reduceMotion) return;

        x = typeof x === 'number' ? x : window.innerWidth / 2;
        y = typeof y === 'number' ? y : window.innerHeight * 0.34;
        amount = amount || 46;

        for (var i = 0; i < amount; i++) {
            var angle = Math.random() * Math.PI * 2;
            var speed = 3 + Math.random() * 9;
            particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 5,
                gravity: 0.16 + Math.random() * 0.1,
                size: 5 + Math.random() * 9,
                color: pick(CONFETTI_COLORS),
                spin: Math.random() * Math.PI,
                spinSpeed: (Math.random() - 0.5) * 0.3,
                life: 90 + Math.random() * 60,
                round: Math.random() > 0.72
            });
        }

        if (!fxFrame) fxFrame = window.requestAnimationFrame(runFx);
    }

    function confettiFrom(element, amount) {
        if (!element) {
            confetti(null, null, amount);
            return;
        }
        var rect = element.getBoundingClientRect();
        confetti(rect.left + rect.width / 2, rect.top + rect.height / 2, amount);
    }

    if (fxCanvas) {
        sizeFxCanvas();
        var fxResize;
        window.addEventListener('resize', function () {
            window.clearTimeout(fxResize);
            fxResize = window.setTimeout(sizeFxCanvas, 180);
        });
    }

    /* ---------- Modal ---------- */

    var modal = $('#modal');
    var modalContent = $('#modalContent');
    var modalClose = $('#modalClose');
    var modalOpen = false;

    function openModal(html) {
        if (!modal || !modalContent) return;

        modalContent.innerHTML = html;
        if (typeof modal.showModal === 'function') {
            if (!modal.open) modal.showModal();
        } else {
            modal.setAttribute('open', '');
        }

        modalOpen = true;
        document.body.classList.add('is-modal-open');
        window.setTimeout(function () {
            if (modalClose) modalClose.focus();
        }, 30);
    }

    function closeModal() {
        if (!modal) return;
        if (typeof modal.close === 'function' && modal.open) {
            modal.close();
        } else {
            modal.removeAttribute('open');
            modalOpen = false;
            document.body.classList.remove('is-modal-open');
        }
    }

    if (modal) {
        modal.addEventListener('click', function (event) {
            if (event.target === modal) closeModal();
        });
        modal.addEventListener('close', function () {
            modalOpen = false;
            document.body.classList.remove('is-modal-open');
        });
    }

    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }

    function modalTemplate(kicker, title, body, actions) {
        return (
            '<p class="modal__kicker">' + kicker + '</p>' +
            '<h3 class="modal__title" id="modalTitle">' + title + '</h3>' +
            body +
            (actions ? '<div class="modal__actions">' + actions + '</div>' : '')
        );
    }

    /* ---------- Som (Rafa FM) ---------- */

    var Sound = (function () {
        var ctx = null;
        var master = null;
        var started = false;
        var muted = false;
        var volume = 35;
        var loopTimer = null;
        var chordStep = 0;
        var ui = null;

        var savedSound = storeGet('rafa2001:sound', null);
        if (savedSound && typeof savedSound === 'object') {
            if (typeof savedSound.volume === 'number') volume = clamp(savedSound.volume, 0, 100);
            muted = Boolean(savedSound.muted);
        }

        var progression = [
            [130.81, 196.00, 246.94, 329.63],
            [110.00, 164.81, 220.00, 261.63],
            [87.31, 174.61, 220.00, 261.63],
            [98.00, 146.83, 196.00, 246.94]
        ];

        var melody = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66, 1318.51];

        function save() {
            storeSet('rafa2001:sound', { volume: Math.round(volume), muted: muted });
        }

        function level() {
            return (volume / 100) * 0.82;
        }

        function ensure() {
            if (!ctx) {
                var AudioCtor = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtor) return false;
                ctx = new AudioCtor();
                master = ctx.createGain();
                master.gain.value = muted ? 0 : level();
                master.connect(ctx.destination);
            }
            if (ctx.state === 'suspended') {
                ctx.resume().catch(function () {});
            }
            return true;
        }

        function pad(frequency, when, duration, index) {
            var osc = ctx.createOscillator();
            var gain = ctx.createGain();
            osc.type = index % 2 ? 'sine' : 'triangle';
            osc.frequency.value = frequency;
            gain.gain.setValueAtTime(0.0001, when);
            gain.gain.linearRampToValueAtTime(index === 0 ? 0.05 : 0.034, when + 0.7);
            gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
            osc.connect(gain);
            gain.connect(master);
            osc.start(when);
            osc.stop(when + duration + 0.1);
        }

        function bell(frequency, when) {
            var osc = ctx.createOscillator();
            var gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = frequency;
            gain.gain.setValueAtTime(0.0001, when);
            gain.gain.linearRampToValueAtTime(0.045, when + 0.012);
            gain.gain.exponentialRampToValueAtTime(0.0001, when + 1.5);
            osc.connect(gain);
            gain.connect(master);
            osc.start(when);
            osc.stop(when + 1.6);
        }

        function bass(frequency, when, duration) {
            var osc = ctx.createOscillator();
            var gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.value = frequency;
            gain.gain.setValueAtTime(0.0001, when);
            gain.gain.linearRampToValueAtTime(0.04, when + 0.5);
            gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
            osc.connect(gain);
            gain.connect(master);
            osc.start(when);
            osc.stop(when + duration + 0.1);
        }

        function loop() {
            if (!started || !ctx) return;
            var when = ctx.currentTime + 0.08;
            var chord = progression[chordStep % progression.length];

            for (var i = 0; i < chord.length; i++) {
                pad(chord[i], when, 3.8, i);
            }
            bass(chord[0] / 2, when, 3.6);

            for (var n = 0; n < 5; n++) {
                if (Math.random() < 0.66) {
                    var note = melody[randomInt(melody.length)];
                    bell(note, when + n * 0.72 + Math.random() * 0.12);
                }
            }

            chordStep++;
            loopTimer = window.setTimeout(loop, 3880);
        }

        function sync() {
            if (!ui) return;

            var active = started && !muted;
            document.body.classList.toggle('audio-on', active);
            ui.player.classList.toggle('is-playing', active);
            ui.player.classList.toggle('is-muted', muted);
            ui.muteBtn.setAttribute('aria-pressed', String(muted));
            ui.muteBtn.setAttribute('aria-label', muted ? 'Ativar som' : 'Silenciar som');
            ui.volume.value = String(Math.round(volume));

            if (ui.hint) {
                if (started) {
                    ui.hint.classList.add('is-gone');
                } else {
                    ui.hint.classList.remove('is-gone');
                    ui.hint.textContent = muted ? 'Som silenciado — toque no alto-falante' : 'Som ligado — toque para ouvir';
                }
            }

            if (ui.cd) {
                ui.cd.setAttribute(
                    'aria-label',
                    active ? 'Rafa FM tocando — clique para silenciar' : 'Ligar a Rafa FM'
                );
            }

            if (master && ctx) {
                master.gain.setTargetAtTime(muted ? 0 : level(), ctx.currentTime, 0.08);
            }
        }

        function start(forceUnmute) {
            if (forceUnmute) {
                muted = false;
                save();
            }
            if (!ensure()) {
                toast('Seu navegador não permite tocar o som por aqui.', 'pink', '♪');
                return false;
            }
            if (!started) {
                started = true;
                chordStep = 0;
                loop();
            }
            sync();
            return true;
        }

        function setMuted(next) {
            muted = Boolean(next);
            save();
            if (!muted && !started) start(false);
            sync();
        }

        function setVolume(next) {
            volume = clamp(Number(next) || 0, 0, 100);
            if (volume > 0 && muted) {
                muted = false;
                if (!started) start(false);
            }
            save();
            sync();
        }

        function blip(frequency, duration, type, gainValue) {
            if (!ctx || !started || muted || !master) return;
            var osc = ctx.createOscillator();
            var gain = ctx.createGain();
            var now = ctx.currentTime;
            osc.type = type || 'square';
            osc.frequency.value = frequency || 660;
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.linearRampToValueAtTime(gainValue || 0.03, now + 0.01);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + (duration || 0.09));
            osc.connect(gain);
            gain.connect(master);
            osc.start(now);
            osc.stop(now + (duration || 0.09) + 0.02);
        }

        function initUi(nodes) {
            ui = nodes;
            sync();

            if (ui.volume) {
                ui.volume.addEventListener('input', function () {
                    setVolume(ui.volume.value);
                });
            }

            if (ui.muteBtn) {
                ui.muteBtn.addEventListener('click', function () {
                    setMuted(!muted);
                    toast(muted ? 'Rafa FM silenciada.' : 'Rafa FM de volta.', muted ? 'dark' : 'lime', muted ? '🔇' : '♪');
                    if (!muted) blip(880, 0.1, 'sine', 0.03);
                });
            }
        }

        document.addEventListener('visibilitychange', function () {
            if (document.hidden) {
                window.clearTimeout(loopTimer);
                loopTimer = null;
            } else if (started && !loopTimer) {
                loop();
            }
        });

        return {
            start: start,
            setMuted: setMuted,
            setVolume: setVolume,
            blip: blip,
            initUi: initUi,
            isStarted: function () { return started; },
            isMuted: function () { return muted; }
        };
    })();

    /* ---------- Contagem regressiva ---------- */

    (function countdown() {
        var root = $('#countdown');
        if (!root) return;

        var target = new Date(root.getAttribute('data-target') || '2027-01-24T00:00:00-03:00');
        var daysEl = $('#cdDays');
        var hoursEl = $('#cdHours');
        var minutesEl = $('#cdMinutes');
        var secondsEl = $('#cdSeconds');
        var labelEl = $('#countdownLabel');
        var gridEl = $('#countdownGrid');
        var celebrateEl = $('#countdownCelebrate');
        var targetOk = !isNaN(target.getTime());

        function tick() {
            if (!targetOk) return;
            var diff = target.getTime() - Date.now();

            if (diff <= 0) {
                if (daysEl) daysEl.textContent = '00';
                if (hoursEl) hoursEl.textContent = '00';
                if (minutesEl) minutesEl.textContent = '00';
                if (secondsEl) secondsEl.textContent = '00';
                if (labelEl) labelEl.textContent = 'Hoje é o seu dia';
                if (celebrateEl) celebrateEl.hidden = false;
                if (gridEl) gridEl.style.opacity = '.55';
                return;
            }

            var seconds = Math.floor(diff / 1000);
            var days = Math.floor(seconds / 86400);
            seconds -= days * 86400;
            var hours = Math.floor(seconds / 3600);
            seconds -= hours * 3600;
            var minutes = Math.floor(seconds / 60);
            seconds -= minutes * 60;

            if (daysEl) daysEl.textContent = days > 99 ? String(days) : pad(days);
            if (hoursEl) hoursEl.textContent = pad(hours);
            if (minutesEl) minutesEl.textContent = pad(minutes);
            if (secondsEl) secondsEl.textContent = pad(seconds);
        }

        tick();
        window.setInterval(tick, 1000);
    })();

    /* ---------- Reveal on scroll ---------- */

    (function reveal() {
        var targets = $$('.reveal');
        if (!targets.length) return;

        if (!('IntersectionObserver' in window) || reduceMotion) {
            targets.forEach(function (element) {
                element.classList.add('is-visible');
            });
            return;
        }

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        targets.forEach(function (element) {
            observer.observe(element);
        });
    })();

    /* ---------- Álbum de figurinhas ---------- */

    var STICKERS = [
        {
            id: 'sonhadora',
            name: 'A Sonhadora',
            art: '✦',
            photo: 1,
            text: 'Desde 2001, ela olha o mundo como quem sabe que ele ainda tem muito a oferecer. E está certa.'
        },
        {
            id: 'consagrada',
            name: 'A Consagrada',
            art: '☀',
            photo: 7,
            text: 'Apresentada ao Senhor em 2001, cresceu com uma fé que não é de aparência: é de caminhada.'
        },
        {
            id: 'militar',
            name: 'A Estrategista',
            art: '★',
            photo: 12,
            text: 'Sete anos de Colégio Militar, alamares, legião de honra e uma capacidade rara de liderar sem perder a doçura.'
        },
        {
            id: 'comunicadora',
            name: 'A Comunicadora',
            art: '✿',
            photo: 20,
            text: 'Na UFPR, escolheu a Comunicação Institucional. Como se comunicar bem não fosse já uma marca registrada dela.'
        },
        {
            id: 'aventureira',
            name: 'A Aventureira',
            art: '✈',
            photo: 26,
            text: 'Portugal, 2022. Novos cantos, novas pessoas, a mesma coragem de sempre: a de se jogar de cabeça.'
        },
        {
            id: 'amiga',
            name: 'A Amiga',
            art: '♥',
            photo: 31,
            text: 'A pessoa que puxa assunto, cria jogos, acolhe e faz o ambiente ficar mais leve só por estar nele.'
        },
        {
            id: 'familia',
            name: 'A Família',
            art: '∞',
            photo: 35,
            text: 'Filha, irmã, prima, cunhada, namorada. Em todos esses papéis, ela é o mesmo coração enorme.'
        },
        {
            id: 'incrivel',
            name: 'A Incrível',
            art: '⚡',
            photo: 40,
            text: 'A mulher mais incrível do mundo. Não é título de fã: é consenso de quem tem o privilégio de conhecer.'
        }
    ];

    var collectedStickers = storeGet('rafa2001:stickers', []);
    if (!Array.isArray(collectedStickers)) collectedStickers = [];

    (function album() {
        var grid = $('#stickerGrid');
        if (!grid) return;

        var countEl = $('#albumCount');
        var barEl = $('#albumBar');
        var progressEl = $('#albumProgress');
        var completeEl = $('#albumComplete');

        function isCollected(id) {
            return collectedStickers.indexOf(id) !== -1;
        }

        function render() {
            grid.innerHTML = '';

            STICKERS.forEach(function (sticker, index) {
                var collected = isCollected(sticker.id);
                var card = document.createElement('article');
                card.className = 'sticker-card' + (collected ? ' is-collected' : '');
                card.setAttribute('data-sticker', sticker.id);

                var inner = document.createElement('div');
                inner.className = 'sticker-card__inner';

                var front = document.createElement('div');
                front.className = 'sticker-card__face sticker-card__face--front';

                var num = document.createElement('span');
                num.className = 'sticker-card__num';
                num.textContent = 'Nº ' + pad(index + 1);

                var art = document.createElement('span');
                art.className = 'sticker-card__art';
                art.setAttribute('aria-hidden', 'true');
                art.textContent = sticker.art;

                var photo = document.createElement('span');
                photo.className = 'sticker-card__photo';
                var photoImg = document.createElement('img');
                photoImg.src = photoSrc(sticker.photo);
                photoImg.alt = 'Rafaela — ' + sticker.name;
                photoImg.loading = 'lazy';
                photoImg.decoding = 'async';
                photo.appendChild(photoImg);

                var name = document.createElement('span');
                name.className = 'sticker-card__name';
                name.textContent = sticker.name;

                var flip = document.createElement('button');
                flip.className = 'sticker-card__flip';
                flip.type = 'button';
                flip.textContent = collected ? 'Figurinha colada' : 'Virar figurinha';

                front.appendChild(num);
                front.appendChild(art);
                front.appendChild(photo);
                front.appendChild(name);
                front.appendChild(flip);

                var back = document.createElement('div');
                back.className = 'sticker-card__face sticker-card__face--back';

                var title = document.createElement('p');
                title.className = 'sticker-card__title';
                title.textContent = sticker.name;

                var text = document.createElement('p');
                text.className = 'sticker-card__text';
                text.textContent = sticker.text;

                var collect = document.createElement('button');
                collect.className = 'sticker-card__collect';
                collect.type = 'button';
                collect.textContent = collected ? 'Colada ✓' : 'Colar no álbum';
                collect.disabled = collected;

                back.appendChild(title);
                back.appendChild(text);
                back.appendChild(collect);

                inner.appendChild(front);
                inner.appendChild(back);
                card.appendChild(inner);

                if (collected) card.classList.add('is-flipped');

                grid.appendChild(card);
            });
        }

        function updateProgress(justCompleted) {
            var count = collectedStickers.length;
            if (countEl) countEl.textContent = String(count);
            if (barEl) barEl.style.width = Math.round((count / STICKERS.length) * 100) + '%';
            if (progressEl) progressEl.setAttribute('aria-valuenow', String(count));
            if (completeEl) completeEl.hidden = count < STICKERS.length;

            if (justCompleted) {
                confetti(window.innerWidth / 2, window.innerHeight * 0.4, 120);
                Sound.blip(1046, 0.16, 'sine', 0.05);
                window.setTimeout(function () {
                    Sound.blip(1318, 0.24, 'sine', 0.05);
                }, 120);
                toast('Álbum completo! A Rafa holográfica é sua.', 'lime', '✨');
            }
        }

        grid.addEventListener('click', function (event) {
            var card = event.target.closest('.sticker-card');
            if (!card) return;
            var id = card.getAttribute('data-sticker');
            var sticker = STICKERS.filter(function (item) { return item.id === id; })[0];
            if (!sticker) return;

            if (event.target.closest('.sticker-card__flip')) {
                card.classList.toggle('is-flipped');
                Sound.blip(520, 0.06, 'triangle', 0.025);
                return;
            }

            if (event.target.closest('.sticker-card__collect')) {
                if (isCollected(id)) return;
                collectedStickers.push(id);
                storeSet('rafa2001:stickers', collectedStickers);
                card.classList.add('is-collected');
                var collectBtn = $('.sticker-card__collect', card);
                if (collectBtn) {
                    collectBtn.textContent = 'Colada ✓';
                    collectBtn.disabled = true;
                }
                var flipBtn = $('.sticker-card__flip', card);
                if (flipBtn) flipBtn.textContent = 'Figurinha colada';
                Sound.blip(784, 0.1, 'sine', 0.04);
                confettiFrom(collectBtn, 18);
                updateProgress(collectedStickers.length === STICKERS.length);
                if (collectedStickers.length === STICKERS.length) {
                    toast('Você colecionou todas as versões de si mesma.', 'pink', '💖');
                } else {
                    toast('Figurinha colada: ' + sticker.name + '.', 'dark', sticker.art);
                }
            }
        });

        render();
        updateProgress(false);
    })();

    /* ---------- Mixtape / a fita da vida ---------- */

    var TRACKS = [
        {
            side: 'A1',
            title: 'O Início de Tudo',
            year: '2001',
            photo: 1,
            text: '24 de janeiro de 2001. O dia em que o mundo ganhou mais luz, mais beleza e mais propósito.'
        },
        {
            side: 'A2',
            title: 'Consagração',
            year: '2001',
            photo: 7,
            text: 'Cinco de setembro de 2001. Uma caminhada de fé que guia e fortalece até hoje.'
        },
        {
            side: 'A3',
            title: 'Farda e Coragem',
            year: '2013',
            photo: 12,
            text: 'Sete anos de Colégio Militar, alamares, legião de honra e uma liderança que nunca precisou levantar a voz.'
        },
        {
            side: 'B1',
            title: 'Comunicação',
            year: '2020',
            photo: 20,
            text: 'UFPR, Comunicação Institucional. A escolha de uma carreira feita para quem já sabia ouvir e conectar.'
        },
        {
            side: 'B2',
            title: 'Leiria',
            year: '2022',
            photo: 26,
            text: 'Portugal, 2022. Um intercâmbio transformador, novos cantos e pessoas do mundo todo cativadas.'
        },
        {
            side: 'B3',
            title: 'O Que Ainda Vem',
            year: '2025 →',
            photo: 39,
            text: 'Formatura, retorno, novos planos. O lado B ainda está sendo gravado — e promete.'
        }
    ];

    (function mixtape() {
        var list = $('#trackList');
        if (!list) return;

        var cassette = $('#cassette');
        var image = $('#trackImage');
        var title = $('#trackTitle');
        var year = $('#trackYear');
        var text = $('#trackText');
        var nowPlaying = $('.now-playing');
        var current = 0;
        var playTimer = null;

        function selectTrack(index) {
            current = index;
            var track = TRACKS[index];

            $$('.track', list).forEach(function (button, buttonIndex) {
                var active = buttonIndex === index;
                button.classList.toggle('is-active', active);
                button.setAttribute('aria-pressed', String(active));
            });

            if (image) {
                image.src = photoSrc(track.photo);
                image.alt = 'Rafa — ' + track.title;
            }
            if (title) title.textContent = track.title;
            if (year) year.textContent = track.year + ' · faixa ' + track.side;
            if (text) text.textContent = track.text;

            if (nowPlaying) {
                nowPlaying.classList.remove('is-changing');
                void nowPlaying.offsetWidth;
                nowPlaying.classList.add('is-changing');
            }

            if (cassette) {
                cassette.classList.add('is-playing');
                window.clearTimeout(playTimer);
                playTimer = window.setTimeout(function () {
                    cassette.classList.remove('is-playing');
                }, 4200);
            }

            Sound.blip(392 + index * 28, 0.11, 'sine', 0.035);
        }

        TRACKS.forEach(function (track, index) {
            var button = document.createElement('button');
            button.className = 'track' + (index === 0 ? ' is-active' : '');
            button.type = 'button';
            button.setAttribute('role', 'listitem');
            button.setAttribute('aria-pressed', String(index === 0));
            button.setAttribute('data-track', String(index));

            var side = document.createElement('span');
            side.className = 'track__side';
            side.textContent = track.side;

            var name = document.createElement('span');
            name.className = 'track__name';
            name.textContent = track.title;

            var yearEl = document.createElement('span');
            yearEl.className = 'track__year';
            yearEl.textContent = track.year;

            button.appendChild(side);
            button.appendChild(name);
            button.appendChild(yearEl);
            button.addEventListener('click', function () {
                selectTrack(index);
            });
            list.appendChild(button);
        });

        selectTrack(0);
        if (cassette) cassette.classList.remove('is-playing');
        window.clearTimeout(playTimer);
    })();

    /* ---------- Raspadinhas ---------- */

    var SCRATCH_PRIZES = [
        {
            id: 'jantar',
            icon: '🍝',
            title: 'Jantar surpresa',
            text: 'O Rômulo cozinha, você escolhe o filme e ninguém olha o celular. Resgate quando quiser.'
        },
        {
            id: 'dia',
            icon: '🛁',
            title: 'Um dia só seu',
            text: 'Um dia inteiro sem obrigações, do jeito que você decidir. Sem prazo de validade.'
        },
        {
            id: 'viagem',
            icon: '✈',
            title: 'Viagem dos sonhos',
            text: 'Destino a combinar, mala pronta e o mundo inteiro como possibilidade. Vale para sempre.'
        }
    ];

    (function scratchCards() {
        var grid = $('#scratchGrid');
        if (!grid) return;

        var revealed = storeGet('rafa2001:scratch', []);
        if (!Array.isArray(revealed)) revealed = [];

        function paintFoil(canvas) {
            var width = canvas.clientWidth;
            var height = canvas.clientHeight;
            if (!width || !height) return;

            var dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);

            var context = canvas.getContext('2d');
            context.setTransform(dpr, 0, 0, dpr, 0, 0);

            var gradient = context.createLinearGradient(0, 0, width, height);
            gradient.addColorStop(0, '#cfcfd6');
            gradient.addColorStop(0.24, '#f2f2f6');
            gradient.addColorStop(0.44, '#b8b8c4');
            gradient.addColorStop(0.62, '#ececf1');
            gradient.addColorStop(0.8, '#a9a9b5');
            gradient.addColorStop(1, '#d8d8df');
            context.fillStyle = gradient;
            context.fillRect(0, 0, width, height);

            context.globalAlpha = 0.28;
            context.fillStyle = '#ffffff';
            for (var i = 0; i < 160; i++) {
                context.fillRect(Math.random() * width, Math.random() * height, 2, 2);
            }
            context.globalAlpha = 1;

            context.save();
            context.translate(width / 2, height / 2);
            context.rotate(-0.16);
            context.textAlign = 'center';
            context.fillStyle = 'rgba(20, 20, 20, .62)';
            context.font = '800 15px "Space Grotesk", Arial, sans-serif';
            context.fillText('RASPE AQUI ✦', 0, -8);
            context.font = '500 10px "Space Grotesk", Arial, sans-serif';
            context.fillStyle = 'rgba(20, 20, 20, .45)';
            context.fillText('com o mouse ou com o dedo', 0, 12);
            context.restore();

            context.strokeStyle = 'rgba(255, 255, 255, .55)';
            context.lineWidth = 2;
            context.strokeRect(7, 7, width - 14, height - 14);

            canvas.__context = context;
            canvas.__cssWidth = width;
            canvas.__cssHeight = height;
            canvas.__progress = 0;
        }

        function scratchedPercent(canvas) {
            var context = canvas.__context;
            if (!context) return 0;
            var width = canvas.width;
            var height = canvas.height;
            if (!width || !height) return 0;

            var data;
            try {
                data = context.getImageData(0, 0, width, height).data;
            } catch (error) {
                return 0;
            }

            var cleared = 0;
            var total = 0;
            var step = 4 * 11;

            for (var i = 3; i < data.length; i += step) {
                total++;
                if (data[i] < 40) cleared++;
            }

            return total ? cleared / total : 0;
        }

        function revealCard(card, silent) {
            if (card.classList.contains('is-revealed')) return;

            card.classList.add('is-revealed');
            var id = card.getAttribute('data-scratch');
            if (revealed.indexOf(id) === -1) {
                revealed.push(id);
                storeSet('rafa2001:scratch', revealed);
            }

            if (!silent) {
                Sound.blip(988, 0.14, 'sine', 0.05);
                confettiFrom(card, 34);
                var count = revealed.length;
                if (count === SCRATCH_PRIZES.length) {
                    toast('Todas as raspadinhas reveladas. Os prêmios são seus.', 'pink', '🎟');
                } else {
                    toast('Prêmio revelado! Guarde bem.', 'lime', '🎁');
                }
            }
        }

        function attachScratch(card, canvas) {
            var drawing = false;
            var lastPoint = null;
            var moveCount = 0;

            function position(event) {
                var rect = canvas.getBoundingClientRect();
                return {
                    x: event.clientX - rect.left,
                    y: event.clientY - rect.top
                };
            }

            function scratchLine(from, to) {
                var context = canvas.__context;
                if (!context) return;
                context.globalCompositeOperation = 'destination-out';
                context.lineWidth = 38;
                context.lineCap = 'round';
                context.lineJoin = 'round';
                context.beginPath();
                context.moveTo(from.x, from.y);
                context.lineTo(to.x, to.y);
                context.stroke();
                context.globalCompositeOperation = 'source-over';
            }

            function checkProgress() {
                if (!canvas.__context) return;
                canvas.__progress = scratchedPercent(canvas);
                if (canvas.__progress >= 0.45) {
                    revealCard(card, false);
                }
            }

            canvas.addEventListener('pointerdown', function (event) {
                if (card.classList.contains('is-revealed')) return;
                drawing = true;
                if (canvas.setPointerCapture) {
                    try { canvas.setPointerCapture(event.pointerId); } catch (error) {}
                }
                lastPoint = position(event);
                scratchLine(lastPoint, lastPoint);
                event.preventDefault();
            });

            canvas.addEventListener('pointermove', function (event) {
                if (!drawing) return;
                var point = position(event);
                scratchLine(lastPoint || point, point);
                lastPoint = point;
                moveCount++;
                if (moveCount % 14 === 0) checkProgress();
                event.preventDefault();
            });

            function stopDrawing() {
                if (!drawing) return;
                drawing = false;
                lastPoint = null;
                checkProgress();
            }

            canvas.addEventListener('pointerup', stopDrawing);
            canvas.addEventListener('pointercancel', stopDrawing);
            canvas.addEventListener('pointerleave', stopDrawing);
        }

        SCRATCH_PRIZES.forEach(function (prize) {
            var card = document.createElement('article');
            card.className = 'scratch';
            card.setAttribute('data-scratch', prize.id);

            var prizeBox = document.createElement('div');
            prizeBox.className = 'scratch__prize';

            var icon = document.createElement('p');
            icon.className = 'scratch__kicker';
            icon.textContent = prize.icon + ' prêmio escondido';

            var title = document.createElement('h3');
            title.textContent = prize.title;

            var description = document.createElement('p');
            description.textContent = prize.text;

            prizeBox.appendChild(icon);
            prizeBox.appendChild(title);
            prizeBox.appendChild(description);

            var canvas = document.createElement('canvas');
            canvas.className = 'scratch__canvas';
            canvas.setAttribute('aria-hidden', 'true');

            var revealButton = document.createElement('button');
            revealButton.className = 'scratch__reveal';
            revealButton.type = 'button';
            revealButton.textContent = 'Mostrar prêmio';
            revealButton.addEventListener('click', function () {
                revealCard(card, false);
            });

            card.appendChild(prizeBox);
            card.appendChild(canvas);
            card.appendChild(revealButton);
            grid.appendChild(card);

            if (revealed.indexOf(prize.id) !== -1) {
                card.classList.add('is-revealed');
            } else {
                attachScratch(card, canvas);
            }
        });

        function paintAll() {
            $$('.scratch', grid).forEach(function (card) {
                if (card.classList.contains('is-revealed')) return;
                var canvas = $('.scratch__canvas', card);
                if (canvas) paintFoil(canvas);
            });
        }

        window.requestAnimationFrame(function () {
            paintAll();
            window.setTimeout(paintAll, 320);
        });

        var resizeTimer = null;
        window.addEventListener('resize', function () {
            window.clearTimeout(resizeTimer);
            resizeTimer = window.setTimeout(paintAll, 260);
        });
    })();

    /* ---------- Cabine de fotos ---------- */

    (function photoBooth() {
        var polaroid = $('#polaroid');
        var image = $('#boothImage');
        var caption = $('#boothCaption');
        var input = $('#captionInput');
        var strip = $('#photoStrip');
        var frames = $('#frameOptions');
        var takeButton = $('#takePhoto');
        var randomButton = $('#randomPhoto');
        var downloadButton = $('#downloadPolaroid');
        var flashEl = $('#boothFlash');

        if (!polaroid || !image || !strip) return;

        var defaultCaption = 'A mulher mais incrível do mundo';
        var currentPhoto = CURATED_PHOTOS[0];
        var currentFrame = 'y2k';

        function setPhoto(index, announce) {
            currentPhoto = index;
            image.src = photoSrc(index);
            image.alt = 'Rafaela — foto escolhida para a polaroid';

            $$('.photo-thumb', strip).forEach(function (button) {
                var active = Number(button.getAttribute('data-photo')) === index;
                button.classList.toggle('is-active', active);
                button.setAttribute('aria-selected', String(active));
            });

            if (announce) Sound.blip(660, 0.06, 'triangle', 0.022);
        }

        function setFrame(frame) {
            currentFrame = frame;
            polaroid.setAttribute('data-frame', frame);

            $$('.frame-btn', frames).forEach(function (button) {
                var active = button.getAttribute('data-frame') === frame;
                button.classList.toggle('is-active', active);
                button.setAttribute('aria-checked', String(active));
            });
        }

        function setCaption(value) {
            var clean = String(value || '').trim();
            caption.textContent = clean || defaultCaption;
        }

        function boothFlash() {
            if (!flashEl || reduceMotion) return;
            flashEl.classList.remove('is-active');
            void flashEl.offsetWidth;
            flashEl.classList.add('is-active');
            polaroid.classList.remove('is-snapping');
            void polaroid.offsetWidth;
            polaroid.classList.add('is-snapping');
            window.setTimeout(function () {
                flashEl.classList.remove('is-active');
                polaroid.classList.remove('is-snapping');
            }, 600);
        }

        CURATED_PHOTOS.forEach(function (index, position) {
            var button = document.createElement('button');
            button.className = 'photo-thumb' + (position === 0 ? ' is-active' : '');
            button.type = 'button';
            button.setAttribute('role', 'option');
            button.setAttribute('data-photo', String(index));
            button.setAttribute('aria-selected', String(position === 0));
            button.setAttribute('aria-label', 'Usar a foto ' + index);

            var img = document.createElement('img');
            img.src = photoSrc(index);
            img.alt = '';
            img.loading = 'lazy';
            img.decoding = 'async';

            button.appendChild(img);
            button.addEventListener('click', function () {
                setPhoto(index, true);
            });
            strip.appendChild(button);
        });

        if (input) {
            input.addEventListener('input', function () {
                setCaption(input.value);
            });
            input.addEventListener('blur', function () {
                if (!input.value.trim()) {
                    input.value = defaultCaption;
                    setCaption(defaultCaption);
                }
            });
        }

        if (frames) {
            frames.addEventListener('click', function (event) {
                var button = event.target.closest('.frame-btn');
                if (!button) return;
                setFrame(button.getAttribute('data-frame'));
                Sound.blip(740, 0.07, 'sine', 0.025);
            });
        }

        if (takeButton) {
            takeButton.addEventListener('click', function () {
                var options = CURATED_PHOTOS.filter(function (index) {
                    return index !== currentPhoto;
                });
                setPhoto(pick(options), false);
                boothFlash();
                Sound.blip(920, 0.08, 'square', 0.02);
                window.setTimeout(function () {
                    Sound.blip(1240, 0.12, 'sine', 0.03);
                }, 140);
                toast('Foto tirada! Sua polaroid está atualizada.', 'pink', '📸');
            });
        }

        if (randomButton) {
            randomButton.addEventListener('click', function () {
                setPhoto(pick(ALL_PHOTOS), false);
                setFrame(pick(['y2k', 'amor', 'rafa']));
                boothFlash();
                Sound.blip(660, 0.1, 'triangle', 0.03);
                toast('Surpresa! Uma combinação só sua.', 'blue', '🎲');
            });
        }

        function loadImage(source) {
            return new Promise(function (resolve, reject) {
                var img = new Image();
                img.onload = function () { resolve(img); };
                img.onerror = function () { reject(new Error('Imagem não carregou')); };
                img.src = source;
            });
        }

        function drawCover(context, img, x, y, width, height) {
            var ratio = Math.max(width / img.width, height / img.height);
            var sourceWidth = width / ratio;
            var sourceHeight = height / ratio;
            var sourceX = (img.width - sourceWidth) / 2;
            var sourceY = (img.height - sourceHeight) / 2;
            context.drawImage(img, sourceX, sourceY, sourceWidth, sourceHeight, x, y, width, height);
        }

        function wrapText(context, text, maxWidth, maxLines) {
            var words = String(text).split(/\s+/);
            var lines = [];
            var line = '';

            words.forEach(function (word) {
                var attempt = line ? line + ' ' + word : word;
                if (context.measureText(attempt).width > maxWidth && line) {
                    lines.push(line);
                    line = word;
                } else {
                    line = attempt;
                }
            });
            if (line) lines.push(line);

            if (lines.length > maxLines) {
                lines = lines.slice(0, maxLines);
                var last = lines[maxLines - 1];
                while (last.length > 3 && context.measureText(last + '…').width > maxWidth) {
                    last = last.slice(0, -1);
                }
                lines[maxLines - 1] = last.replace(/[\s,.;:!?-]+$/, '') + '…';
            }

            return lines;
        }

        async function downloadPolaroid() {
            if (!downloadButton) return;
            var originalLabel = downloadButton.textContent;
            downloadButton.disabled = true;
            downloadButton.textContent = 'Preparando...';

            var palettes = {
                y2k: { paper: '#fffdf7', border: '#ff3ea5', border2: '#2b2bff', text: '#141414', footer: '#2b2bff', sticker: '#c9f04d' },
                amor: { paper: '#ffd9ec', border: '#ffffff', border2: '#e0245e', text: '#e0245e', footer: '#e0245e', sticker: '#ff3ea5' },
                rafa: { paper: '#e9ffb5', border: '#c9f04d', border2: '#141414', text: '#141414', footer: '#141414', sticker: '#141414' }
            };
            var palette = palettes[currentFrame] || palettes.y2k;

            try {
                if (document.fonts && document.fonts.ready) {
                    try { await document.fonts.ready; } catch (error) {}
                }

                var img = await loadImage(photoSrc(currentPhoto));
                var canvas = document.createElement('canvas');
                canvas.width = 900;
                canvas.height = 1200;
                var context = canvas.getContext('2d');

                context.fillStyle = palette.paper;
                context.fillRect(0, 0, 900, 1200);

                context.save();
                context.globalAlpha = 0.16;
                context.fillStyle = palette.border2;
                for (var dotX = 20; dotX < 900; dotX += 26) {
                    for (var dotY = 20; dotY < 1200; dotY += 26) {
                        context.fillRect(dotX, dotY, 1.5, 1.5);
                    }
                }
                context.restore();

                drawCover(context, img, 55, 55, 790, 790);

                context.strokeStyle = palette.border;
                context.lineWidth = 16;
                context.strokeRect(47, 47, 806, 806);

                context.strokeStyle = palette.border2;
                context.lineWidth = 5;
                context.strokeRect(63, 63, 774, 774);

                var captionText = (input && input.value.trim()) || defaultCaption;
                var font = currentFrame === 'rafa'
                    ? '400 36px "Archivo Black", "Arial Black", sans-serif'
                    : 'italic 48px "Instrument Serif", Georgia, serif';

                context.font = font;
                context.fillStyle = palette.text;
                context.textAlign = 'center';
                var lines = wrapText(context, captionText, 720, 3);
                var startY = 945 - ((lines.length - 1) * 26);
                lines.forEach(function (line, index) {
                    context.fillText(line, 450, startY + index * 52);
                });

                context.font = '700 17px "Space Grotesk", Arial, sans-serif';
                context.fillStyle = palette.footer;
                context.fillText('RAFA 2001  •  24.01.2027', 450, 1138);

                context.beginPath();
                context.arc(795, 78, 48, 0, Math.PI * 2);
                context.fillStyle = palette.sticker;
                context.fill();
                context.lineWidth = 4;
                context.strokeStyle = '#141414';
                context.stroke();

                context.fillStyle = currentFrame === 'rafa' ? '#c9f04d' : '#141414';
                context.font = '400 38px "Archivo Black", "Arial Black", sans-serif';
                context.fillText('R', 795, 92);

                canvas.toBlob(function (blob) {
                    if (!blob) {
                        toast('Não foi possível gerar a imagem agora.', 'dark', '⚠');
                        return;
                    }
                    var url = URL.createObjectURL(blob);
                    var link = document.createElement('a');
                    link.href = url;
                    link.download = 'rafa2001-polaroid.jpg';
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    window.setTimeout(function () {
                        URL.revokeObjectURL(url);
                    }, 4000);
                    toast('Polaroid baixada. Agora ela existe fora da tela.', 'lime', '💾');
                    Sound.blip(880, 0.12, 'sine', 0.035);
                }, 'image/jpeg', 0.92);
            } catch (error) {
                toast('A foto não carregou. Tente outra e baixe de novo.', 'pink', '⚠');
            } finally {
                window.setTimeout(function () {
                    downloadButton.disabled = false;
                    downloadButton.textContent = originalLabel;
                }, 700);
            }
        }

        if (downloadButton) {
            downloadButton.addEventListener('click', downloadPolaroid);
        }

        setPhoto(currentPhoto, false);
        setFrame(currentFrame);
        setCaption(input ? input.value : defaultCaption);
    })();

    /* ---------- Quiz ---------- */

    var QUIZ = [
        {
            question: 'Qual é a data de nascimento da Rafaela?',
            options: ['24 de janeiro de 2001', '24 de janeiro de 2000', '5 de outubro de 2001', '1 de fevereiro de 2001'],
            correct: 0,
            why: '24 de janeiro de 2001. O dia em que o mundo ganhou mais luz.'
        },
        {
            question: 'Onde ela fez intercâmbio em 2022?',
            options: ['Universidade de Coimbra', 'Instituto Politécnico de Leiria', 'Universidade do Porto', 'Universidade de Lisboa'],
            correct: 1,
            why: 'No Instituto Politécnico de Leiria, em Portugal, entre 2022 e 2023.'
        },
        {
            question: 'Qual curso ela fez na UFPR?',
            options: ['Jornalismo', 'Publicidade e Propaganda', 'Comunicação Institucional', 'Relações Internacionais'],
            correct: 2,
            why: 'Comunicação Institucional, iniciado em março de 2020 e concluído em 2025.'
        },
        {
            question: 'Quantos anos ela passou no Colégio Militar?',
            options: ['4 anos', '5 anos', '7 anos', '10 anos'],
            correct: 2,
            why: 'Sete anos, desde fevereiro de 2013, com alamares, legião de honra e muitos comandos.'
        },
        {
            question: 'Qual é a data que o Rômulo nunca esquece?',
            options: ['05/10/2018', '24/01/2018', '12/06/2019', '22/08/2022'],
            correct: 0,
            why: '05 de outubro de 2018. O começo da história de vocês (e a senha do jogo).'
        },
        {
            question: 'Em que ano ela voltou ao Brasil depois de Portugal?',
            options: ['2021', '2022', '2023', '2024'],
            correct: 2,
            why: 'Em junho de 2023, matando a saudade de quem a ama por aqui.'
        }
    ];

    (function quiz() {
        var card = $('#quizCard');
        if (!card) return;

        var progressEl = $('#quizProgress');
        var scoreEl = $('#quizScore');
        var questionEl = $('#quizQuestion');
        var optionsEl = $('#quizOptions');
        var feedbackEl = $('#quizFeedback');
        var nextButton = $('#quizNext');
        var restartButton = $('#quizRestart');

        var index = 0;
        var score = 0;
        var answered = false;
        var finished = false;

        function renderQuestion() {
            var item = QUIZ[index];
            answered = false;
            finished = false;

            if (progressEl) progressEl.textContent = 'Pergunta ' + (index + 1) + ' de ' + QUIZ.length;
            if (scoreEl) scoreEl.textContent = score + (score === 1 ? ' acerto' : ' acertos');
            if (questionEl) questionEl.textContent = item.question;
            if (optionsEl) optionsEl.innerHTML = '';
            if (feedbackEl) {
                feedbackEl.hidden = true;
                feedbackEl.classList.remove('is-bad');
                feedbackEl.innerHTML = '';
            }
            if (nextButton) {
                nextButton.hidden = true;
                nextButton.textContent = index === QUIZ.length - 1 ? 'Ver resultado' : 'Próxima pergunta';
            }
            if (restartButton) restartButton.hidden = true;

            item.options.forEach(function (option, optionIndex) {
                var button = document.createElement('button');
                button.className = 'quiz__option';
                button.type = 'button';
                button.setAttribute('data-option', String(optionIndex));

                var letter = document.createElement('span');
                letter.textContent = String.fromCharCode(65 + optionIndex);

                var label = document.createElement('span');
                label.textContent = option;

                button.appendChild(letter);
                button.appendChild(label);

                button.addEventListener('click', function () {
                    answer(optionIndex);
                });
                optionsEl.appendChild(button);
            });
        }

        function answer(optionIndex) {
            if (answered || finished) return;
            answered = true;

            var item = QUIZ[index];
            var buttons = $$('.quiz__option', optionsEl);
            var correct = optionIndex === item.correct;

            buttons.forEach(function (button, buttonIndex) {
                button.disabled = true;
                if (buttonIndex === item.correct) {
                    button.classList.add('is-correct');
                } else if (buttonIndex === optionIndex) {
                    button.classList.add('is-wrong');
                } else {
                    button.classList.add('is-dim');
                }
            });

            if (correct) {
                score++;
                Sound.blip(1046, 0.12, 'sine', 0.045);
                window.setTimeout(function () {
                    Sound.blip(1318, 0.16, 'sine', 0.04);
                }, 100);
                confettiFrom(buttons[optionIndex], 14);
            } else {
                Sound.blip(196, 0.14, 'triangle', 0.045);
            }

            if (scoreEl) scoreEl.textContent = score + (score === 1 ? ' acerto' : ' acertos');

            if (feedbackEl) {
                feedbackEl.hidden = false;
                feedbackEl.classList.toggle('is-bad', !correct);
                feedbackEl.textContent = (correct ? 'Isso mesmo! ' : 'Quase! ') + item.why;
            }

            if (nextButton) nextButton.hidden = false;
        }

        function finish() {
            finished = true;
            var perfect = score === QUIZ.length;

            if (questionEl) {
                questionEl.textContent = perfect
                    ? 'Perfeito. Você conhece a Rafa melhor do que o próprio álbum.'
                    : 'Resultado: ' + score + ' de ' + QUIZ.length + '.';
            }
            if (progressEl) progressEl.textContent = 'Quiz concluído';
            if (optionsEl) optionsEl.innerHTML = '';
            if (nextButton) nextButton.hidden = true;
            if (restartButton) restartButton.hidden = false;

            if (feedbackEl) {
                feedbackEl.hidden = false;
                feedbackEl.classList.remove('is-bad');

                var message;
                if (perfect) {
                    message = 'Você acertou tudo. Selo de fã nº 1 conquistado — e ele já está no seu coração (e nesta página).';
                } else if (score >= 4) {
                    message = 'Muito bem! Você presta atenção na história dela. Dá para gabaritar na próxima.';
                } else {
                    message = 'O importante é que a Rafa continua incrível em qualquer resposta. Tenta de novo?';
                }

                feedbackEl.textContent = message;

                if (perfect) {
                    storeSet('rafa2001:fan', true);
                    var seal = document.createElement('span');
                    seal.className = 'fan-seal';
                    seal.textContent = 'FÃ Nº 1 ★';
                    feedbackEl.appendChild(seal);
                    confetti(window.innerWidth / 2, window.innerHeight * 0.35, 130);
                    window.setTimeout(function () {
                        confetti(window.innerWidth * 0.3, window.innerHeight * 0.28, 50);
                        confetti(window.innerWidth * 0.7, window.innerHeight * 0.28, 50);
                    }, 260);
                    toast('Selo de fã nº 1 desbloqueado.', 'lime', '🏆');
                }
            }
        }

        if (nextButton) {
            nextButton.addEventListener('click', function () {
                if (!answered) return;
                if (index === QUIZ.length - 1) {
                    finish();
                    return;
                }
                index++;
                renderQuestion();
            });
        }

        if (restartButton) {
            restartButton.addEventListener('click', function () {
                index = 0;
                score = 0;
                renderQuestion();
                card.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
            });
        }

        renderQuestion();
    })();

    /* ---------- Máquina de elogios ---------- */

    var COMPLIMENTS = [
        ['Bonita', 'como a luz da manhã', 'e o mundo fica melhor'],
        ['Inteligente', 'de um jeito que assusta', 'e ainda assim leve'],
        ['Doce', 'com quem chega perto', 'e forte com quem precisa'],
        ['Engraçada', 'sem nem tentar', 'e ninguém resiste'],
        ['Corajosa', 'do tamanho dos seus sonhos', 'e o mundo abre caminho'],
        ['Generosa', 'até quando ninguém vê', 'e isso muda tudo'],
        ['Fiel', 'a quem ela ama', 'e o amor retribui'],
        ['Curiosa', 'pelo mundo inteiro', 'e o mundo se abre pra ela'],
        ['Cativante', 'em qualquer lugar', 'e todos querem ficar'],
        ['Brilhante', 'como coisa rara', 'e ainda por cima humilde'],
        ['Inesquecível', 'de um jeito raro', 'e o coração guarda'],
        ['A mulher mais incrível', 'do mundo inteiro', 'e não é exagero']
    ];

    (function slotMachine() {
        var output = $('#slotOutput');
        var spinButton = $('#spinBtn');
        var copyButton = $('#copyCompliment');
        var reels = [$('#reel1'), $('#reel2'), $('#reel3')];
        var windowEl = $('.slot__window');

        if (!output || !spinButton || reels.some(function (reel) { return !reel; })) return;

        var spinning = false;

        function setReels(triple) {
            reels.forEach(function (reel, index) {
                reel.textContent = triple[index];
            });
        }

        function spin() {
            if (spinning) return;
            spinning = true;
            spinButton.disabled = true;
            output.textContent = 'Sorteando uma verdade sobre você...';
            if (windowEl) windowEl.classList.add('is-spinning');

            var ticker = window.setInterval(function () {
                setReels(pick(COMPLIMENTS));
                Sound.blip(320 + Math.random() * 240, 0.03, 'square', 0.012);
            }, 85);

            window.setTimeout(function () {
                window.clearInterval(ticker);
                if (windowEl) windowEl.classList.remove('is-spinning');

                var finalTriple = pick(COMPLIMENTS);
                setReels(finalTriple);
                output.textContent = finalTriple.join(' ') + '.';
                spinning = false;
                spinButton.disabled = false;

                confettiFrom(output, 22);
                Sound.blip(880, 0.12, 'sine', 0.045);
                window.setTimeout(function () {
                    Sound.blip(1174, 0.16, 'sine', 0.04);
                }, 110);
            }, 1350);
        }

        function copyText(value) {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(value).then(function () {
                    toast('Elogio copiado. Leve para onde quiser.', 'lime', '📋');
                }).catch(function () {
                    fallbackCopy(value);
                });
            } else {
                fallbackCopy(value);
            }
        }

        function fallbackCopy(value) {
            var area = document.createElement('textarea');
            area.value = value;
            area.setAttribute('readonly', '');
            area.style.position = 'fixed';
            area.style.opacity = '0';
            document.body.appendChild(area);
            area.select();
            var ok = false;
            try { ok = document.execCommand('copy'); } catch (error) {}
            document.body.removeChild(area);
            toast(ok ? 'Elogio copiado. Leve para onde quiser.' : 'Não deu para copiar automaticamente.', ok ? 'lime' : 'dark', ok ? '📋' : '⚠');
        }

        spinButton.addEventListener('click', spin);

        if (copyButton) {
            copyButton.addEventListener('click', function () {
                var value = output.textContent.trim();
                if (!value || value === 'Puxe a alavanca para gerar um elogio.' || value.indexOf('Sorteando') === 0) {
                    value = COMPLIMENTS[0].join(' ') + '.';
                }
                copyText(value);
            });
        }
    })();

    /* ---------- Mural de recados ---------- */

    var NOTES = [
        {
            author: 'Rômulo',
            role: 'Namorado',
            text: 'Genuinamente a mulher mais incrível do mundo, capaz de inspirar as pessoas ao redor dela com doçura e plenitude. A busca pela Mulher de Deus é uma busca diária e coletiva, mas torna-se mais fácil quando se olha pra ela.'
        },
        {
            author: 'Maria Pazzini',
            role: 'Amiga',
            text: 'Conheço a Rafa há pouco tempo, mas já sei que ela é uma pessoa incrível, que ilumina e deixa mais leve o ambiente onde está, sempre uma honra estar na presença dela!'
        },
        {
            author: 'Débora',
            role: 'Concunhada',
            text: 'A Rafa é uma pessoa única no mundo. Doce, querida e com uma presença que acolhe. Estar perto dela é confortável, gostoso e dá vontade de ficar. Uma pessoa genuinamente fácil de amar.'
        },
        {
            author: 'Ana Domingues',
            role: 'Amiga e líder de célula',
            text: 'Rafinha é uma das pessoas mais especiais que eu conheço, e olha que conheço quase a vida toda. Ela é alegre, doce e a personificação do Amar uns aos outros. Que privilégio é ser amiga dessa mulher maravilhosa e cheia da graça do Senhor, e caminhar com ela já há tantos anos! Tenho certeza de que não foi à toa que o Senhor colocou nela esse espírito curioso e aventureiro e esse amor tão grande pelas pessoas! Creio que há grandes e extraordinárias coisas preparadas para o seu futuro, Rafinha, e será uma alegria ver você viver todas elas!'
        },
        {
            author: 'Joyce',
            role: 'Prima',
            text: 'Não sei o que é viver sem ter a Rafa por perto, ela é a doçura da família, a personalidade, a risada e o carinho, tudo com ela é muito mais especial!'
        },
        {
            author: 'Jaqueline',
            role: 'Sogra',
            text: 'A Rafa é uma pessoa encantadora, que torna qualquer ambiente agradável, traz muita tranquilidade, paz, sempre tem assunto, é sempre muito alegre e tem uma risada muito engraçada.'
        },
        {
            author: 'Aléssio',
            role: 'Sogro',
            text: 'A Rafaela é uma boa menina, extremamente inteligente e que conquista qualquer espaço onde ela se faz presente.'
        },
        {
            author: 'Igor',
            role: 'Cunhado',
            text: 'Tê-la como cunhada é um privilégio: dona de um coração puro, exemplo de bondade e um altíssimo astral que ilumina todos ao redor.'
        },
        {
            author: 'Rafael',
            role: 'Sobrinho',
            text: 'A Rafa é uma pessoa muito simpática, ainda não conheço boa parte dela mas ela aparenta ser muito boa, gentil, bonita, legal e sempre foi uma boa pessoa pra mim.'
        },
        {
            author: 'Tia Janete',
            role: 'Tia',
            text: 'Sempre lembro da Rafa como minha sobrinha inteligente e engraçada!'
        },
        {
            author: 'Malala',
            role: 'Ativista e Nobel da Paz',
            text: 'Rafaela mostra como mulheres do mundo todo têm a capacidade de transformar o meio em que estão com pequenos gestos e grandes resultados.'
        },
        {
            author: 'Michelle Obama',
            role: 'Ex-Primeira-Dama dos EUA',
            text: 'A Rafa representa o que há de melhor nas jovens de hoje: determinação, empatia e um compromisso genuíno em fazer a diferença no mundo.'
        }
    ];

    var userNotes = storeGet('rafa2001:notes', []);
    if (!Array.isArray(userNotes)) userNotes = [];

    (function mural() {
        var grid = $('#notesGrid');
        var addButton = $('#addNoteBtn');
        if (!grid) return;

        function noteDate(timestamp) {
            try {
                return new Date(timestamp).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
            } catch (error) {
                return '';
            }
        }

        function render() {
            grid.innerHTML = '';

            userNotes.forEach(function (note) {
                var button = document.createElement('button');
                button.className = 'note note--mine';
                button.type = 'button';
                button.setAttribute('data-user-note', note.id);

                var pin = document.createElement('span');
                pin.className = 'note__pin';
                pin.setAttribute('aria-hidden', 'true');

                var meta = document.createElement('span');
                meta.className = 'note__meta';
                meta.textContent = (note.author || 'Visita especial') + ' · ' + noteDate(note.created) + ' · recado novo';

                var text = document.createElement('span');
                text.className = 'note__text';
                text.textContent = note.text;

                var more = document.createElement('span');
                more.className = 'note__more';
                more.textContent = 'ler inteiro →';

                button.appendChild(pin);
                button.appendChild(meta);
                button.appendChild(text);
                button.appendChild(more);
                grid.appendChild(button);
            });

            NOTES.forEach(function (note, index) {
                var button = document.createElement('button');
                button.className = 'note';
                button.type = 'button';
                button.setAttribute('data-note', String(index));

                var pin = document.createElement('span');
                pin.className = 'note__pin';
                pin.setAttribute('aria-hidden', 'true');

                var meta = document.createElement('span');
                meta.className = 'note__meta';
                meta.textContent = note.author + ' · ' + note.role;

                var text = document.createElement('span');
                text.className = 'note__text';
                text.textContent = note.text;

                var more = document.createElement('span');
                more.className = 'note__more';
                more.textContent = 'ler inteiro →';

                button.appendChild(pin);
                button.appendChild(meta);
                button.appendChild(text);
                button.appendChild(more);
                grid.appendChild(button);
            });
        }

        function openUserNote(id) {
            var note = userNotes.filter(function (item) { return String(item.id) === String(id); })[0];
            if (!note) return;

            openModal(modalTemplate(
                'Mural de recados · ' + noteDate(note.created),
                note.author || 'Visita especial',
                '<p class="modal__text">' + escapeHtml(note.text) + '</p>',
                '<button class="btn btn--ghost btn--small" type="button" data-delete-note="' + note.id + '">Apagar este recado</button>'
            ));
        }

        function escapeHtml(value) {
            return String(value)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;')
                .replace(/\n/g, '<br>');
        }

        function openForm() {
            openModal(modalTemplate(
                'Mural de recados',
                'Deixe o seu recado',
                '<form class="note-form" id="noteForm">' +
                    '<label class="note-form__label" for="noteAuthor">Seu nome</label>' +
                    '<input class="text-input" id="noteAuthor" type="text" maxlength="40" placeholder="Como você quer aparecer?" autocomplete="name">' +
                    '<label class="note-form__label" for="noteText">Seu recado</label>' +
                    '<textarea class="text-input note-form__area" id="noteText" maxlength="280" rows="4" required placeholder="Escreva algo que a Rafa vai gostar de ler..."></textarea>' +
                    '<p class="note-form__hint">O recado fica salvo neste navegador e aparece no mural.</p>' +
                    '<button class="btn btn--primary" type="submit">Colocar no mural</button>' +
                '</form>'
            ));

            var form = $('#noteForm', modalContent);
            if (!form) return;

            form.addEventListener('submit', function (event) {
                event.preventDefault();
                var authorInput = $('#noteAuthor', form);
                var textInput = $('#noteText', form);
                var text = textInput ? textInput.value.trim() : '';

                if (!text) {
                    if (textInput) textInput.focus();
                    toast('Escreva alguma coisa antes de enviar.', 'pink', '✎');
                    return;
                }

                var note = {
                    id: 'n' + Date.now(),
                    author: (authorInput && authorInput.value.trim()) || 'Visita especial',
                    text: text.slice(0, 280),
                    created: Date.now()
                };

                userNotes.unshift(note);
                storeSet('rafa2001:notes', userNotes);
                render();
                closeModal();
                toast('Recado colado no mural. Obrigado por deixar seu carinho.', 'lime', '📌');
                confetti(window.innerWidth / 2, window.innerHeight * 0.4, 46);
                Sound.blip(880, 0.12, 'sine', 0.04);
            });
        }

        grid.addEventListener('click', function (event) {
            var noteButton = event.target.closest('.note');
            if (!noteButton) return;

            var userNoteId = noteButton.getAttribute('data-user-note');
            if (userNoteId) {
                openUserNote(userNoteId);
                return;
            }

            var index = Number(noteButton.getAttribute('data-note'));
            var note = NOTES[index];
            if (!note) return;

            openModal(modalTemplate(
                'Recado do mural',
                note.author,
                '<p class="modal__text" style="font-family: var(--font-serif); font-size: 21px; line-height: 1.45;">' +
                    escapeHtml(note.text) +
                '</p>' +
                '<p class="modal__text" style="color: var(--muted); font-size: 12px; letter-spacing: .08em; text-transform: uppercase;">' +
                    escapeHtml(note.role) +
                '</p>'
            ));
            Sound.blip(600, 0.07, 'sine', 0.025);
        });

        if (addButton) {
            addButton.addEventListener('click', function () {
                openForm();
                Sound.blip(720, 0.08, 'triangle', 0.03);
            });
        }

        render();
        window.RAFA2001_RENDER_NOTES = render;
    })();

    /* ---------- Certificado, carta e impressão ---------- */

    (function certificate() {
        var openButton = $('#openLetter');
        var printButton = $('#printCertificate');

        if (openButton) {
            openButton.addEventListener('click', function () {
                var body =
                    '<div class="letter">' +
                        '<p class="letter__date">Curitiba, 24 de janeiro de 2027</p>' +
                        '<p>Rafa,</p>' +
                        '<p>se esta edição existisse só para dizer uma coisa, seria esta: você é a mulher mais incrível do mundo. Não pelo que você conquista, mas pelo jeito como você conquista — com doçura, com fé, com essa coragem que não faz barulho e mesmo assim move tudo.</p>' +
                        '<p>Eu tive a sorte de te encontrar em 2018 e, desde então, aprendi que amor bom é aquele que também é parceria. É rir junto, viajar junto, planejar junto e descobrir que a vida fica mais leve quando tem você por perto. Você me inspira a ser melhor sem nunca me pedir para ser outra pessoa.</p>' +
                        '<p>Vinte e seis anos. Uma infância em Curitiba, uma consagração, sete anos de farda, a UFPR, Portugal, a volta pra casa e uma formatura. E ainda assim a parte que eu mais gosto da sua história é a que ainda está por escrever — porque eu quero estar nela.</p>' +
                        '<p>Obrigado por ser abrigo, por ser aventura, por ser a pessoa que puxa assunto no elevador e faz o dia de alguém melhor sem nem perceber. Obrigado por escolher amar de um jeito que dá para ver.</p>' +
                        '<p>Que este novo ano te traga tudo o que você sonha — e um pouco do que você nem sabe que sonha ainda. Eu vou estar aqui, na plateia e no palco, torcendo e segurando a sua mão.</p>' +
                        '<p>Feliz aniversário, meu amor. A edição é limitada, mas o amor é faixa infinita.</p>' +
                        '<p class="letter__sign">~ Rômulo</p>' +
                        '<p class="letter__ps">P.S.: os sete — quer dizer, nove — disquetes escondidos são reais. Você achou todos?</p>' +
                    '</div>';

                openModal(modalTemplate('Carta guardada · 24.01.2027', 'Para a Rafa', body));
                Sound.blip(880, 0.12, 'sine', 0.04);
                window.setTimeout(function () {
                    Sound.blip(1174, 0.2, 'sine', 0.035);
                }, 120);
                confetti(window.innerWidth / 2, window.innerHeight * 0.3, 40);
            });
        }

        if (printButton) {
            printButton.addEventListener('click', function () {
                toast('Na janela de impressão, escolha “Salvar como PDF”.', 'dark', '🖨');
                window.setTimeout(function () {
                    window.print();
                }, 350);
            });
        }
    })();

    /* ---------- Disquetes escondidos ---------- */

    var FLOPPY_INFO = {
        capa: { name: 'Capa', secret: 'O CD da capa gira de verdade. A faixa secreta, no fim, é você.' },
        album: { name: 'Álbum', secret: 'O álbum completo libera uma Rafa holográfica que não existe em nenhum outro lugar do mundo.' },
        mixtape: { name: 'Fita da vida', secret: 'A fita tem lado B, e ele ainda está sendo gravado. Você escolhe as próximas faixas.' },
        raspadinha: { name: 'Raspadinhas', secret: 'Todo prêmio daqui é resgatável com o Rômulo. Sem prazo, sem letrinha miúda.' },
        photobooth: { name: 'Cabine de fotos', secret: 'A polaroid baixada é 900×1200. Dá para imprimir e colar na parede.' },
        quiz: { name: 'Quiz', secret: 'Quem acerta tudo ganha o selo de fã nº 1. E o coração também.' },
        gerador: { name: 'Máquina de elogios', secret: 'A máquina nunca repete a mesma combinação. Como você.' },
        mural: { name: 'Mural', secret: 'Todo recado do mural foi escrito por alguém que teve a sorte de te conhecer.' },
        carta: { name: 'Carta', secret: 'Tem uma carta guardada. É a única parte desta edição que não cabe em pixels.' }
    };

    var floppyButtons = $$('[data-floppy]');
    var foundFloppies = storeGet('rafa2001:floppies', []);
    if (!Array.isArray(foundFloppies)) foundFloppies = [];

    (function floppies() {
        if (!floppyButtons.length) return;

        var chip = $('#collectionChip');
        var countEl = $('#floppyCount');
        var totalEl = $('#floppyTotal');
        var total = floppyButtons.length;

        function isFound(id) {
            return foundFloppies.indexOf(id) !== -1;
        }

        function updateChip() {
            var count = foundFloppies.length;
            if (countEl) countEl.textContent = String(count);
            if (totalEl) totalEl.textContent = String(total);
            if (chip) {
                chip.setAttribute('aria-label', 'Disquetes encontrados: ' + count + ' de ' + total);
                chip.classList.toggle('is-complete', count === total);
            }

            floppyButtons.forEach(function (button) {
                var id = button.getAttribute('data-floppy');
                button.classList.toggle('is-found', isFound(id));
                button.setAttribute('aria-label', (isFound(id) ? 'Disquete encontrado: ' : 'Disquete escondido: ') + ((FLOPPY_INFO[id] || {}).name || id));
            });
        }

        function secretModal() {
            var list = floppyButtons.map(function (button) {
                var id = button.getAttribute('data-floppy');
                var info = FLOPPY_INFO[id] || { name: id, secret: '' };
                return '<li><strong>' + escapeBasic(info.name) + '</strong> — ' + escapeBasic(info.secret) + '</li>';
            }).join('');

            openModal(modalTemplate(
                'Coleção completa · ' + total + '/' + total,
                'Você achou todos os disquetes',
                '<div class="secret">' +
                    '<p class="secret__burst" aria-hidden="true">💾✨</p>' +
                    '<p class="modal__text">Sete, oito, nove — tanto faz. Você encontrou cada pedacinho escondido desta edição. Isso também é uma forma de conhecer alguém: reparar nos detalhes.</p>' +
                    '<ul class="secret__list" style="display:block; text-align:left;">' + list + '</ul>' +
                    '<p class="modal__text">Guarde esta página. Ela foi feita para ser revisitada — como tudo o que é seu.</p>' +
                    '<p class="modal__text" style="font-family: var(--font-serif); font-size: 24px; font-style: italic;">Com amor, Rômulo.</p>' +
                '</div>',
                '<button class="btn btn--primary btn--small" type="button" data-close>Voltar para a edição</button>'
            ));
            confetti(window.innerWidth / 2, window.innerHeight * 0.3, 160);
            window.setTimeout(function () {
                confetti(window.innerWidth * 0.25, window.innerHeight * 0.25, 50);
                confetti(window.innerWidth * 0.75, window.innerHeight * 0.25, 50);
            }, 240);
        }

        function escapeBasic(value) {
            return String(value)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;');
        }

        floppyButtons.forEach(function (button) {
            var id = button.getAttribute('data-floppy');
            if (isFound(id)) button.classList.add('is-found');

            button.addEventListener('click', function () {
                var info = FLOPPY_INFO[id] || { name: id, secret: 'Segredo guardado.' };

                if (isFound(id)) {
                    toast('Você já achou este. ' + info.secret, 'dark', '💾');
                    return;
                }

                foundFloppies.push(id);
                storeSet('rafa2001:floppies', foundFloppies);
                updateChip();
                button.classList.add('is-found');

                if (chip) {
                    chip.classList.remove('is-bump');
                    void chip.offsetWidth;
                    chip.classList.add('is-bump');
                }

                Sound.blip(1046, 0.12, 'sine', 0.045);
                confettiFrom(button, 26);
                toast('Disquete encontrado: ' + info.name + '. ' + info.secret, 'lime', '💾');

                if (foundFloppies.length === total) {
                    window.setTimeout(secretModal, 700);
                }
            });
        });

        if (chip) {
            chip.addEventListener('click', function () {
                var rows = floppyButtons.map(function (button) {
                    var id = button.getAttribute('data-floppy');
                    var info = FLOPPY_INFO[id] || { name: id, secret: '' };
                    var found = isFound(id);
                    return '<li>' + (found ? '✅' : '🔒') + ' <strong>' + escapeBasic(info.name) + '</strong>' +
                        (found ? ' — ' + escapeBasic(info.secret) : ' — ainda escondido nesta edição.') + '</li>';
                }).join('');

                openModal(modalTemplate(
                    'Sua coleção',
                    foundFloppies.length + ' de ' + total + ' disquetes',
                    '<p class="modal__text">Cada disquete guarda um detalhe desta edição. Clique nos ícones escondidos pelas seções para completar a coleção.</p>' +
                    '<ul class="secret__list" style="display:block; text-align:left;">' + rows + '</ul>',
                    foundFloppies.length === total
                        ? '<button class="btn btn--primary btn--small" type="button" data-open-secret>Rever a mensagem final</button>'
                        : ''
                ));

                var secretButton = $('[data-open-secret]', modalContent);
                if (secretButton) {
                    secretButton.addEventListener('click', secretModal);
                }
                Sound.blip(620, 0.07, 'sine', 0.025);
            });
        }

        updateChip();
    })();

    /* ---------- Modal: ações delegadas ---------- */

    if (modalContent) {
        modalContent.addEventListener('click', function (event) {
            if (event.target.closest('[data-close]')) {
                closeModal();
                return;
            }

            var deleteButton = event.target.closest('[data-delete-note]');
            if (deleteButton) {
                var id = deleteButton.getAttribute('data-delete-note');
                userNotes = userNotes.filter(function (note) { return String(note.id) !== String(id); });
                storeSet('rafa2001:notes', userNotes);
                closeModal();
                if (window.RAFA2001_RENDER_NOTES) window.RAFA2001_RENDER_NOTES();
                toast('Recado apagado.', 'dark', '🗑');
                return;
            }
        });
    }

    /* ---------- Player, gestos e navegação ---------- */

    (function player() {
        var volume = $('#volume');
        var muteButton = $('#muteBtn');
        var hint = $('#soundHint');
        var playerEl = $('#player');
        var cdButton = $('#cdButton');

        if (volume || muteButton) {
            Sound.initUi({
                volume: volume,
                muteBtn: muteButton,
                hint: hint,
                player: playerEl,
                cd: cdButton
            });
        }

        function unlockSound(event) {
            if (event && event.target && event.target.closest) {
                if (event.target.closest('#muteBtn, #volume, #cdButton')) return;
            }
            if (!Sound.isStarted() && !Sound.isMuted()) {
                Sound.start(false);
            }
        }

        document.addEventListener('pointerdown', unlockSound, { passive: true });
        document.addEventListener('keydown', unlockSound);

        $$('[data-sound-unlock]').forEach(function (button) {
            button.addEventListener('click', function () {
                Sound.start(true);
                toast('Rafa FM no ar. Aperte o play da vida.', 'pink', '💿');
                confettiFrom(button, 24);
            });
        });

        if (cdButton) {
            cdButton.addEventListener('click', function () {
                if (!Sound.isStarted() || Sound.isMuted()) {
                    Sound.start(true);
                    toast('Rafa FM ligada. O CD gira junto.', 'pink', '💿');
                } else {
                    Sound.setMuted(true);
                    toast('Rafa FM silenciada. O CD descansa.', 'dark', '🔇');
                }
            });
        }
    })();

    /* ---------- Voltar ao topo ---------- */

    (function backToTop() {
        var button = $('#backToTop');
        if (!button) return;
        button.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        });
    })();

    /* ---------- Toque final ---------- */

    if (storeGet('rafa2001:fan', false)) {
        /* Selo já conquistado em visitas anteriores: nada a anunciar, mas fica registrado. */
        document.body.setAttribute('data-fan', 'true');
    }

    window.setTimeout(function () {
        if (!Sound.isStarted()) {
            toast('Dica: o som da edição liga no primeiro toque. O volume fica no canto.', 'dark', '♪');
        }
    }, 4200);
})();
