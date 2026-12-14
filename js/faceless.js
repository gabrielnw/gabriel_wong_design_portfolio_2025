// Faceless: each clip plays while it is on screen and pauses when it leaves.
// The controls stay visible, so a clip can always be paused; reduced motion leaves them still.
(function () {
  const clips = document.querySelectorAll("video[data-autoplay]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!clips.length || reduceMotion.matches || !("IntersectionObserver" in window)) return;

  const paused = new WeakSet(); // clips the visitor paused stay paused
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting && !paused.has(target)) target.play().catch(() => {});
        else if (!isIntersecting && !target.paused) {
          target.dataset.autoPaused = "1";
          target.pause();
        }
      });
    },
    { threshold: 0.4 }
  );

  clips.forEach((video) => {
    video.addEventListener("pause", () => {
      if (video.dataset.autoPaused) delete video.dataset.autoPaused;
      else paused.add(video);
    });
    video.addEventListener("play", () => paused.delete(video));
    observer.observe(video);
    // clips without controls pause and resume on tap
    if (video.hasAttribute("data-tap")) {
      video.addEventListener("click", () => (video.paused ? video.play() : video.pause()));
    }
  });
})();
