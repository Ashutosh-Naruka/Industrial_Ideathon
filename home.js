// Smooth scrolling for anchor links (if added in the future)
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// News Ticker Auto Scroll
let scrollContainer = document.querySelector('.news-images');
let scrollAmount = 0;

function autoScrollNews() {
  scrollAmount += 1;
  if (scrollAmount >= scrollContainer.scrollWidth - scrollContainer.clientWidth) {
    scrollAmount = 0;
  }
  scrollContainer.scrollTo({
    left: scrollAmount,
    behavior: 'smooth'
  });
}

setInterval(autoScrollNews, 30); // Adjust speed as needed

// Optional: Highlight nav link on scroll (for future sections)
window.addEventListener('scroll', () => {
  const sections = document.querySelectorAll("section");
  const navLinks = document.querySelectorAll(".nav a");

  let current = "";
  sections.forEach(section => {
    const sectionTop = section.offsetTop;
    if (scrollY >= sectionTop - 60) {
      current = section.getAttribute("id");
    }
  });

  navLinks.forEach(link => {
    link.classList.remove("active");
    if (link.getAttribute("href") === `#${current}`) {
      link.classList.add("active");
    }
  });
});