document.documentElement.classList.add("js-ready");

const menuToggle = document.getElementById("menu-toggle");
const siteNav = document.getElementById("site-nav");

if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    siteNav.classList.toggle("open", !isOpen);
  });

  siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      siteNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
    });
  });
}

const filterButtons = document.querySelectorAll(".filter-button");
const projectCards = document.querySelectorAll(".project-card");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter || "all";
    filterButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });

    projectCards.forEach((card) => {
      const categories = (card.dataset.category || "").split(/\s+/);
      card.hidden = filter !== "all" && !categories.includes(filter);
    });
  });
});

const terminalForm = document.getElementById("terminal-form");
const terminalInput = document.getElementById("terminal-input");
const terminalOutput = document.getElementById("terminal-output");

const commandResponses = {
  help: "AVAILABLE COMMANDS\nhelp      Show this command list\nabout     Display the engineer profile\nprojects  List selected operations\nskills    Show engineering focus areas\nclear     Clear the terminal",
  about: "HARIDO-SAN\nComputer Science Engineering student — AI concentration.\nCybersecurity graduate — Cambridge, UK.\nFocused on intelligent systems, software, and security.",
  projects: "SELECTED OPERATIONS\n01  Ad Signal Analyzer — AI / Discord tool\n02  FAQ Intelligence Assistant — conversational AI\n03  Autonomous Response Platforms — UAV/UGV research concept\n04  Engineering Computation Lab — MATLAB / signal processing",
  skills: "ENGINEERING DIVISIONS\nAI: machine learning, LLM integration, intelligent applications\nSOFTWARE: Python, APIs, automation, Git\nSECURITY: ethical hacking, defensive security\nAUTONOMY: UAV, UGV, robotics concepts"
};

if (terminalForm && terminalInput && terminalOutput) {
  terminalForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const raw = terminalInput.value.trim();
    if (!raw) return;

    const command = raw.toLowerCase();
    const prompt = document.createElement("p");
    prompt.className = "terminal-command";
    prompt.textContent = "visitor@harido:~$ " + raw;
    terminalOutput.appendChild(prompt);

    if (command === "clear") {
      terminalOutput.replaceChildren();
    } else {
      const response = document.createElement("p");
      response.textContent = commandResponses[command] || "Command not found. Type 'help' to see available commands.";
      terminalOutput.appendChild(response);
    }

    while (terminalOutput.children.length > 18) {
      terminalOutput.removeChild(terminalOutput.firstElementChild);
    }
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
    terminalInput.value = "";
  });
}

const year = document.getElementById("current-year");
if (year) year.textContent = String(new Date().getFullYear());

const revealItems = document.querySelectorAll(".reveal");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if ("IntersectionObserver" in window && !reduceMotion) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}


/* Power distribution: energize each module as it enters the viewport. */
const poweredModules = document.querySelectorAll(".capability-card, .project-card");
if ("IntersectionObserver" in window && !reduceMotion) {
  const powerObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const index = Array.from(poweredModules).indexOf(entry.target);
        window.setTimeout(() => entry.target.classList.add("is-powered"), Math.max(0, index % 4) * 130);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.25 });
  poweredModules.forEach((module) => powerObserver.observe(module));
} else {
  poweredModules.forEach((module) => module.classList.add("is-powered"));
}
