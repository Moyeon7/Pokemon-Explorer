/**
 * About & Support — contact form handling
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('form');
    if (!form || !window.location.pathname.includes('about_support')) return;

    function handleSubmit(e) {
      if (e) e.preventDefault();
      const email = form.querySelector('input[type="email"]');
      const name = form.querySelector('input[type="text"]');
      const message = form.querySelector('textarea');
      if (!email?.value.trim() && !message?.value.trim()) {
        window.RegionExplorer.toast('Enter your email or message to send', 'error');
        return;
      }
      window.RegionExplorer.toast(`Message received, ${name?.value || 'Trainer'}! We'll reply to ${email?.value || 'your inbox'}.`, 'success', 4500);
      form.reset();
    }

    form.addEventListener('submit', handleSubmit);
    form.querySelectorAll('button').forEach((btn) => {
      if (btn.type === 'submit' || (btn.textContent || '').includes('Message')) {
        btn.addEventListener('click', handleSubmit);
      }
    });
  });
})();
