// Standard Gamepad layout. One action per press, including on reconnect.
function padButtons(pad) {
    const down=i=>pad.buttons[i]?.pressed;
    return [down(0),down(1),down(2),down(3),down(9),
        down(12)||pad.axes[1]<-.6,down(13)||pad.axes[1]>.6,
        down(14)||pad.axes[0]<-.6,down(15)||pad.axes[0]>.6,down(4),down(5)].map(Boolean);
}
function padCommand(key) {
    if (!panel.open) {
        if (key===0 || key===2) actions();
        if (key===3) guide();
        if (key===4) optionsView();
        if (key===1 && game.state>0 && game.state<100) back_to_title();
        return;
    }
    if (key===1) return panel.close();
    if (key===9 || key===10) {
        panel.scrollBy(0, panel.clientHeight*(key===9 ? -.7 : .7));
        return;
    }
    const items=[...panel.querySelectorAll('button,input,summary')]
        .filter(el=>!el.disabled && el.getClientRects().length);
    const pos=items.indexOf(document.activeElement);
    const item=items[pos];
    if (key===0) return item?.click();
    if (key<5 || !items.length) return;
    const step=key===5 || key===7 ? -1 : 1;
    if (key>=7 && item?.type==='range') {
        item.value=Number(item.value)+5*step;
        item.dispatchEvent(new Event('input'));
    } else {
        const next=items[(Math.max(pos,0)+step+items.length)%items.length];
        next.focus();
        next.scrollIntoView({block:'nearest'});
    }
}
if (ui && navigator.getGamepads) {
    let previous=null, active=-1;
    function pollPad() {
        if (document.hidden || !document.hasFocus()) { previous=null; return; }
        let pad;
        try { pad=Array.from(navigator.getGamepads()).find(p=>p?.connected && p.mapping==='standard'); }
        catch { clearInterval(timer); return; }
        if (!pad) { previous=null; return; }
        const current=padButtons(pad);
        const key=previous && active===pad.index ? current.findIndex((b,i)=>b&&!previous[i]) : -1;
        previous=current;
        active=pad.index;
        if (key>=0 && game && UI_created) padCommand(key);
    }
    let timer;
    function connect() {
        if (!timer) timer=setInterval(pollPad,50);
    }
    window.addEventListener('gamepadconnected',connect);
    window.addEventListener('gamepaddisconnected',()=>{
        previous=null;
        if (!Array.from(navigator.getGamepads()).some(p=>p?.connected)) {
            clearInterval(timer);
            timer=null;
        }
    });
    try { if (Array.from(navigator.getGamepads()).some(Boolean)) connect(); }
    catch { /* Gamepad access may be disabled by the browser. */ }
}
