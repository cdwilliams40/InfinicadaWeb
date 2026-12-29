/*
 * Loaded in <head> without defer so the saved theme is in place before the
 * first paint. The choice stays in this browser's localStorage.
 */
(() => {
    const THEMES = ['slate', 'olive', 'navy'];
    const MODES = ['dark', 'light', 'system'];
    const root = document.documentElement;
    const systemLight = window.matchMedia('(prefers-color-scheme: light)');

    const read = (key, allowed) => {
        try {
            const value = localStorage.getItem(key);
            return allowed.includes(value) ? value : allowed[0];
        } catch (e) {
            return allowed[0];
        }
    };
    const save = (key, value) => {
        try { localStorage.setItem(key, value); } catch (e) { /* storage is off: applies to this page only */ }
    };

    // The app's own defaults: slate and sand, dark.
    let theme = read('theme', THEMES);
    let mode = read('mode', MODES);

    const apply = () => {
        root.dataset.theme = theme;
        root.dataset.mode = mode === 'system' ? (systemLight.matches ? 'light' : 'dark') : mode;
    };
    apply();
    systemLight.addEventListener('change', apply);
    root.classList.replace('no-js', 'js');

    document.addEventListener('DOMContentLoaded', () => {
        document.querySelectorAll('input[name="theme"], input[name="mode"]').forEach(input => {
            input.checked = input.value === (input.name === 'theme' ? theme : mode);
            input.addEventListener('change', () => {
                if (input.name === 'theme') theme = input.value; else mode = input.value;
                save(input.name, input.value);
                apply();
            });
        });

        const menuBtn = document.querySelector('.menu-btn');
        const links = document.querySelector('.nav-links');
        const setMenu = open => {
            links.classList.toggle('open', open);
            menuBtn.setAttribute('aria-expanded', String(open));
        };
        menuBtn.addEventListener('click', () => setMenu(!links.classList.contains('open')));
        links.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });

        document.querySelectorAll('.copy-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                const code = btn.parentElement.querySelector('code');
                try {
                    await navigator.clipboard.writeText(code.textContent);
                    btn.textContent = 'Copied';
                } catch (e) {
                    getSelection().selectAllChildren(code);
                    btn.textContent = 'Selected';
                }
                setTimeout(() => { btn.textContent = 'Copy'; }, 1600);
            });
        });
    });
})();
