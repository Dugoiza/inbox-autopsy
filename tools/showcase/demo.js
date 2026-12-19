const install = el("install");
el("try-skill").onclick = () => install.showModal();
install.querySelector(".try-demo").onclick = () => install.close();
install.addEventListener("keydown", event => event.stopPropagation());
install.addEventListener("click", event => {
  if(event.target !== install) return;
  const box = install.getBoundingClientRect();
  if(event.clientX < box.left || event.clientX > box.right ||
     event.clientY < box.top || event.clientY > box.bottom) install.close();
});
const english = studioLanguage() === "en";
document.title = english ? "Inbox Autopsy · Explore 568 emails" : "Археология знаний · 568 писем";
const home = document.createElement("a");
home.id = "home";
home.href = "./";
home.setAttribute("aria-label", english ? "Return to the first discovery" : "К первой находке");
const heading = document.querySelector("header h1");
home.append(...heading.childNodes);
heading.append(home);
const archiveLabel = el("archive");
const regularCount = document.createElement("span"),compactCount = document.createElement("span");
const archiveCount = english ? "568 fictional emails" : "568 вымышленных писем";
regularCount.className = "archive-count-regular";
regularCount.textContent = archiveCount;
compactCount.className = "archive-count-compact";
compactCount.textContent = english ? "568 emails" : "568 писем";
compactCount.setAttribute("aria-hidden", "true");
archiveLabel.setAttribute("aria-label", archiveCount);
archiveLabel.replaceChildren(regularCount, compactCount);
