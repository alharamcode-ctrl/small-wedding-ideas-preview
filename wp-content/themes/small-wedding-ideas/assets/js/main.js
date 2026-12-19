/**
 * Small Wedding Ideas: navigation, search drawer, back to top, copy link.
 * No dependencies, loaded with defer.
 */
(function () {
	'use strict';

	var body = document.body;

	function qs(selector, scope) {
		return (scope || document).querySelector(selector);
	}

	function qsa(selector, scope) {
		return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
	}

	/* Mobile navigation */
	var nav = qs('#swi-mobile-nav');
	var navToggle = qs('.swi-nav-toggle');
	var navClose = qs('.swi-mobile-nav__close');
	var overlay = qs('.swi-overlay');

	function openNav() {
		if (!nav) return;
		nav.classList.add('is-open');
		nav.setAttribute('aria-hidden', 'false');
		if (navToggle) navToggle.setAttribute('aria-expanded', 'true');
		if (overlay) {
			overlay.hidden = false;
			overlay.classList.add('is-visible');
		}
		body.style.overflow = 'hidden';
	}

	function closeNav() {
		if (!nav) return;
		nav.classList.remove('is-open');
		nav.setAttribute('aria-hidden', 'true');
		if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
		if (overlay) {
			overlay.classList.remove('is-visible');
			overlay.hidden = true;
		}
		body.style.overflow = '';
	}

	if (navToggle) navToggle.addEventListener('click', openNav);
	if (navClose) navClose.addEventListener('click', closeNav);
	if (overlay) overlay.addEventListener('click', closeNav);

	document.addEventListener('keydown', function (event) {
		if (event.key === 'Escape') {
			closeNav();
			closeSearch();
		}
	});

	/* Search drawer */
	var drawer = qs('#swi-search-drawer');
	var searchToggle = qs('.swi-search-toggle');
	var searchClose = qs('.swi-search-drawer__close');

	function openSearch() {
		if (!drawer) return;
		drawer.classList.add('is-open');
		drawer.setAttribute('aria-hidden', 'false');
		if (searchToggle) searchToggle.setAttribute('aria-expanded', 'true');
		var field = qs('input[type="search"]', drawer);
		if (field) field.focus();
	}

	function closeSearch() {
		if (!drawer) return;
		drawer.classList.remove('is-open');
		drawer.setAttribute('aria-hidden', 'true');
		if (searchToggle) searchToggle.setAttribute('aria-expanded', 'false');
	}

	if (searchToggle) searchToggle.addEventListener('click', openSearch);
	if (searchClose) searchClose.addEventListener('click', closeSearch);

	/* Sticky header state */
	var header = qs('.site-header');
	var lastScroll = 0;
	if (header) {
		window.addEventListener(
			'scroll',
			function () {
				var y = window.pageYOffset;
				if (y > 40) {
					header.classList.add('is-stuck');
				} else {
					header.classList.remove('is-stuck');
				}
				lastScroll = y;
			},
			{ passive: true }
		);
	}

	/* Back to top */
	var topButton = qs('.swi-top');
	if (topButton) {
		window.addEventListener(
			'scroll',
			function () {
				if (window.pageYOffset > 600) {
					topButton.classList.add('is-visible');
				} else {
					topButton.classList.remove('is-visible');
				}
			},
			{ passive: true }
		);
		topButton.addEventListener('click', function () {
			window.scrollTo({ top: 0, behavior: 'smooth' });
			topButton.blur();
		});

		/* Keep the button clear of the footer's bottom bar */
		var footerBottom = qs('.site-footer__bottom');
		if (footerBottom && 'IntersectionObserver' in window) {
			new IntersectionObserver(function (entries) {
				entries.forEach(function (entry) {
					topButton.classList.toggle('is-footer-visible', entry.isIntersecting);
				});
			}, { rootMargin: '0px 0px 0px 0px', threshold: 0 }).observe(footerBottom);
		}
	}

	/* Newsletter: post to the provider without leaving the page */
	qsa('[data-swi-newsletter]').forEach(function (form) {
		var state = form.querySelector('[data-swi-newsletter-state]');
		form.addEventListener('submit', function (event) {
			if (!window.fetch) {
				return;
			}
			event.preventDefault();
			if (state) {
				state.classList.remove('is-error');
				state.textContent = (window.swiSettings && window.swiSettings.newsletterSending) || 'Sending…';
			}
			var data = new FormData(form);
			fetch(form.action, { method: 'POST', mode: 'no-cors', body: data })
				.then(function () {
					if (state) {
						state.textContent =
							(window.swiSettings && window.swiSettings.newsletterDone) ||
							'Thank you — check your inbox to confirm.';
					}
					form.reset();
				})
				.catch(function () {
					if (state) {
						state.classList.add('is-error');
						state.textContent =
							(window.swiSettings && window.swiSettings.newsletterError) ||
							'That did not go through. Please try again.';
					}
				});
		});
	});

	/* Pinterest save button on article images */
	var pinIcon = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 20c.6-2 1-3.4 1.4-5.2-.5-1-.1-2.6.5-3.5.8-1.2 2.3-.9 2.4.5.1 1-.7 2.5-1 3.6-.3 1 .5 1.9 1.6 1.9 2 0 3.3-2.5 3.3-5 0-2.4-1.7-4.1-4.3-4.1-3 0-4.9 2.2-4.9 4.7 0 1 .3 1.8.8 2.3.2.2.2.3.1.6l-.3 1c-.1.4-.4.5-.7.3-1.3-.6-2-2.3-2-3.9C6.4 10 8.9 6.6 13.4 6.6c3.7 0 6.1 2.6 6.1 5.5 0 3.8-2.1 6.6-5.1 6.6-1 0-2-.6-2.3-1.2l-.6 2.3"/></svg>';
	var articleImages = qsa('.entry-content img, .entry-featured img');
	articleImages.forEach(function (img) {
		if (img.closest('.swi-pin-wrap') || img.width < 200) {
			return;
		}
		var src = img.currentSrc || img.src;
		if (!src) {
			return;
		}
		var wrap = document.createElement('span');
		wrap.className = 'swi-pin-wrap';
		img.parentNode.insertBefore(wrap, img);
		wrap.appendChild(img);

		var link = document.createElement('a');
		link.className = 'swi-pin';
		link.href =
			'https://pinterest.com/pin/create/button/?url=' +
			encodeURIComponent(window.location.href) +
			'&media=' +
			encodeURIComponent(src) +
			'&description=' +
			encodeURIComponent(document.title);
		link.target = '_blank';
		link.rel = 'noopener nofollow';
		link.innerHTML = pinIcon + '<span>Save</span>';
		wrap.appendChild(link);
	});

	/* Copy link */
	qsa('.swi-copy-link').forEach(function (button) {
		button.addEventListener('click', function () {
			var url = button.getAttribute('data-url');
			var label = qs('.swi-copy-link__text', button);
			var original = label ? label.textContent : '';

			function done() {
				if (!label) return;
				label.textContent = (window.swiSettings && window.swiSettings.copiedLabel) || 'Link copied';
				window.setTimeout(function () {
					label.textContent = original;
				}, 2200);
			}

			if (navigator.clipboard && navigator.clipboard.writeText) {
				navigator.clipboard.writeText(url).then(done);
			} else {
				var temp = document.createElement('textarea');
				temp.value = url;
				document.body.appendChild(temp);
				temp.select();
				try {
					document.execCommand('copy');
					done();
				} catch (error) {
					/* Silently ignore: the URL is still visible in the address bar. */
				}
				document.body.removeChild(temp);
			}
		});
	});
})();
