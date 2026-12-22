// All artwork uses the game's logical coordinates.
function plaque(x,y,w,h,fill,ornate=false) {
    const c=context;
    c.save(); c.scale(R,R);
    const cut=ornate?13:Math.min(7,h/6);
    function path(i) {
        c.beginPath();
        const a=x+i,b=y+i,z=x+w-i,t=y+h-i,u=cut-i*.38;
        c.moveTo(a+u,b); c.lineTo(z-u,b); c.lineTo(z,b+u); c.lineTo(z,t-u);
        c.lineTo(z-u,t); c.lineTo(a+u,t); c.lineTo(a,t-u); c.lineTo(a,b+u); c.closePath();
    }
    path(0); c.fillStyle=fill; c.shadowColor='#1b100b55'; c.shadowBlur=8*R; c.shadowOffsetY=3*R;
    c.fill(); c.shadowColor='transparent'; c.strokeStyle='#eac784'; c.lineWidth=1.6; c.stroke();
    if(ornate){path(6);c.strokeStyle='#d1a76388';c.lineWidth=1;c.stroke()}
    c.restore();
}
function blossom(x,y,size) {
    const c=context;c.save();c.translate(x*R,y*R);c.scale(size*R,size*R);
    c.fillStyle='#edc781';
    for(let i=0;i<5;i++){c.rotate(Math.PI*2/5);c.beginPath();c.ellipse(0,-.58,.32,.44,0,0,Math.PI*2);c.fill()}
    c.fillStyle='#9b3428';c.beginPath();c.arc(0,0,.19,0,Math.PI*2);c.fill();c.restore();
}
function drawControl(btn) {
    const {x,y,w,h}=btn,c=context;
    const label=String(btn.text).replace(/^>  |  <$/g,'').replace('✘','Off').replace('✔','On');
    const primary=btn===title_button[0]||btn===start_button||btn===koi_button;
    const focused=btn.press_func && btn.include(mouse);
    const panel=!label && w>=400;
    const plain=btn===devSource;
    const ink='#132e32', cream='#fff3d8',red='#9f3226';
    c.save(); c.textAlign='center'; c.textBaseline='middle';
    if(btn===banner) {
        if(h<3){c.restore();return}
        if(btn.textColor.startsWith('rgba')) c.globalAlpha=Math.min(1,Math.max(0,parseFloat(btn.textColor.split(',')[3])));
        plaque(x,y,w,h,red);
    } else if(!plain) {
        const light=btn.press_func && !primary && btn!==settings_button[2] && !focused;
        plaque(x,y,w,h,panel?'#112c31':focused?'#ab412d':primary||btn===settings_button[2]?red:light?'#f9e9c6':ink,panel);
        if(primary){blossom(x+19,y+h/2,7);blossom(x+w-19,y+h/2,7)}
        if(light)c.fillStyle=ink;
        else c.fillStyle=cream;
    }
    if(plain||btn===banner)c.fillStyle=cream;
    const size=plain?15:btn===banner?40:btn.fontsize===40?27:Math.min(btn.fontsize,21);
    c.font='600 '+size*R+'px "IBM Plex Serif", Georgia, serif';
    if(btn.vertical) {
        for(let i=0;i<label.length;i++) c.fillText(label[i],(x+w/2)*R,(y+h/2+(i+.5-label.length/2)*size)*R);
    } else if(label) c.fillText(label,(x+w/2)*R,(y+h/2)*R,(w-(primary?56:12))*R);
    c.restore();
}
