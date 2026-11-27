"use strict";

const menuToggle = document.getElementById("menuToggle");
const primaryNav = document.getElementById("primaryNav");
const siteHeader = document.querySelector(".site-header");
const backToTop = document.getElementById("backToTop");

function closeNavigation() {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
    primaryNav.classList.remove("is-open");
}

menuToggle.addEventListener("click", function () {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation menu" : "Close navigation menu");
    primaryNav.classList.toggle("is-open", !isExpanded);
});

primaryNav.addEventListener("click", function (event) {
    if (event.target.closest("a")) {
        closeNavigation();
    }
});

function updateScrollControls() {
    const hasScrolled = window.scrollY > 300;
    backToTop.classList.toggle("is-visible", hasScrolled);
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 10);
}

window.addEventListener("scroll", updateScrollControls, { passive: true });
updateScrollControls();

backToTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
});

const propertySearch = document.getElementById("propertySearch");
const searchLocation = document.getElementById("searchLocation");
const searchType = document.getElementById("searchType");
const searchResult = document.getElementById("searchResult");
const propertyCards = Array.from(document.querySelectorAll(".property-card"));

propertySearch.addEventListener("submit", function (event) {
    event.preventDefault();

    const keyword = searchLocation.value.trim().toLocaleLowerCase();
    const selectedType = searchType.value;
    let visibleCount = 0;

    propertyCards.forEach(function (card) {
        const searchableText = (card.textContent + " " + card.dataset.location).toLocaleLowerCase();
        const matchesType = selectedType === "all" || selectedType === card.dataset.type;
        const matchesKeyword = keyword === "" || searchableText.includes(keyword);
        const isVisible = matchesType && matchesKeyword;

        card.hidden = !isVisible;
        if (isVisible) {
            visibleCount += 1;
        }
    });

    searchResult.textContent = visibleCount === 1
        ? "1 property found."
        : visibleCount + " properties found.";
});

const enquiryForm = document.getElementById("enquiryForm");
const formMessage = document.getElementById("formMessage");
const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");

function validateName() {
    nameInput.setCustomValidity(nameInput.value.trim().length < 2
        ? "Please enter your name using at least 2 characters."
        : "");
}

function validatePhone() {
    const digits = phoneInput.value.replace(/\D/g, "");
    const validFormat = /^\+?[\d\s().-]+$/.test(phoneInput.value.trim());
    phoneInput.setCustomValidity(validFormat && digits.length >= 7 && digits.length <= 15
        ? ""
        : "Enter a valid phone number with 7 to 15 digits.");
}

nameInput.addEventListener("input", validateName);
phoneInput.addEventListener("input", validatePhone);

enquiryForm.addEventListener("input", function () {
    formMessage.textContent = "";
});

enquiryForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    validateName();
    validatePhone();

    if (!enquiryForm.reportValidity()) {
        return;
    }

    const name = nameInput.value.trim();
    const propertyType = document.getElementById("propertyType").value;

    formMessage.textContent = "Sending enquiry...";

    try {
        const response = await fetch(enquiryForm.action, {
            method: "POST",
            body: new FormData(enquiryForm),
            headers: {
                Accept: "application/json"
            }
        });

        if (response.ok) {
            formMessage.textContent =
                "Thank you, " + name + "! Your " +
                propertyType.toLowerCase() +
                " enquiry has been sent successfully.";

            enquiryForm.reset();
        } else {
            formMessage.textContent =
                "Unable to send. Please try again.";
        }
    } catch (error) {
        formMessage.textContent =
            "Network error. Please try again.";
    }
});

const propertyModal = document.getElementById("propertyModal");
const modalTitle = document.getElementById("modalTitle");
const modalType = document.getElementById("modalType");
const closeModalButton = document.getElementById("closeModal");
let lastFocusedElement = null;

function openPropertyModal(card, trigger) {
    lastFocusedElement = trigger;
    modalTitle.textContent = card.querySelector("h3").textContent;
    modalType.textContent = card.querySelector(".property-meta span").textContent;
    propertyModal.classList.add("is-open");
    propertyModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    closeModalButton.focus();
}

function closePropertyModal() {
    if (!propertyModal.classList.contains("is-open")) {
        return;
    }

    propertyModal.classList.remove("is-open");
    propertyModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (lastFocusedElement) {
        lastFocusedElement.focus();
    }
}

document.querySelectorAll(".view-details-btn").forEach(function (button) {
    button.addEventListener("click", function () {
        openPropertyModal(button.closest(".property-card"), button);
    });
});

closeModalButton.addEventListener("click", closePropertyModal);
propertyModal.addEventListener("click", function (event) {
    if (event.target === propertyModal) {
        closePropertyModal();
    }
});

propertyModal.querySelector(".modal-enquiry-btn").addEventListener("click", closePropertyModal);
document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        closePropertyModal();
        closeNavigation();
    }

    if (event.key === "Tab" && propertyModal.classList.contains("is-open")) {
        const focusableElements = propertyModal.querySelectorAll("button, a[href]");
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (event.shiftKey && document.activeElement === firstElement) {
            event.preventDefault();
            lastElement.focus();
        } else if (!event.shiftKey && document.activeElement === lastElement) {
            event.preventDefault();
            firstElement.focus();
        }
    }
});

const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    revealElements.forEach(function (element) {
        revealObserver.observe(element);
    });
} else {
    revealElements.forEach(function (element) {
        element.classList.add("is-visible");
    });
}

document.getElementById("currentYear").textContent = String(new Date().getFullYear());
