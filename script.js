
// Mobile navigation
const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");
const navbar = document.querySelector(".navbar");
const navAnchors = Array.from(document.querySelectorAll("#navLinks a"));
const slides = Array.from(document.querySelectorAll("main > .section"));

menuBtn.addEventListener("click", () => {
    navLinks.classList.toggle("active");
});

// Automatic copyright year
document.getElementById("year").textContent =
    new Date().getFullYear();

// Back to top button
const backToTop = document.getElementById("backToTop");

function getNavHeight() {
    return navbar ? navbar.offsetHeight : 82;
}

document.querySelectorAll(".certificate-view-button").forEach(button => {
    const dialog = document.getElementById(button.getAttribute("aria-controls"));
    const closeButton = dialog.querySelector(".certificate-dialog-close");

    button.addEventListener("click", () => {
        dialog.showModal();
    });

    closeButton.addEventListener("click", () => {
        dialog.close();
    });

    dialog.addEventListener("click", event => {
        if (event.target === dialog) {
            dialog.close();
        }
    });
});

function syncNavHeight() {
    document.documentElement.style.setProperty("--nav-height", `${getNavHeight()}px`);
}

syncNavHeight();
window.addEventListener("resize", syncNavHeight);

function getCurrentSlideIndex() {
    const navH = getNavHeight();
    const probeY = navH + (window.innerHeight - navH) * 0.4;
    let activeIndex = 0;

    slides.forEach((slide, index) => {
        if (slide.getBoundingClientRect().top <= probeY) {
            activeIndex = index;
        }
    });

    return activeIndex;
}

function updateActiveNavLink() {
    if (!slides.length) return;
    const currentId = slides[getCurrentSlideIndex()].id;

    navAnchors.forEach(link => {
        const isCurrent = link.getAttribute("href") === `#${currentId}`;
        link.classList.toggle("active", isCurrent);
    });
}

window.addEventListener("scroll", () => {
    if (window.scrollY > 300) {
        backToTop.classList.add("show");
    } else {
        backToTop.classList.remove("show");
    }
    updateActiveNavLink();
}, { passive: true });

updateActiveNavLink();

// Contact form
const contactForm = document.getElementById("contactForm");

contactForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("contactName").value;
    const email = document.getElementById("contactEmail").value;
    const message = document.getElementById("contactMessage").value;

    const yourEmail = "madhuabiaks2006@gmail.com";

    const subject = encodeURIComponent("Portfolio Contact Message");
    const body = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`
    );

    window.location.href =
        `mailto:${yourEmail}?subject=${subject}&body=${body}`;
});

// Copy email address
const copyEmailBtn = document.getElementById("copyEmailBtn");
const copyEmailText = document.getElementById("copyEmailText");
const copyEmailStatus = document.getElementById("copyEmailStatus");
const portfolioEmail = "madhuabiaks2006@gmail.com";

async function copyPortfolioEmail() {
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(portfolioEmail);
        } else {
            const tempInput = document.createElement("textarea");
            tempInput.value = portfolioEmail;
            tempInput.setAttribute("readonly", "");
            tempInput.style.position = "fixed";
            tempInput.style.opacity = "0";
            document.body.appendChild(tempInput);
            tempInput.select();

            if (!document.execCommand("copy")) {
                throw new Error("Copy command failed");
            }

            document.body.removeChild(tempInput);
        }

        copyEmailText.textContent = "Copied!";
        copyEmailStatus.textContent = "Email address copied.";

        window.setTimeout(() => {
            copyEmailText.textContent = "Copy Email";
            copyEmailStatus.textContent = "";
        }, 2000);
    } catch (error) {
        copyEmailStatus.textContent = "Could not copy. Please copy the address manually.";
    }
}

copyEmailBtn.addEventListener("click", copyPortfolioEmail);

// Vertical slide navigation (mouse wheel & anchor links; touch swipe uses CSS scroll-snap)
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let isSlideLocked = false;
let slideUnlockTimer = null;

function unlockSlideScroll() {
    clearTimeout(slideUnlockTimer);
    document.documentElement.classList.remove("is-sliding");
    isSlideLocked = false;
}

function scrollToSlidePosition(targetY) {
    clearTimeout(slideUnlockTimer);
    isSlideLocked = true;
    document.documentElement.classList.add("is-sliding");

    window.scrollTo({
        top: Math.max(0, targetY),
        behavior: prefersReducedMotion.matches ? "auto" : "smooth"
    });

    const duration = prefersReducedMotion.matches ? 50 : 680;
    slideUnlockTimer = setTimeout(unlockSlideScroll, duration);
}

function slideToIndex(index) {
    if (!slides.length) return;
    const clampedIndex = Math.max(0, Math.min(slides.length - 1, index));
    const targetY = clampedIndex === 0 ? 0 : slides[clampedIndex].offsetTop - getNavHeight();
    scrollToSlidePosition(targetY);
}

backToTop.addEventListener("click", () => {
    slideToIndex(0);
});

// Smooth slide navigation for navbar links, logo, and internal section buttons
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", event => {
        const hash = anchor.getAttribute("href");
        if (!hash || hash === "#") return;

        const targetIndex = slides.findIndex(slide => `#${slide.id}` === hash);
        if (targetIndex === -1) return;

        event.preventDefault();
        navLinks.classList.remove("active");
        slideToIndex(targetIndex);
    });
});

window.addEventListener(
    "wheel",
    event => {
        if (event.ctrlKey || Math.abs(event.deltaY) < 8 || Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
            return;
        }

        const activeTextarea = event.target && event.target.closest ? event.target.closest("textarea") : null;
        if (activeTextarea && activeTextarea.scrollHeight > activeTextarea.clientHeight) {
            const atTop = activeTextarea.scrollTop <= 0;
            const atBottom = activeTextarea.scrollTop + activeTextarea.clientHeight >= activeTextarea.scrollHeight - 1;
            if ((event.deltaY < 0 && !atTop) || (event.deltaY > 0 && !atBottom)) {
                return;
            }
        }

        if (!slides.length) return;

        const direction = event.deltaY > 0 ? 1 : -1;
        const currentIndex = getCurrentSlideIndex();
        const currentSlide = slides[currentIndex];
        const rect = currentSlide.getBoundingClientRect();
        const navH = getNavHeight();
        const isLastSlide = currentIndex === slides.length - 1;
        const slideFitsViewport = currentSlide.offsetHeight <= window.innerHeight - navH + 20;

        // Allow native scrolling inside tall slides on smaller screens
        if (direction > 0 && rect.bottom > window.innerHeight + 6) {
            return;
        }
        if (direction < 0 && rect.top < navH - 6 && !slideFitsViewport) {
            return;
        }

        event.preventDefault();
        if (isSlideLocked) return;

        // If on the last slide and scrolling down, reveal the footer at page bottom
        if (isLastSlide && direction > 0) {
            const maxScrollY = document.documentElement.scrollHeight - window.innerHeight;
            if (window.scrollY < maxScrollY - 4) {
                scrollToSlidePosition(maxScrollY);
            }
            return;
        }

        // If viewing the footer below the last slide, first slide back to Contact top
        if (isLastSlide && direction < 0 && rect.top < navH - 6) {
            slideToIndex(currentIndex);
            return;
        }

        const nextIndex = currentIndex + direction;
        if (nextIndex >= 0 && nextIndex < slides.length) {
            slideToIndex(nextIndex);
        }
    },
    { passive: false }
);

// Scroll reveal animations using Intersection Observer
const revealElements = Array.from(document.querySelectorAll(".reveal"));

function showAllReveals() {
    revealElements.forEach(el => {
        el.classList.remove("is-above");
        el.classList.add("is-visible", "reveal-settled");
    });
}

if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
    showAllReveals();
} else {
    const staggerConfig = {
        about: { step: 80, max: 240 },
        skills: { step: 75, max: 375 },
        projects: { step: 95, max: 285 }
    };

    revealElements.forEach((el, index) => {
        el.dataset.revealIndex = String(index);

        el.addEventListener("transitionend", event => {
            if (
                event.target === el &&
                event.propertyName === "opacity" &&
                el.classList.contains("is-visible")
            ) {
                el.classList.add("reveal-settled");
            }
        });

        el.addEventListener("pointerenter", () => {
            if (el.classList.contains("is-visible")) {
                el.classList.add("reveal-settled");
            }
        });
    });

    const revealObserver = new IntersectionObserver(
        entries => {
            const staggerGroups = new Map();

            entries.forEach(entry => {
                const el = entry.target;

                if (entry.isIntersecting) {
                    const groupName = el.dataset.stagger;
                    if (groupName) {
                        if (!staggerGroups.has(groupName)) {
                            staggerGroups.set(groupName, []);
                        }
                        staggerGroups.get(groupName).push(el);
                    } else {
                        el.style.setProperty("--reveal-delay", "0ms");
                        el.classList.remove("is-above");
                        el.classList.add("is-visible");
                    }
                } else {
                    el.classList.remove("is-visible", "reveal-settled");
                    el.style.removeProperty("--reveal-delay");

                    if (entry.boundingClientRect.bottom <= 0) {
                        el.classList.add("is-above");
                    } else {
                        el.classList.remove("is-above");
                    }
                }
            });

            staggerGroups.forEach((elements, groupName) => {
                const { step, max } = staggerConfig[groupName] || { step: 80, max: 320 };
                elements.sort(
                    (a, b) => Number(a.dataset.revealIndex) - Number(b.dataset.revealIndex)
                );

                elements.forEach((el, batchIndex) => {
                    const delay = Math.min(batchIndex * step, max);
                    el.style.setProperty("--reveal-delay", `${delay}ms`);
                    el.classList.remove("is-above");
                    el.classList.add("is-visible");
                });
            });
        },
        {
            threshold: 0.1,
            rootMargin: "0px 0px -24px 0px"
        }
    );

    revealElements.forEach(el => revealObserver.observe(el));

    prefersReducedMotion.addEventListener("change", event => {
        if (event.matches) {
            revealObserver.disconnect();
            showAllReveals();
        }
    });
}

// Subtle 3D tilt hover effect for cards and buttons on fine-pointer devices
const supportsFineHover = window.matchMedia("(hover: hover) and (pointer: fine)");

if (supportsFineHover.matches && !prefersReducedMotion.matches) {
    const interactive3DItems = document.querySelectorAll(".skill-card, .project-card, .certification-card, .btn");

    interactive3DItems.forEach(item => {
        item.addEventListener("mousemove", event => {
            if (item.classList.contains("reveal") && !item.classList.contains("is-visible")) {
                return;
            }

            const rect = item.getBoundingClientRect();
            const nx = (event.clientX - rect.left) / rect.width - 0.5;
            const ny = (event.clientY - rect.top) / rect.height - 0.5;
            const maxTilt = item.classList.contains("btn") ? 7 : 5;

            const tiltX = (-ny * maxTilt * 2).toFixed(2);
            const tiltY = (nx * maxTilt * 2).toFixed(2);

            item.style.setProperty("--tilt-x", `${tiltX}deg`);
            item.style.setProperty("--tilt-y", `${tiltY}deg`);
        });

        item.addEventListener("mouseleave", () => {
            item.style.removeProperty("--tilt-x");
            item.style.removeProperty("--tilt-y");
        });
    });
}

// Continuous skill-card columns
const skillsMarquee = document.querySelector("[data-skills-marquee]");

if (skillsMarquee) {
    const skillsTrack = skillsMarquee.querySelector("[data-skills-track]");
    const skillCards = Array.from(skillsTrack.querySelectorAll(".skills-carousel-card"));
    skillsTrack.removeAttribute("role");
    skillsTrack.classList.add("skills-marquee-grid");

    const splitIndex = Math.ceil(skillCards.length / 2);
    const skillColumns = [
        skillCards.slice(0, splitIndex),
        skillCards.slice(splitIndex)
    ].map((cards, index) => {
        const lane = document.createElement("div");
        lane.className = "skills-marquee-lane";
        lane.setAttribute("role", "group");
        lane.setAttribute("aria-label", `Skill card stream ${index + 1}`);

        const laneTrack = document.createElement("div");
        laneTrack.className = "skills-marquee-track";

        const group = document.createElement("div");
        group.className = "skills-marquee-group";
        group.setAttribute("role", "list");
        group.setAttribute("aria-label", `Skills column ${index + 1}`);

        cards.forEach(card => {
            card.removeAttribute("aria-roledescription");
            group.append(card);
        });

        const duplicate = group.cloneNode(true);
        duplicate.setAttribute("aria-hidden", "true");
        duplicate.removeAttribute("aria-label");
        duplicate.removeAttribute("role");

        laneTrack.append(group, duplicate);
        lane.append(laneTrack);
        skillsTrack.append(lane);

        return { group, laneTrack };
    });

    function updateMarqueeSpeed() {
        skillColumns.forEach(({ group, laneTrack }) => {
            const duration = Math.max(18, group.getBoundingClientRect().height / 34);
            laneTrack.style.setProperty("--lane-duration", `${duration}s`);
        });
    }

    updateMarqueeSpeed();
    window.addEventListener("resize", updateMarqueeSpeed);
}
