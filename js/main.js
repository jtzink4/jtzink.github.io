// The menu and footer are written in each page's HTML (so they work without JavaScript).
// To add or rename a page, update the <header> and <footer> in every .html file.
document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
const btn = document.querySelector('.menu-btn'), navEl = document.getElementById('nav');
btn.onclick = () => btn.setAttribute('aria-expanded', navEl.classList.toggle('open'));
// dropdown: click/tap toggles it; clicking elsewhere or pressing Escape closes it
const subLis = [...document.querySelectorAll('.has-sub')];
const closeSubs = keep => subLis.forEach(li => { if (li !== keep) { li.classList.remove('open'); li.querySelector('.sub-btn').setAttribute('aria-expanded', 'false') } });
subLis.forEach((li, n) => {
    const b = li.querySelector('.sub-btn'), sub = li.querySelector('.sub');
    sub.id = sub.id || 'sub-' + n;
    b.setAttribute('aria-controls', sub.id);
    b.onclick = () => { closeSubs(li); b.setAttribute('aria-expanded', li.classList.toggle('open')) };
});
document.addEventListener('click', e => { if (!e.target.closest('.has-sub')) closeSubs() });
document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    // if focus was inside an open dropdown, put it back on that dropdown's button
    const inside = document.activeElement && document.activeElement.closest('.has-sub.open');
    closeSubs();
    if (inside) inside.querySelector('.sub-btn').focus();
});
// contact form (sends through Web3Forms; messages arrive at the email the access key was created with)
document.querySelectorAll('[data-contact]').forEach(el => {
    el.innerHTML = `<form><div class="row"><label>First name*<input name="first" autocomplete="given-name" required></label><label>Last name*<input name="last" autocomplete="family-name" required></label></div><label>Email*<input type="email" name="email" autocomplete="email" spellcheck="false" required pattern="[^@ ]+@[^@ ]+[.][^@ ]{2,}" title="Enter a full email address, like name@example.com"></label><label>Phone<input type="tel" name="phone" autocomplete="tel"></label><label>Message*<textarea name="message" required></textarea></label><input type="checkbox" name="botcheck" style="display:none" tabindex="-1" autocomplete="off"><button class="btn" type="submit">Send Message</button><p class="note" role="status"></p></form>`;
    const form = el.querySelector('form');
    const note = form.querySelector('.note');
    const sendBtn = form.querySelector('button');
    form.onsubmit = async e => {
        e.preventDefault();
        const data = new FormData(form);
        data.append('access_key', '390ecd6e-e0f1-49aa-a397-0c5cb83a3e70');
        data.append('subject', 'Website Message');
        data.append('from_name', 'JTZ Website');
        data.append('name', data.get('first') + ' ' + data.get('last'));
        sendBtn.disabled = true;
        note.textContent = 'Sending…';
        try {
            const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: data });
            const j = await r.json();
            if (j.success) {
                note.textContent = 'Message sent. Thank you!';
                form.reset();
            } else {
                note.textContent = 'Something went wrong. Please email me directly at jtzink@outlook.com.';
            }
        } catch (err) {
            note.textContent = 'Could not send. Please email me directly at jtzink@outlook.com.';
        }
        sendBtn.disabled = false;
    };
});
// reveal on scroll + fade in/out between pages
const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target) } }), { threshold: .15 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
requestAnimationFrame(() => document.body.classList.add('ready'));
addEventListener('pageshow', e => e.persisted && document.body.classList.add('ready'));
document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    // let the browser handle new-tab/new-window clicks, other sites, same-page anchors and downloads;
    // and skip the fade delay entirely when the visitor prefers reduced motion
    if (!a || a.target || a.hasAttribute('download') || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0
        || a.origin !== location.origin || a.pathname === location.pathname && a.hash
        || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    e.preventDefault(); document.body.classList.add('leaving'); setTimeout(() => location.href = a.href, 300)
});
document.querySelectorAll('.slides').forEach(box => {
    const imgs = [...box.querySelectorAll('img')], dots = box.querySelector('.dots');
    // auto-advances unless reduced motion is on; pauses while hovered or keyboard-focused
    let i = 0, t, paused = matchMedia('(prefers-reduced-motion:reduce)').matches;
    imgs.forEach((_, n) => { const b = document.createElement('button'); b.setAttribute('aria-label', 'Show photo ' + (n + 1)); b.onclick = () => { show(n); restart() }; dots.append(b) });
    const bs = [...dots.children];
    function show(n) { i = n; imgs.forEach((im, k) => im.classList.toggle('on', k === n)); bs.forEach((b, k) => b.classList.toggle('on', k === n)) }
    function stop() { clearInterval(t) }
    function restart() { stop(); if (!paused && !box.matches(':hover') && !box.querySelector(':focus-visible')) t = setInterval(() => show((i + 1) % imgs.length), 3500) }
    show(0); restart();
    box.onmouseenter = stop; box.onmouseleave = restart;
    box.addEventListener('focusin', () => setTimeout(restart));
    box.addEventListener('focusout', () => setTimeout(restart));
});