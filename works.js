const projects = [
  {
    id: "yoostool",
    image: "images/works/yoostool.svg",
    alt: "yoostool",
  },
  {
    id: "wine-trolley",
    image: "images/works/wine-trolley.svg",
    alt: "wine trolley",
  },
  {
    id: "project-3",
    image: "images/works/project-3.svg",
    alt: "project",
  },
];

function initWorksPage() {
  const buttons = document.querySelectorAll(".works-item");
  const previewImage = document.getElementById("works-image");

  if (!buttons.length || !previewImage) return;

  function selectProject(button) {
    buttons.forEach((item) => {
      item.classList.remove("is-active");
    });

    button.classList.add("is-active");
    previewImage.src = button.dataset.image;
    previewImage.alt = button.dataset.alt;
  }

  buttons.forEach((button) => {
    button.addEventListener("click", () => selectProject(button));
  });

  selectProject(buttons[0]);
}

initWorksPage();
