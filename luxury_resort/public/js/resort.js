(function () {
	'use strict';

	// Loader: hide after 1.5s (overridden by hero video logic on homepage when video is present)
	setTimeout(function () {
		document.body.classList.add('loaded');
	}, 1500);

	// ════════════════════════════════════════════
	// HERO VIDEO — autoplay, visibility, scroll pause
	// ════════════════════════════════════════════
	(function () {
		var heroVideo = document.getElementById('heroVideo');
		var heroSection = document.querySelector('.hero-section');
		var loader = document.querySelector('.resort-loader');
		var heroWrapper = document.querySelector('.hero-video-wrapper');
		var FALLBACK_IMG = "url('https://images.pexels.com/photos/975771/pexels-photo-975771.jpeg?w=1920&auto=compress')";
		function showFallback() {
			if (heroVideo) heroVideo.style.display = 'none';
			if (heroWrapper) {
				heroWrapper.style.backgroundImage = FALLBACK_IMG;
				heroWrapper.style.backgroundSize = 'cover';
				heroWrapper.style.backgroundPosition = 'center';
			}
		}
		function hideLoader() {
			if (loader) {
				loader.classList.add('fade-out');
				setTimeout(function () { loader.style.display = 'none'; }, 600);
			}
		}
		if (heroVideo) {
			heroVideo.muted = true;
			var playPromise = heroVideo.play();
			if (playPromise !== undefined) {
				playPromise.catch(function () { heroVideo.style.display = 'none'; });
			}
			heroVideo.addEventListener('canplaythrough', hideLoader, { once: true });
			heroVideo.addEventListener('error', showFallback);
			setTimeout(hideLoader, 3000);
			document.addEventListener('visibilitychange', function () {
				if (document.hidden) heroVideo.pause();
				else heroVideo.play().catch(function () {});
			});
			if (heroSection) {
				var heroObs = new IntersectionObserver(function (entries) {
					entries[0].isIntersecting ? heroVideo.play().catch(function () {}) : heroVideo.pause();
				}, { threshold: 0.1 });
				heroObs.observe(heroSection);
			}
		} else {
			setTimeout(hideLoader, 1500);
		}
	})();

	// Custom cursor (desktop only)
	var cursor = document.getElementById('resort-cursor');
	if (cursor && window.matchMedia('(hover: hover)').matches) {
		var pos = { x: 0, y: 0 };
		document.addEventListener('mousemove', function (e) {
			pos.x = e.clientX;
			pos.y = e.clientY;
		});
		function tick() {
			cursor.style.left = pos.x + 'px';
			cursor.style.top = pos.y + 'px';
			requestAnimationFrame(tick);
		}
		tick();
		document.querySelectorAll('a, button').forEach(function (el) {
			el.addEventListener('mouseenter', function () { cursor.classList.add('hover'); });
			el.addEventListener('mouseleave', function () { cursor.classList.remove('hover'); });
		});
	} else if (cursor) {
		cursor.style.display = 'none';
	}

	// Navbar scroll: gradient when at top -> solid dark after 60px
	var navbar = document.querySelector('.navbar') || document.getElementById('resort-navbar');
	if (navbar) {
		function updateNavbar() {
			navbar.classList.toggle('scrolled', window.scrollY > 60);
		}
		window.addEventListener('scroll', updateNavbar, { passive: true });
		updateNavbar();
	}

	// Mobile menu (hamburger)
	var toggle = document.querySelector('.resort-navbar-toggle');
	var overlay = document.querySelector('.resort-navbar-overlay');
	if (toggle && overlay) {
		toggle.addEventListener('click', function () {
			var open = overlay.classList.toggle('open');
			toggle.classList.toggle('open', open);
			toggle.setAttribute('aria-expanded', open);
			document.body.classList.toggle('menu-open', open);
		});
		overlay.querySelectorAll('a').forEach(function (a) {
			a.addEventListener('click', function () {
				overlay.classList.remove('open');
				toggle.classList.remove('open');
				toggle.setAttribute('aria-expanded', 'false');
				document.body.classList.remove('menu-open');
			});
		});
		document.addEventListener('keydown', function (e) {
			if (e.key === 'Escape' && overlay.classList.contains('open')) {
				overlay.classList.remove('open');
				toggle.classList.remove('open');
				toggle.setAttribute('aria-expanded', 'false');
				document.body.classList.remove('menu-open');
			}
		});
	}

	// iOS 100vh fix — set --vh for height: calc(var(--vh, 1vh) * 100)
	function setVH() {
		var vh = window.innerHeight * 0.01;
		document.documentElement.style.setProperty('--vh', vh + 'px');
	}
	setVH();
	window.addEventListener('resize', setVH);
	window.addEventListener('orientationchange', function () {
		setTimeout(setVH, 200);
	});

	// Disable GSAP scroll animations on small screens (performance)
	if (window.matchMedia('(max-width: 480px)').matches && typeof gsap !== 'undefined') {
		try { gsap.globalTimeline.pause(); } catch (err) {}
	}

	// ════════════════════════════════════════
	// COUNTER ANIMATION
	// Targets [data-target] inside .intro-section
	// ════════════════════════════════════════
	(function () {
		function easeOutCubic(t) {
			return 1 - Math.pow(1 - t, 3);
		}

		function animateCounter(el, target, suffix, duration) {
			var startTime = null;

			function step(timestamp) {
				if (!startTime) startTime = timestamp;
				var progress = Math.min((timestamp - startTime) / duration, 1);
				var value = Math.floor(easeOutCubic(progress) * target);
				el.textContent = value + suffix;
				if (progress < 1) {
					requestAnimationFrame(step);
				} else {
					el.textContent = target + suffix;
				}
			}
			requestAnimationFrame(step);
		}

		var counterEls = document.querySelectorAll('[data-target]');

		if (counterEls.length === 0) return;

		var hasAnimated = false;
		var observer = new IntersectionObserver(function (entries) {
			entries.forEach(function (entry) {
				if (entry.isIntersecting && !hasAnimated) {
					hasAnimated = true;
					counterEls.forEach(function (el) {
						var target = parseInt(el.getAttribute('data-target'), 10);
						var suffix = el.getAttribute('data-suffix') || '';
						animateCounter(el, target, suffix, 2200);
					});
					observer.disconnect();
				}
			});
		}, { threshold: 0.2 });

		var counterSection = counterEls[0].closest('section') || counterEls[0].parentElement;
		if (counterSection) {
			observer.observe(counterSection);
		}
	})();

	// GSAP ScrollTrigger: fade-up sections
	if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
		gsap.registerPlugin(ScrollTrigger);
		gsap.utils.toArray('.resort-section-title, .resort-intro-quote, .resort-room-card, .resort-experience-block, .resort-counter-item').forEach(function (el) {
			gsap.from(el, {
				scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none none' },
				y: 40,
				opacity: 0,
				duration: 0.7,
				ease: 'power2.out'
			});
		});
	}

	// Testimonial carousel
	var carousel = document.getElementById('resort-testimonial-carousel');
	var dotsContainer = document.getElementById('resort-testimonial-dots');
	if (carousel && dotsContainer) {
		var slides = carousel.querySelectorAll('.resort-testimonial');
		var current = 0;
		slides.forEach(function (_, i) {
			var btn = document.createElement('button');
			btn.type = 'button';
			btn.setAttribute('aria-label', 'Go to testimonial ' + (i + 1));
			if (i === 0) btn.classList.add('active');
			btn.addEventListener('click', function () {
				current = i;
				slides.forEach(function (s, j) {
					s.classList.toggle('active', j === current);
				});
				dotsContainer.querySelectorAll('button').forEach(function (b, j) {
					b.classList.toggle('active', j === current);
				});
			});
			dotsContainer.appendChild(btn);
		});
		setInterval(function () {
			current = (current + 1) % slides.length;
			slides.forEach(function (s, j) {
				s.classList.toggle('active', j === current);
			});
			dotsContainer.querySelectorAll('button').forEach(function (b, j) {
				b.classList.toggle('active', j === current);
			});
		}, 5000);
	}

	// Room filter tabs
	var roomTabs = document.getElementById('resort-room-tabs');
	var roomGrid = document.getElementById('resort-rooms-grid');
	if (roomTabs && roomGrid) {
		var cards = roomGrid.querySelectorAll('.resort-room-card-detail');
		roomTabs.querySelectorAll('.resort-tab').forEach(function (tab) {
			tab.addEventListener('click', function () {
				roomTabs.querySelectorAll('.resort-tab').forEach(function (t) { t.classList.remove('active'); });
				tab.classList.add('active');
				var cat = tab.getAttribute('data-category');
				cards.forEach(function (card) {
					var cardCat = card.getAttribute('data-category');
					card.classList.toggle('hidden', cat !== 'all' && cardCat !== cat);
				});
			});
		});
	}

	// Room expand (inline panel)
	document.querySelectorAll('.resort-room-expand-btn').forEach(function (btn) {
		btn.addEventListener('click', function () {
			window.location.href = '/resort/booking';
		});
	});

	// Accordion (spa page)
	document.querySelectorAll('.resort-accordion-head').forEach(function (head) {
		head.addEventListener('click', function () {
			var item = head.closest('.resort-accordion-item');
			var body = item.querySelector('.resort-accordion-body');
			var isOpen = body.classList.contains('open');
			document.querySelectorAll('.resort-accordion-body').forEach(function (b) { b.classList.remove('open'); });
			document.querySelectorAll('.resort-accordion-item').forEach(function (i) { i.classList.remove('open'); });
			if (!isOpen) {
				body.classList.add('open');
				item.classList.add('open');
				head.setAttribute('aria-expanded', 'true');
			} else {
				head.setAttribute('aria-expanded', 'false');
			}
		});
	});

	// Gallery filter + lightbox
	var galleryTabs = document.getElementById('resort-gallery-tabs');
	var gallery = document.getElementById('resort-gallery');
	if (galleryTabs && gallery) {
		var items = gallery.querySelectorAll('.resort-gallery-item');
		galleryTabs.querySelectorAll('.resort-tab').forEach(function (tab) {
			tab.addEventListener('click', function () {
				galleryTabs.querySelectorAll('.resort-tab').forEach(function (t) { t.classList.remove('active'); });
				tab.classList.add('active');
				var cat = tab.getAttribute('data-category');
				items.forEach(function (item) {
					item.classList.toggle('hidden', cat !== 'all' && item.getAttribute('data-category') !== cat);
				});
			});
		});
	}
	var lightbox = document.getElementById('resort-lightbox');
	if (lightbox) {
		var lbImg = lightbox.querySelector('.resort-lightbox-content img');
		var lbCaption = lightbox.querySelector('.resort-lightbox-caption');
		var visibleItems = [];
		function openLightbox(index) {
			var list = (gallery && gallery.querySelectorAll) ? gallery.querySelectorAll('.resort-gallery-item:not(.hidden)') : [];
			visibleItems = list.length ? Array.from(list) : (gallery ? Array.from(gallery.querySelectorAll('.resort-gallery-item')) : []);
			var item = visibleItems[index];
			if (!item) return;
			var img = item.querySelector('img');
			lbImg.src = img.src.replace(/w=\d+/, 'w=1200');
			lbImg.alt = img.alt;
			lbCaption.textContent = img.getAttribute('data-caption') || '';
			lightbox.classList.add('open');
			lightbox.setAttribute('aria-hidden', 'false');
			lightbox.dataset.currentIndex = String(index);
		}
		function closeLightbox() {
			lightbox.classList.remove('open');
			lightbox.setAttribute('aria-hidden', 'true');
		}
		gallery && gallery.addEventListener('click', function (e) {
			var item = e.target.closest('.resort-gallery-item');
			if (!item || item.classList.contains('hidden')) return;
			var list = gallery.querySelectorAll('.resort-gallery-item:not(.hidden)');
			var idx = Array.from(list).indexOf(item);
			if (idx !== -1) openLightbox(idx);
		});
		lightbox.querySelector('.resort-lightbox-close').addEventListener('click', closeLightbox);
		lightbox.querySelector('.resort-lightbox-prev').addEventListener('click', function () {
			var i = parseInt(lightbox.dataset.currentIndex || 0, 10);
			openLightbox(i <= 0 ? visibleItems.length - 1 : i - 1);
		});
		lightbox.querySelector('.resort-lightbox-next').addEventListener('click', function () {
			var i = parseInt(lightbox.dataset.currentIndex || 0, 10);
			openLightbox((i + 1) % visibleItems.length);
		});
		lightbox.addEventListener('click', function (e) {
			if (e.target === lightbox) closeLightbox();
		});
		document.addEventListener('keydown', function (e) {
			if (e.key === 'Escape') closeLightbox();
		});
	}

	// Booking: multi-step + summary + submit
	var bookingForm = document.getElementById('resort-booking-form');
	var summaryPanel = document.getElementById('resort-booking-summary-panel');
	var summaryRoom = document.getElementById('resort-summary-room');
	var summaryDates = document.getElementById('resort-summary-dates');
	var summaryRate = document.getElementById('resort-summary-rate');
	var summaryTotal = document.getElementById('resort-summary-total');
	var summaryNightsEl = document.getElementById('resort-summary-nights');
	var summaryImage = document.getElementById('resort-summary-image');
	var successDiv = document.getElementById('resort-booking-success');
	var refEl = document.getElementById('resort-booking-ref');

	function parseDate(str) {
		if (!str) return null;
		var parts = str.split('-');
		return parts.length === 3 ? new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10)) : null;
	}
	function nights(checkIn, checkOut) {
		var a = parseDate(checkIn), b = parseDate(checkOut);
		if (!a || !b) return 0;
		return Math.round((b - a) / (24 * 60 * 60 * 1000));
	}
	function updateSummary() {
		var checkIn = document.getElementById('checkin') && document.getElementById('checkin').value;
		var checkOut = document.getElementById('checkout') && document.getElementById('checkout').value;
		var roomRadio = bookingForm && bookingForm.querySelector('input[name="room_type"]:checked');
		var rate = roomRadio ? parseInt(roomRadio.getAttribute('data-rate') || 0, 10) : 0;
		var n = nights(checkIn, checkOut);
		var subtotal = n * rate;
		var tax = Math.round(subtotal * 0.18);
		var total = subtotal + tax + 500;

		if (summaryRoom && roomRadio) summaryRoom.textContent = roomRadio.value;
		if (summaryDates && checkIn && checkOut) summaryDates.textContent = checkIn + ' – ' + checkOut;
		if (summaryNightsEl) summaryNightsEl.textContent = n ? n + ' night(s)' : '—';
		if (summaryRate) summaryRate.textContent = rate ? '₹ ' + rate.toLocaleString('en-IN') + ' / night' : '—';
		if (summaryTotal) summaryTotal.textContent = total ? '₹ ' + total.toLocaleString('en-IN') + ' (incl. taxes & fee)' : '—';
		if (summaryImage && roomRadio) {
			var img = summaryImage.querySelector('img');
			if (img && roomRadio.value.indexOf('Garden') !== -1) img.src = 'https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?w=400&auto=compress';
			else if (img && roomRadio.value.indexOf('Clifftop') !== -1) img.src = 'https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg?w=400&auto=compress';
			else if (img && roomRadio.value.indexOf('Presidential') !== -1) img.src = 'https://images.pexels.com/photos/1579253/pexels-photo-1579253.jpeg?w=400&auto=compress';
		}
	}
	function showStep(stepNum) {
		bookingForm.querySelectorAll('.resort-booking-step').forEach(function (s) {
			s.classList.toggle('active', parseInt(s.getAttribute('data-step'), 10) === stepNum);
		});
		if (stepNum === 3) {
			var checkIn = document.getElementById('checkin').value;
			var checkOut = document.getElementById('checkout').value;
			var roomRadio = bookingForm.querySelector('input[name="room_type"]:checked');
			var rate = roomRadio ? parseInt(roomRadio.getAttribute('data-rate'), 10) : 0;
			var n = nights(checkIn, checkOut);
			var subtotal = n * rate;
			var tax = Math.round(subtotal * 0.18);
			var total = subtotal + tax + 500;
			var inline = document.getElementById('resort-booking-summary-inline');
			if (inline) inline.innerHTML = 'Dates: ' + checkIn + ' – ' + checkOut + '<br/>Nights: ' + n + '<br/>Room: ' + (roomRadio ? roomRadio.value : '') + '<br/>Total: ₹ ' + total.toLocaleString('en-IN');
		}
	}
	if (bookingForm) {
		bookingForm.querySelectorAll('input, select').forEach(function (el) {
			el.addEventListener('change', updateSummary);
			el.addEventListener('input', updateSummary);
		});
		bookingForm.querySelectorAll('.resort-booking-next').forEach(function (btn) {
			btn.addEventListener('click', function () {
				var current = bookingForm.querySelector('.resort-booking-step.active');
				var step = current ? parseInt(current.getAttribute('data-step'), 10) : 1;
				showStep(step + 1);
			});
		});
		bookingForm.querySelectorAll('.resort-booking-back').forEach(function (btn) {
			btn.addEventListener('click', function () {
				var current = bookingForm.querySelector('.resort-booking-step.active');
				var step = current ? parseInt(current.getAttribute('data-step'), 10) : 1;
				showStep(step - 1);
			});
		});
		bookingForm.addEventListener('submit', function (e) {
			e.preventDefault();
			var step3 = bookingForm.querySelector('.resort-booking-step[data-step="3"]');
			var formData = {};
			bookingForm.querySelectorAll('input, select, textarea').forEach(function (el) {
				if (el.name && el.type !== 'radio' && el.type !== 'checkbox') formData[el.name] = el.value;
				if (el.name && el.type === 'radio' && el.checked) formData[el.name] = el.value;
				if (el.name && el.type === 'checkbox') formData[el.name] = el.checked ? el.value : null;
			});
			var specialOccasion = [];
			bookingForm.querySelectorAll('input[name="special_occasion"]:checked').forEach(function (c) { specialOccasion.push(c.value); });
			formData.special_occasion = specialOccasion.length ? specialOccasion.join(', ') : null;

			if (typeof frappe !== 'undefined' && frappe.call) {
				frappe.call({
					method: 'luxury_resort.luxury_resort.www.booking.submit_reservation',
					args: formData,
					callback: function (r) {
						if (r.message && r.message.success) {
							bookingForm.style.display = 'none';
							if (successDiv) {
								successDiv.style.display = 'block';
								if (refEl) refEl.textContent = r.message.reference || 'VDR-2026-XXXXX';
							}
						} else {
							alert(r.message && r.message.error ? r.message.error : 'Something went wrong. Please try again.');
						}
					},
					error: function () {
						// Demo fallback when not in ERPNext
						bookingForm.style.display = 'none';
						if (successDiv) {
							successDiv.style.display = 'block';
							if (refEl) refEl.textContent = 'VDR-2026-' + Math.random().toString(36).slice(2, 7).toUpperCase();
						}
					}
				});
			} else {
				bookingForm.style.display = 'none';
				if (successDiv) {
					successDiv.style.display = 'block';
					if (refEl) refEl.textContent = 'VDR-2026-' + Math.random().toString(36).slice(2, 7).toUpperCase();
				}
			}
		});
	}
	updateSummary();

	// Card flip on CVV focus
	var cardFlipWrap = document.getElementById('resort-card-flip-wrap');
	var cardCvv = document.getElementById('resort-card-cvv');
	if (cardFlipWrap && cardCvv) {
		cardCvv.addEventListener('focus', function () { cardFlipWrap.classList.add('flipped'); });
		cardCvv.addEventListener('blur', function () { cardFlipWrap.classList.remove('flipped'); });
	}
	// Show/hide card form by payment method
	var paymentMethod = document.getElementById('payment_method');
	var cardForm = document.getElementById('resort-card-form');
	if (paymentMethod && cardForm) {
		function toggleCardForm() {
			cardForm.style.display = paymentMethod.value === 'card' ? 'block' : 'none';
		}
		paymentMethod.addEventListener('change', toggleCardForm);
		toggleCardForm();
	}
})();
