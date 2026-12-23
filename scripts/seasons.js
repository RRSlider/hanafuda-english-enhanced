// The backdrop sits behind the transparent playfield. No per-frame canvas work.
const months = ['Pine','Plum','Cherry','Wisteria','Iris','Peony','Clover','Silver grass','Chrysanthemum','Maple','Willow','Paulownia'];
const seasons = ['winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter','winter'];
function seasonFor(month,playing) {
    return playing ? seasons[month-1] : 'spring';
}
function dressTable() {
    const playing=game.state>=100 && game.month>=1 && game.month<=12;
    const season=prefs.seasonal ? seasonFor(game.month,playing) : 'classic';
    const cloth=element('cloth');
    cloth.dataset.season=season;
    cloth.classList.toggle('quiet',!prefs.drift);
    cloth.classList.toggle('playing',playing);
    element('flower').textContent=prefs.seasonal && playing ? months[game.month-1] : '';
}
if (ui) {
    const cloth=element('cloth');
    for(let i=0;i<14;i++) {
        const mote=document.createElement('i');
        mote.style.left=(i*37%100)+'%';
        mote.style.animationDelay=-(i*7%23)+'s';
        mote.style.animationDuration=(16+i%7*2)+'s';
        cloth.append(mote);
    }
    cloth.dataset.season=prefs.seasonal?'spring':'classic';
    cloth.classList.toggle('quiet',!prefs.drift);
}
