(() => {
    const storageKey = 'theme-preference';
    const themeColors = {
        light: '#F7F7F5',
        dark: '#111111'
    };
    const darkMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const getStoredTheme = () => {
        try {
            const storedTheme = window.localStorage.getItem(storageKey);
            return storedTheme === 'light' || storedTheme === 'dark' ? storedTheme : null;
        } catch {
            return null;
        }
    };

    const getSystemTheme = () => darkMediaQuery.matches ? 'dark' : 'light';

    const getResolvedTheme = () => getStoredTheme() ?? getSystemTheme();

    const updateThemeMeta = (theme) => {
        const themeColorMeta = document.getElementById('theme-color-meta');
        if (themeColorMeta) {
            themeColorMeta.setAttribute('content', themeColors[theme]);
        }
    };

    const updateHighlightTheme = (theme) => {
        const lightThemeLink = document.getElementById('hljs-light-theme');
        const darkThemeLink = document.getElementById('hljs-dark-theme');

        if (lightThemeLink) {
            lightThemeLink.setAttribute('media', theme === 'light' ? 'all' : 'not all');
        }

        if (darkThemeLink) {
            darkThemeLink.setAttribute('media', theme === 'dark' ? 'all' : 'not all');
        }
    };

    const updateToggleLabels = (theme) => {
        const nextTheme = theme === 'dark' ? 'light' : 'dark';

        document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
            button.setAttribute('aria-label', `Switch to ${nextTheme} theme`);
            button.setAttribute('title', `Switch to ${nextTheme} theme`);
        });
    };

    const updateGiscusTheme = (theme) => {
        const giscusFrame = document.querySelector('iframe.giscus-frame');
        if (!giscusFrame?.contentWindow) {
            return;
        }

        giscusFrame.contentWindow.postMessage(
            {
                giscus: {
                    setConfig: {
                        theme: theme === 'dark' ? 'dark_dimmed' : 'light'
                    }
                }
            },
            'https://giscus.app'
        );
    };

    const applyTheme = () => {
        const root = document.documentElement;
        const storedTheme = getStoredTheme();
        const resolvedTheme = storedTheme ?? getSystemTheme();

        if (storedTheme) {
            root.dataset.theme = storedTheme;
        } else {
            root.removeAttribute('data-theme');
        }

        root.dataset.themeResolved = resolvedTheme;

        updateThemeMeta(resolvedTheme);
        updateHighlightTheme(resolvedTheme);
        updateToggleLabels(resolvedTheme);
        window.requestAnimationFrame(() => updateGiscusTheme(resolvedTheme));

        return resolvedTheme;
    };

    const toggleTheme = () => {
        const nextTheme = getResolvedTheme() === 'dark' ? 'light' : 'dark';

        try {
            window.localStorage.setItem(storageKey, nextTheme);
        } catch {
            return applyTheme();
        }

        return applyTheme();
    };

    const clearThemePreference = () => {
        try {
            window.localStorage.removeItem(storageKey);
        } catch {
        }

        return applyTheme();
    };

    window.themeController = {
        applyTheme,
        toggleTheme,
        clearThemePreference
    };

    applyTheme();

    if (typeof darkMediaQuery.addEventListener === 'function') {
        darkMediaQuery.addEventListener('change', () => {
            if (!getStoredTheme()) {
                applyTheme();
            }
        });
    } else if (typeof darkMediaQuery.addListener === 'function') {
        darkMediaQuery.addListener(() => {
            if (!getStoredTheme()) {
                applyTheme();
            }
        });
    }

    document.addEventListener('click', (event) => {
        const toggleButton = event.target.closest('[data-theme-toggle]');

        if (!toggleButton) {
            return;
        }

        event.preventDefault();
        toggleTheme();
    });

    // The comments iframe may finish loading after the initial theme update.
    document.addEventListener('load', (event) => {
        if (event.target instanceof HTMLIFrameElement && event.target.matches('.giscus-frame')) {
            updateGiscusTheme(getResolvedTheme());
        }
    }, true);

    document.addEventListener('DOMContentLoaded', () => applyTheme());
    window.addEventListener('pageshow', () => applyTheme());
})();
