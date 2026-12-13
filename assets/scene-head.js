/* ===== Subject theme classes for inner pages (keeps header compact & clean so the interactive Explore stage takes centre stage). ===== */
(function(){
  const B=document.body.classList;
  const kind=B.contains('theme-bio')?'bio':B.contains('theme-chem')?'chem':B.contains('theme-forces')?'forces':B.contains('theme-mag')?'mag':
    B.contains('maths')?(document.querySelector('script[src^="area-widgets"]')?'area':document.querySelector('script[src^="fd-widgets"]')?'frac':'maths'):null;
  if(!kind) return;
  document.body.classList.add('lh-scene','lh-'+kind);
})();
