const letters = Array.from(document.querySelectorAll('.letter'));

function setActive(letterEl){
  letters.forEach(l=>l.classList.remove('active'));
  letterEl.classList.add('active');
}

letters.forEach(l=>{
  l.addEventListener('click', ()=>setActive(l));
  l.addEventListener('keydown', (ev)=>{
    if(ev.key === 'Enter' || ev.key === ' '){
      ev.preventDefault();
      setActive(l);
    }
  });
});

// Navegación con flechas y letras
window.addEventListener('keydown', (e)=>{
  const idx = letters.findIndex(x=>x.classList.contains('active'));
  if(e.key === 'ArrowRight'){
    const next = letters[(idx+1) % letters.length];
    if(next) next.click();
  } else if(e.key === 'ArrowLeft'){
    const prev = letters[(idx-1+letters.length) % letters.length];
    if(prev) prev.click();
  } else {
    const key = e.key.toUpperCase();
    const match = letters.find(x => (x.dataset.key || x.textContent.trim()).toUpperCase() === key);
    if(match) match.click();
  }
});

// Activar primera letra al cargar
setActive(letters[0]);
