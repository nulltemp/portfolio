// ハッシュで移った先の欄（トップページの各欄の section）にフォーカスを移す（#155）。
// tabindex はプリレンダリングした HTML に入れず（ハイドレーションの不一致を避ける）、ここで付ける。
// 見た目のスクロールは vue-router の scrollBehavior に任せるので、フォーカスではスクロールさせない。
export function focusSection(hash) {
  const el = hash
    ? document.getElementById(decodeURIComponent(hash.slice(1)))
    : null;
  return focusElement(el);
}

// 別のページに移ったあと、そのページの見出し（本文の h1）にフォーカスを移す（#162）。
// トップページは h1 がアプリバーのサイト名なので、本文（#main-content）に移す。
export function focusPage() {
  const main = document.getElementById("main-content");
  return focusElement(main?.querySelector("h1") ?? main);
}

function focusElement(el) {
  if (!el) return null;
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.classList.add("section-focus-target");
  el.focus({ preventScroll: true });
  return el;
}
