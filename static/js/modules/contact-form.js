export function setupContactForm(contactForm, formStatus) {
  if (!contactForm || !formStatus) {
    return;
  }

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    formStatus.textContent = "Thanks. BounceVerse will get back to you soon.";
    contactForm.reset();
  });
}
