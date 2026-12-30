// Starter site interactions

// Mobile menu toggle
const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");

menuBtn.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
});

// Close the mobile menu after clicking a link
navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  });
});

// Contact form: validate and save to localStorage (demo only)
const form = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  let valid = true;

  // Clear previous errors
  form.querySelectorAll(".error").forEach((el) => (el.textContent = ""));

  const fields = [
    { id: "name", message: "Please enter your name." },
    { id: "email", message: "Please enter a valid email address." },
    { id: "message", message: "Please enter a message." },
  ];

  fields.forEach(({ id, message }) => {
    const input = document.getElementById(id);
    const errorEl = form.querySelector(`[data-error-for="${id}"]`);
    let value = input.value.trim();

    if (!value) {
      errorEl.textContent = message;
      valid = false;
    } else if (id === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      errorEl.textContent = message;
      valid = false;
    }
  });

  if (!valid) {
    formStatus.textContent = "";
    return;
  }

  // Save message in localStorage (browser-only demo)
  try {
    const stored = JSON.parse(localStorage.getItem("messages") || "[]");
    stored.push({
      name: document.getElementById("name").value.trim(),
      email: document.getElementById("email").value.trim(),
      message: document.getElementById("message").value.trim(),
      date: new Date().toISOString(),
    });
    localStorage.setItem("messages", JSON.stringify(stored));
    formStatus.textContent = "Thank you! Your message has been saved.";
    form.reset();
  } catch (err) {
    formStatus.textContent = "";
    formStatus.style.color = "#dc2626";
    formStatus.textContent = "Could not save the message. Please try again.";
  }
});