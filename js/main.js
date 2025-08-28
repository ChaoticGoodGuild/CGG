/*
 * Chaotic Good Guild – Client-side script for shared behaviours.
 *
 * Handles responsive navigation toggling and any other lightweight
 * interactions that appear across multiple pages.
 */

document.addEventListener('DOMContentLoaded', () => {
  const menuToggle = document.getElementById('menuToggle');
  const navList = document.getElementById('navList');

  if (menuToggle && navList) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navList.classList.toggle('open');
      // Update aria-expanded state for accessibility
      menuToggle.setAttribute('aria-expanded', isOpen.toString());
    });
  }
});