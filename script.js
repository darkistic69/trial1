(() => {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Loader ---------- */
  const loader = document.getElementById("loader");
  const loaderAscii = document.getElementById("loaderAscii");
  const loaderBar = document.getElementById("loaderBar");
  const loaderPercent = document.getElementById("loaderPercent");
  const glyphs = ["---===+++=", "----===+++", "=----===++", "+=----===+", "==+==----=", "===+++===-", "--===+++=="];

  let progress = 0;
  let glyphIndex = 0;
  const loaderTimer = setInterval(() => {
    progress = Math.min(100, progress + Math.random() * 9 + 3);
    loaderBar.style.width = `${progress}%`;
    loaderPercent.textContent = String(Math.floor(progress)).padStart(3, "0");
    loaderAscii.textContent = glyphs[glyphIndex++ % glyphs.length];
    if (progress >= 100) {
      clearInterval(loaderTimer);
      setTimeout(finishLoading, 320);
    }
  }, 110);

  function finishLoading() {
    loader.classList.add("hidden");
    document.body.classList.add("loaded");
    document.querySelectorAll(".hero-copy .reveal").forEach((el, i) => {
      setTimeout(() => el.classList.add("in"), i * 110);
    });
  }
  window.addEventListener("load", () => setTimeout(finishLoading, 1400));

  /* ---------- Scroll reveals + header ---------- */
  const revealTargets = document.querySelectorAll(".reveal:not(.hero-copy .reveal)");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });
  revealTargets.forEach((el) => observer.observe(el));

  const header = document.getElementById("header");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const navLinks = document.querySelectorAll(".nav a");
  const sections = [...navLinks].map((link) => document.querySelector(link.getAttribute("href")));
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
    });
  }, { threshold: 0.35 });
  sections.forEach((section) => section && navObserver.observe(section));

  /* ---------- Cursor glow + particles ---------- */
  const glow = document.getElementById("cursorGlow");
  let pointerX = window.innerWidth / 2;
  let pointerY = window.innerHeight / 2;
  let glowX = pointerX;
  let glowY = pointerY;

  window.addEventListener("pointermove", (event) => {
    pointerX = event.clientX;
    pointerY = event.clientY;
    glowX += (pointerX - glowX) * 0.16;
    glowY += (pointerY - glowY) * 0.16;
    glow.style.left = `${glowX}px`;
    glow.style.top = `${glowY}px`;
  }, { passive: true });

  const particleWrap = document.getElementById("particles");
  for (let i = 0; i < 46; i += 1) {
    const dot = document.createElement("i");
    dot.style.left = `${Math.random() * 100}%`;
    dot.style.top = `${Math.random() * 100}%`;
    dot.style.setProperty("--dx", `${(Math.random() - 0.5) * 90}px`);
    dot.style.setProperty("--dy", `${(Math.random() - 0.5) * 90}px`);
    dot.style.setProperty("--dur", `${6 + Math.random() * 9}s`);
    dot.style.setProperty("--op", `${0.25 + Math.random() * 0.6}`);
    particleWrap.appendChild(dot);
  }

  /* ---------- Interactive cube ---------- */
  const stage = document.getElementById("stage");
  const cube = document.getElementById("cube");
  const scene = document.getElementById("scene");
  let rotX = -20;
  let rotY = 32;
  let dragX = 0;
  let dragY = 0;
  let dragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let pointerMoved = 0;
  let idleAngle = 0;

  stage.addEventListener("pointerdown", (event) => {
    dragging = true;
    pointerMoved = 0;
    dragStartX = event.clientX;
    dragStartY = event.clientY;
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    const dx = event.clientX - dragStartX;
    const dy = event.clientY - dragStartY;
    pointerMoved += Math.abs(dx) + Math.abs(dy);
    dragY += dy * 0.35;
    dragX += dx * 0.35;
    dragStartX = event.clientX;
    dragStartY = event.clientY;
  });
  stage.addEventListener("pointerup", () => {
    if (!dragging) return;
    dragging = false;
    if (pointerMoved < 8) openProject("pudgy");
  });
  stage.addEventListener("pointercancel", () => { dragging = false; });

  const animate = () => {
    if (!prefersReduced) idleAngle += 0.07;
    const parallaxX = (pointerY / window.innerHeight - 0.5) * -10;
    const parallaxY = (pointerX / window.innerWidth - 0.5) * 14;
    cube.style.transform = `rotateX(${rotX + dragX + parallaxX}deg) rotateY(${rotY + dragY + parallaxY + idleAngle}deg)`;
    scene.style.transform = `translate3d(${(pointerX / window.innerWidth - 0.5) * 14}px, ${(pointerY / window.innerHeight - 0.5) * 10}px, 0)`;
    requestAnimationFrame(animate);
  };
  requestAnimationFrame(animate);

  /* ---------- Project modal ---------- */
  const projects = {
    pudgy: {
      title: "Pudgy Penguins",
      content: `Pudgy Penguins, a creative venture founded in 2021, quickly gained attention for its unique IP and engaging community. In 2022, the company was acquired by Bang Bhos Ledk, a strategic move aimed at expanding its reach and capabilities. The acquisition was part of a broader vision to transform and reposition Pudgy Penguins as a next-generation entertainment company and the face of Web3 worldwide.

We believe in a future where intellectual property, digital collectibles, and communities are born and thrive on the blockchain. Since our acquisition, Pudgy Penguins has leveraged its onchain origins to create a new model for consumer brands, shifting from a brand-and-consumer approach to a brand-and-participant model. Our business strategy focuses on expanding a vast range of content mediums, products, and experiences, driving people onchain into the new era of the internet.`,
      social: [
        { name: "X", link: "https://x.com/pudgypenguins" },
        { name: "IG", link: "https://instagram.com/pudgypenguins" },
        { name: "LI", link: "https://www.linkedin.com/company/pudgy-penguins" },
        { name: "TK", link: "https://www.tiktok.com/@pudgypenguins" }
      ],
      website: { name: "website", link: "https://www.pudgypenguins.com" }
    },
    overpass: {
      title: "Overpass",
      content: `OverpassIP was established as a solution to a significant licensing challenge faced by Pudgy Penguins, marking its inception with a crucial breakthrough in NFT licensing. The company empowers NFT holders by allowing them to submit their digital assets for potential licensing opportunities, offering a platform where collections can significantly amplify their growth and engagement. By participating in OverpassIP, collections open up a realm of possibilities for their brands, bringing their holders along for the ride through expansive licensing avenues.

Moreover, brands seeking to enhance their initiatives can access a curated pool of NFTs on OverpassIP, selecting the intellectual property that best aligns with their strategic goals. This innovative approach not only facilitates dynamic partnerships between NFT creators and brands but also pioneers new frontiers in the utilization of digital assets within the broader market.`,
      social: [{ name: "X", link: "https://twitter.com/OverpassIP" }],
      website: { name: "website", link: "https://www.overpassip.com" }
    }
  };

  const modal = document.getElementById("modal");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  const modalSocial = document.getElementById("modalSocial");
  const modalWebsite = document.getElementById("modalWebsite");
  let lastFocused = null;

  const linkMarkup = (items) => items.map((item) =>
    `<a href="${item.link}" target="_blank" rel="noopener noreferrer">${item.name} <span aria-hidden="true">↗</span></a>`
  ).join("");

  function openProject(key) {
    const project = projects[key];
    if (!project) return;
    lastFocused = document.activeElement;
    modalTitle.textContent = project.title;
    modalBody.innerHTML = project.content.split("\n\n").map((p) => `<p>${p}</p>`).join("");
    modalSocial.innerHTML = linkMarkup(project.social);
    modalWebsite.innerHTML = linkMarkup([project.website]);
    modal.hidden = false;
    document.body.classList.add("modal-open");
    playBeep();
    modal.querySelector(".modal-close").focus();
  }

  function closeProject() {
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocused) lastFocused.focus();
  }

  document.querySelectorAll("[data-open]").forEach((button) => {
    button.addEventListener("click", () => openProject(button.dataset.open));
  });
  modal.querySelectorAll("[data-close]").forEach((button) => button.addEventListener("click", closeProject));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) closeProject();
  });

  /* ---------- Sound ---------- */
  const soundToggle = document.getElementById("soundToggle");
  const soundLabel = soundToggle.querySelector(".sound-label");
  let audioContext = null;
  let drone = null;
  let droneGain = null;
  let soundOn = false;

  function playBeep() {
    if (!soundOn || !audioContext) return;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = "sine";
    osc.frequency.value = 660;
    gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.05, audioContext.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.16);
    osc.connect(gain).connect(audioContext.destination);
    osc.start();
    osc.stop(audioContext.currentTime + 0.18);
  }

  soundToggle.addEventListener("click", () => {
    soundOn = !soundOn;
    soundToggle.setAttribute("aria-pressed", String(soundOn));
    soundLabel.textContent = soundOn ? "SOUND ON" : "SOUND OFF";
    if (soundOn) {
      audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
      if (audioContext.state === "suspended") audioContext.resume();
      if (!drone) {
        drone = audioContext.createOscillator();
        droneGain = audioContext.createGain();
        drone.type = "sine";
        drone.frequency.value = 62;
        droneGain.gain.value = 0.0001;
        drone.connect(droneGain).connect(audioContext.destination);
        drone.start();
      }
      droneGain.gain.exponentialRampToValueAtTime(0.012, audioContext.currentTime + 0.8);
      playBeep();
    } else if (droneGain && audioContext) {
      droneGain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.5);
    }
  });
})();
