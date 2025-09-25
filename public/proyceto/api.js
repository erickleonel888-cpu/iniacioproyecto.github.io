// api.js — ejemplo de fetch para enviar/obtener scores

window.apiGetTopScores = async function(){
  try{
    const res = await fetch('/api/scores');
    if (!res.ok) throw new Error('Error al obtener scores');
    return await res.json();
  }catch(err){
    console.warn('apiGetTopScores:', err);
    return [];
  }
}

window.apiSubmitScore = async function({name, score, level}){
  try{
    const res = await fetch('/api/scores', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({
        name,
        score,
        level,
        date:new Date().toISOString()
      })
    });
    if (!res.ok) throw new Error('Error al enviar score');
    return await res.json();
  }catch(err){
    console.warn('apiSubmitScore:', err);
    return null;
  }
}
