/**
 * Tiered Cart Upsell
 * Standalone Shopify AJAX cart bundle builder.
 *
 * Reward milestones are visual indicators.
 * Configure actual discounts separately in Shopify.
 */

(() => {
  'use strict';

  const initialized = new WeakSet();

  function initializeUpsell(root) {
    if (initialized.has(root)) return;
    initialized.add(root);

    const form = root.querySelector('[data-ctu-form]');
    const variantSelect = root.querySelector('[data-ctu-variant]');
    const submitButton = root.querySelector('[data-ctu-submit]');
    const status = root.querySelector('[data-ctu-status]');
    const counter = root.querySelector('[data-ctu-count]');
    const progress = root.querySelector('[data-ctu-progress]');
    const nextReward = root.querySelector('[data-ctu-next]');
    const steps = Array.from(root.querySelectorAll('[data-ctu-step]'));

    const maxItems = Math.max(1, Number(root.dataset.ctuMax) || 10);

    const rewards = [...new Set(
      (root.dataset.ctuRewards || '')
        .split(',')
        .map(value => Number(value.trim()))
        .filter(value => Number.isInteger(value) && value > 0 && value <= maxItems)
    )].sort((a, b) => a - b);

    const rewardLabel = root.dataset.ctuRewardLabel || 'REWARD';
    const cartUrl = (root.dataset.ctuCartUrl || '/cart').replace(/\/$/, '') + '.js';
    const addUrl = (root.dataset.ctuAddUrl || '/cart/add').replace(/\/$/, '') + '.js';

    const eligibleVariants = new Set(
      Array.from(variantSelect?.options || [])
        .map(option => Number(option.value))
        .filter(Number.isInteger)
        .filter(id => id > 0)
    );

    let busy = false;
    let eligibleCount = 0;

    function setStatus(message, isError = false) {
      if (!status) return;

      status.textContent = message;
      status.classList.toggle('ctu__feedback--error', isError);
    }

    async function fetchCart() {
      const response = await fetch(cartUrl, {
        credentials: 'same-origin',
        headers: { Accept: 'application/json' },
        cache: 'no-store'
      });

      if (!response.ok) {
        throw new Error('Unable to load the cart.');
      }

      return response.json();
    }

    function getEligibleCount(cart) {
      return (cart.items || []).reduce((total, item) => {
        if (!eligibleVariants.has(Number(item.variant_id))) {
          return total;
        }

        return total + Number(item.quantity || 0);
      }, 0);
    }

    function renderProgress(cart) {
      eligibleCount = getEligibleCount(cart);
      const visibleCount = Math.min(eligibleCount, maxItems);

      if (counter) {
        counter.textContent = `${eligibleCount} / ${maxItems} items`;
      }

      if (progress) {
        progress.setAttribute('aria-valuenow', String(visibleCount));
      }

      steps.forEach(step => {
        const position = Number(step.dataset.ctuStep);
        const isReward = rewards.includes(position);

        step.classList.toggle('ctu__step--filled', position <= visibleCount);
        step.classList.toggle('ctu__step--reward', isReward);
        step.classList.toggle(
          'ctu__step--earned',
          isReward && position <= visibleCount
        );

        step.textContent = isReward ? rewardLabel : '';
      });

      if (nextReward) {
        const upcoming = rewards.find(position => position > eligibleCount);

        if (eligibleCount >= maxItems) {
          nextReward.textContent = 'Your bundle is complete!';
        } else if (upcoming) {
          const remaining = upcoming - eligibleCount;
          const itemWord = remaining === 1 ? 'item' : 'items';

          nextReward.textContent =
            `Add ${remaining} more ${itemWord} to reach your next reward.`;
        } else {
          nextReward.textContent = 'Keep building your bundle.';
        }
      }

      if (submitButton) {
        submitButton.disabled = busy || eligibleCount >= maxItems;
        submitButton.textContent =
          eligibleCount >= maxItems ? 'Bundle limit reached' : 'Add to bundle';
      }
    }

    async function refreshProgress() {
      const cart = await fetchCart();
      renderProgress(cart);
      return cart;
    }

    if (!form || !variantSelect || !submitButton) {
      return;
    }

    form.addEventListener('submit', async event => {
      event.preventDefault();

      if (busy) return;

      const selectedOption = variantSelect.selectedOptions[0];
      const variantId = Number(variantSelect.value);

      if (!Number.isInteger(variantId) || variantId <= 0) {
        setStatus('Choose a product first.', true);
        return;
      }

      if (selectedOption.disabled) {
        setStatus('This item is unavailable.', true);
        return;
      }

      busy = true;
      submitButton.disabled = true;
      setStatus('Checking your bundle...');

      try {
        // Recheck the latest cart before allowing an addition.
        const cart = await refreshProgress();

        const alreadyAdded = (cart.items || []).some(
          item => Number(item.variant_id) === variantId
        );

        if (alreadyAdded) {
          setStatus('This item is already in your bundle.', true);
          return;
        }

        if (eligibleCount >= maxItems) {
          setStatus('Your bundle has reached its item limit.', true);
          return;
        }

        setStatus('Adding item...');

        const response = await fetch(addUrl, {
          method: 'POST',
          credentials: 'same-origin',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify({
            items: [{ id: variantId, quantity: 1 }]
          })
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.description || result.message || 'Could not add this item.'
          );
        }

        setStatus('Item added successfully.');

        // Refresh the cart page so Dawn's existing cart UI
        // and totals stay synchronized with Shopify.
        window.location.reload();
      } catch (error) {
        setStatus(error.message || 'Something went wrong.', true);
      } finally {
        busy = false;
        submitButton.disabled = eligibleCount >= maxItems;
      }
    });

    refreshProgress().catch(error => {
      setStatus(error.message || 'Could not load bundle progress.', true);
    });
  }

  function boot(context = document) {
    if (context.matches?.('[data-ctu-root]')) {
      initializeUpsell(context);
    }

    context.querySelectorAll?.('[data-ctu-root]').forEach(initializeUpsell);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => boot());
  } else {
    boot();
  }

  // Support section reloads inside Shopify's theme editor.
  document.addEventListener('shopify:section:load', event => {
    boot(event.target);
  });
})();
