(function protectPublishedContent() {
  const style = document.createElement('style');
  style.textContent = 'body,body *{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important}img,picture,a{-webkit-user-drag:none}body :is(input,textarea,select,[contenteditable]:not([contenteditable=false])),body [contenteditable]:not([contenteditable=false]) *{-webkit-user-select:text!important;user-select:text!important;-webkit-touch-callout:default!important}';
  document.head.appendChild(style);
  function protect(event) {
    const target = event.target;
    if (target instanceof Element && (target.isContentEditable || target.closest('input,textarea,select'))) return;
    if (event.type === 'keydown' && (!(event.ctrlKey || event.metaKey) || !['c','x','s','a','insert'].includes(event.key.toLowerCase()))) return;
    event.preventDefault();
  }
  for (const type of ['contextmenu','dragstart','selectstart','copy','cut','keydown']) {
    document.addEventListener(type, protect, true);
  }
})();