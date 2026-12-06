// Click-to-load YouTube videos: the player is only requested once a visitor
// activates the thumbnail rendered by _includes/youtube.html.
(function () {
  // Lets the CSS hide the plain "Watch on YouTube" fallback link.
  document.documentElement.classList.add('yt-js');

  document.addEventListener('click', function (event) {
    var button = event.target.closest('.yt-facade-button');
    if (!button) return;

    var iframe = document.createElement('iframe');
    iframe.src = 'https://www.youtube-nocookie.com/embed/' +
      encodeURIComponent(button.dataset.videoId) + '?autoplay=1';
    iframe.title = button.dataset.videoTitle;
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    // YouTube refuses to play embeds that send no referrer.
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';

    button.replaceWith(iframe);
    iframe.focus();
  });
})();
