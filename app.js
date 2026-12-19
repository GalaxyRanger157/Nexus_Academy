const menuButton = document.querySelector(".menu-button");
const nav = document.querySelector(".nav");

if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });
}

document.querySelectorAll(".like-button").forEach((button) => {
  button.addEventListener("click", () => {
    const count = button.querySelector("span");
    const liked = button.classList.toggle("liked");
    const current = Number(count.textContent);
    count.textContent = String(current + (liked ? 1 : -1));
    button.firstChild.textContent = liked ? "♥ " : "♡ ";
  });
});
