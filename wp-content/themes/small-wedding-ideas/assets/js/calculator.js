/**
 * Wedding budget calculator.
 *
 * Reads every number input inside .swi-calc, keeps a live total, a per-guest
 * figure and a percentage breakdown. No dependencies.
 */
(function () {
	'use strict';

	function formatMoney(value, currency) {
		try {
			return new Intl.NumberFormat(undefined, {
				style: 'currency',
				currency: currency,
				maximumFractionDigits: 0,
			}).format(value);
		} catch (error) {
			return Math.round(value).toLocaleString();
		}
	}

	function initCalculator(root) {
		var currency = root.getAttribute('data-currency') || 'USD';
		var guestInput = root.querySelector('input[name="swi_guests"]');
		var moneyInputs = Array.prototype.slice
			.call(root.querySelectorAll('.swi-calc__field:not(.swi-calc__field--guests) input'))
			.filter(function (input) {
				return input.type === 'number';
			});
		var totalEl = root.querySelector('[data-swi-total]');
		var perGuestEl = root.querySelector('[data-swi-perguest]');
		var breakdownEl = root.querySelector('[data-swi-breakdown]');
		var resetButton = root.querySelector('[data-swi-reset]');
		var startValues = moneyInputs.map(function (input) {
			return input.value;
		});
		var startGuests = guestInput ? guestInput.value : '';

		function labelFor(input) {
			var field = input.closest('.swi-calc__field');
			var span = field ? field.querySelector('span') : null;
			return span ? span.textContent.trim() : input.name;
		}

		function render() {
			var guests = guestInput ? Math.max(1, parseInt(guestInput.value, 10) || 0) : 0;
			var rows = moneyInputs.map(function (input) {
				return {
					label: labelFor(input),
					value: Math.max(0, parseFloat(input.value) || 0),
				};
			});
			var total = rows.reduce(function (sum, row) {
				return sum + row.value;
			}, 0);

			if (totalEl) {
				totalEl.textContent = formatMoney(total, currency);
			}
			if (perGuestEl) {
				perGuestEl.textContent = guests > 0 ? formatMoney(total / guests, currency) : '—';
			}
			if (breakdownEl) {
				breakdownEl.textContent = '';
				rows
					.slice()
					.sort(function (a, b) {
						return b.value - a.value;
					})
					.forEach(function (row) {
						if (row.value <= 0) {
							return;
						}
						var share = total > 0 ? Math.round((row.value / total) * 100) : 0;
						var li = document.createElement('li');

						var label = document.createElement('span');
						label.className = 'swi-calc__row-label';
						label.textContent = row.label;

						var amount = document.createElement('span');
						amount.className = 'swi-calc__row-amount';
						amount.textContent = formatMoney(row.value, currency) + ' · ' + share + '%';

						var bar = document.createElement('span');
						bar.className = 'swi-calc__bar';
						var fill = document.createElement('span');
						fill.className = 'swi-calc__bar-fill';
						fill.style.width = share + '%';
						bar.appendChild(fill);

						li.appendChild(label);
						li.appendChild(amount);
						li.appendChild(bar);
						breakdownEl.appendChild(li);
					});
			}
		}

		root.addEventListener('input', function (event) {
			if (event.target.matches('input[type="number"]')) {
				render();
			}
		});

		if (resetButton) {
			resetButton.addEventListener('click', function () {
				moneyInputs.forEach(function (input, index) {
					input.value = startValues[index];
				});
				if (guestInput) {
					guestInput.value = startGuests;
				}
				render();
			});
		}

		render();
	}

	function boot() {
		Array.prototype.slice.call(document.querySelectorAll('.swi-calc')).forEach(initCalculator);
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', boot);
	} else {
		boot();
	}
})();
