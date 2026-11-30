const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("active");
            observer.unobserve(entry.target);
        }
    });
}, {
    threshold: 0,
    rootMargin: "0px 0px -50px 0px"
});

document.querySelectorAll(".reveal").forEach((element) => {
    observer.observe(element);
});