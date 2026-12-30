window.hljs?.highlightAll();

// Only add a tab stop when there is more code to scroll into view.
document.querySelectorAll('.blog-content pre > code').forEach((code, index) => {
    const block = code.parentElement;
    const observer = new ResizeObserver(() => {
        if (block.scrollWidth > block.clientWidth) {
            block.tabIndex = 0;
            block.setAttribute('role', 'region');
            block.setAttribute('aria-label', `Code example ${index + 1}`);
        } else {
            block.removeAttribute('tabindex');
            block.removeAttribute('role');
            block.removeAttribute('aria-label');
        }
    });

    observer.observe(block);
    observer.observe(code);
});
