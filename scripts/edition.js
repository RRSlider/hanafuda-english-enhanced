// AI-assisted changes to C-W-Z's Hanafuda. All edition data stays local.
const levels = ['Tutor','Casual','Tactical','Strategic','Expert'];
const slot = 'koi.turn.v1', archive = 'koi.history.v1', optionsKey = 'koi.options.v1';
const defaults = {seasonal:true, drift:true, fair:true, labels:false, cards:25, wins:20};
const ui = typeof document.createElement === 'function';
const element = id => document.getElementById(id);
const panel = ui ? element('panel') : null;
let storageFailed = false;
function readSave(key) {
    try { return JSON.parse(localStorage.getItem(key)); }
    catch { return null; }
}
function writeSave(key,value) {
    try {
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key,JSON.stringify(value));
    } catch { storageFailed = true; }
}
function validProfile(model,obj) {
    function matches(a,b) {
        if (typeof a === 'boolean') return typeof b === 'boolean';
        if (typeof a === 'number') return Number.isSafeInteger(b) && b>=0 && b<=1e10;
        return b && typeof b==='object' && Array.isArray(a)===Array.isArray(b)
            && Object.keys(a).length===Object.keys(b).length
            && Object.keys(a).every(k=>Object.hasOwn(b,k) && matches(a[k],b[k]));
    }
    return !!matches(model,obj) && obj.cpuLevel<=4 && [1,3,6,12].includes(obj.MAXMONTH)
        && [250,400].includes(obj.animationTime) && obj.yaku_score.every(n=>n>=1 && n<=20)
        && !(obj.seven_bonus && obj.koi_bonus);
}
let prefs = {...defaults,...readSave(optionsKey)}, rounds = [], lastState = '';
function riskLines() {
    const score = player[0].score, calls = player[0].koi_time+player[1].koi_time;
    const mult = data.seven_bonus && score>=7 ? 2 : data.koi_bonus ? calls+1 : 1;
    return ['Stop for '+score*mult+' points'+(mult>1?' ('+score+' × '+mult+')':''),
        'If the computer wins, you get 0.'+(data.koi_bonus?' Next payout ×'+(calls+2)+'.':'')];
}
function roundSummary() {
    const p = player[game.winner];
    if (!p) return NUMBER[game.month]+' · Draw';
    const parts = p.yaku.map((n,i)=>n ? yaku_name[i]+' '+n+' × '+data.yaku_score[i] : '').filter(Boolean);
    const paid = p.money[game.month-1];
    return NUMBER[game.month]+' · '+(game.winner?'CPU':'You')+' · '+parts.join(' + ')+
        ' → '+p.score+' × '+(paid/p.score||1)+' = '+paid+' pts';
}
function finishHistory() {
    const entry = {date:new Date().toLocaleDateString(), level:levels[data.cpuLevel],
        mode:prefs.fair?'Fair':'Classic', scores:player.map(p=>p.total_money), rounds};
    writeSave(archive,[entry,...(readSave(archive)||[])].slice(0,30));
    writeSave(slot,null);
}
// Check the entire snapshot before changing any live game objects.
function validTurn(s) {
    const list = (a,n) => Array.isArray(a) && a.length===n;
    const id = n => Number.isInteger(n) && n>=0 && n<48;
    const counts = a => a.every(n=>Number.isSafeInteger(n) && n>=0);
    const g=s?.game;
    if (!g || ![103,106,108,112].includes(g.state) || !validProfile(data,s.data)
        || !Number.isInteger(g.month) || g.month<1 || g.month>s.data.MAXMONTH
        || ![0,1].includes(g.first) || !Number.isInteger(g.round)
        || typeof s.fair!=='boolean' || !Array.isArray(s.rounds)
        || !s.rounds.every(x=>typeof x==='string') || !Array.isArray(s.movingCard)
        || !list(s.card,48) || !s.card.every((c,i)=>c?.ID===i &&
            [c.px,c.py,c.scaleX,c.place].every(Number.isFinite))
        || !list(s.field?.card,12) || !s.field.card.every(x=>x===-1 || id(x))
        || !Array.isArray(s.deck) || !list(s.player,2)) return false;
    const ids=[...s.deck,...s.field.card.filter(id)];
    for (const [i,p] of s.player.entries()) {
        if (p?.ID!==i || !Array.isArray(p.hand) || p.hand.length>8
            || !list(p.collect,4) || !p.collect.every(Array.isArray)
            || !list(p.money,12) || !counts(p.money) || !list(p.yaku,s.data.yaku_score.length)
            || !counts(p.yaku) || !Array.isArray(p.new_yaku) || !Array.isArray(p.noticed)
            || !counts([p.score,p.total_money,p.koi_time])) return false;
        ids.push(...p.hand,...p.collect.flat());
    }
    if (g.state===106 && ids.length===47) ids.push(s.player[0].draw_cardID);
    return ids.length===48 && ids.every(id) && new Set(ids).size===48;
}
function resumeMatch() {
    const s = readSave(slot);
    if (game.state!==0) return;
    if (!validTurn(s)) {
        if (ui) element('status').textContent='Incomplete save. Start a new game to replace it.';
        return;
    }
    Object.assign(data,s.data);
    prefs.fair=s.fair;
    MOVE_TIME=data.animationTime;
    FLIP_TIME=MOVE_TIME*2;
    start_game(true);
    Object.assign(game,s.game);
    if (data.cpuLevel === 3) reset_card_val();
    Object.assign(field,s.field);
    player.forEach((p,i)=>Object.assign(p,s.player[i]));
    card.forEach((c,i)=>Object.assign(c,s.card[i]));
    deck=s.deck;
    movingCard=s.movingCard;
    rounds=s.rounds;
    time_func=next_func=startTime=null;
    guessing=false;
    canvas.onmousedown=click_func;
    set_rule_buttons();
    lastState='';
    need_draw=true;
}
function updateEdition() {
    if (!game || time_func) return;
    const key=[game.state,game.month,game.round,guessing,page].join('/');
    if (lastState===key) return;
    lastState=key;
    if (game.state===112) {
        rounds[game.month-1]=roundSummary();
        sound('wins');
    }
    if ([103,106,108,112].includes(game.state)) {
        writeSave(slot,{game,field,card,deck,player,movingCard,data,rounds,fair:prefs.fair});
    }
    if (!ui) return;
    dressTable();
    element('resume').hidden=game.state!==0 || !readSave(slot);
    element('status').textContent=storageFailed?'Saving unavailable':({
        103:'Choose a card',104:'Choose a target',106:'Match your draw',108:game.state===108 && riskLines().join(' '),
        112:rounds[game.month-1],113:'You '+player?.[0]?.total_money+' · CPU '+player?.[1]?.total_money
    }[game.state] || (prefs.fair?'Fair play':'Classic'));
}
function monthLabel(id,x,y) {
    context.save();
    context.fillStyle='#122c2d';
    context.fillRect(x*R,y*R,31*R,16*R);
    context.fillStyle='#fff3cb';
    context.font='bold '+12*R+'px serif';
    context.fillText(NUMBER[1+(id>>2)],(x+15)*R,(y+8)*R);
    context.restore();
}
let audioCtx;
function sound(type) {
    if (!audioCtx || !prefs[type]) return;
    const ctx=audioCtx,t=ctx.currentTime,g=ctx.createGain(),osc=ctx.createOscillator();
    const click=type==='cards',duration=click ? .06 : .34;
    osc.type=click?'triangle':'sine';
    osc.frequency.setValueAtTime(click?950:523,t);
    osc.frequency.exponentialRampToValueAtTime(click?110:784,t+duration*.45);
    g.gain.setValueAtTime(prefs[type]/550,t);
    g.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t+duration);
}

function add(tag,text,parent=element('content')) {
    const el=document.createElement(tag);
    el.textContent=text;
    parent.append(el);
    return el;
}
function show(title) {
    element('heading').textContent=title;
    element('content').replaceChildren();
    if (!panel.open) panel.showModal();
}
function cardName(id) {
    const special={0:'crane',4:'warbler',8:'curtain',12:'cuckoo',16:'bridge',20:'butterflies',
        24:'boar',28:'moon',29:'geese',32:'sake cup',36:'deer',40:'Rain Man',41:'swallow',44:'phoenix'};
    return NUMBER[1+(id>>2)]+' '+(special[id]||['plain','ribbon','animal','bright'][card_type[id]]);
}
function guide() {
    show('Scoring guide');
    add('p','Play a card onto the same month to capture both. If nothing matches that card, discard it onto an empty space. Then draw and match again. Stop to bank a scoring set (yaku), or call Koi-Koi to risk the round.');
    add('p','Values follow your rules. Animals, ribbons and plains earn another unit for each card above the minimum. Six and seven ribbons exclude the November ribbon. The month set uses the current round.');
    const current=4*Math.max(0,game.month-1);
    const examples=[[],[0,8,28,40,44],[0,8,28,44],[0,8,28,40],[0,8,28],[0,44,28],[0,4,8],
        [8,28,32],[8,32],[28,32],[24,36,20],[4,12,29],[1,5,9,13,17,21,25],[1,5,9,13,17,21],
        [1,5,9,21,33,37],[1,5,9],[21,33,37],[13,17,25],[current,current+1,current+2,current+3],
        [4,12,16,20,24],[1,5,13,17,21],[2,3,6,7,10,11,14,15,18,19]];
    const enabled=[data.first_priority,true,true,true,true,data.matsukiribozu,data.sugawara,data.flower_moon_sake,
        data.flower_sake,data.moon_sake,data.inoshikacho,data.five_bird,data.seven_tan,data.six_tan,
        data.akatan_aotan,data.akatan,data.aotan,data.grass,data.month_yaku,true,true,true];
    const grid=add('div','');
    grid.className='sets';
    examples.forEach((ids,i)=>{
        const box=add('section','',grid);
        add('h3',yaku_name[i]+' · '+(enabled[i]?data.yaku_score[i]+' pts':'Off'),box);
        if (!i) add('p','Dealer wins an otherwise drawn round.',box);
        if (i===11) add('p','Warbler, cuckoo and three geese.',box);
        for (const id of ids) {
            const img=add('img','',box);
            img.src='imgs/'+id+'.webp';
            img.alt=img.title=cardName(id);
        }
    });
}
function historyView() {
    show('Match history');
    const entries=readSave(archive)||[];
    if (!entries.length) add('p','Finish a match to see its scoring breakdown here.');
    for (const e of entries) {
        const row=add('details','');
        add('summary',e.date+' · '+e.level+' · '+e.mode+' · You '+e.scores[0]+' – '+e.scores[1]+' CPU',row);
        for (const line of e.rounds) add('p',line,row);
    }
}
function optionsView() {
    show('Table options');
    for (const [key,label] of Object.entries({seasonal:'Seasonal table',drift:'Drifting petals and lights',fair:'Fair play',labels:'Month labels',cards:'Card volume',wins:'Round chime volume'})) {
        const row=add('label',label);
        const input=add('input','',row);
        const toggle=typeof defaults[key]==='boolean';
        input.type=toggle?'checkbox':'range';
        if (toggle) input.checked=prefs[key];
        else input.value=prefs[key];
        input.disabled=key==='fair' && game.state>=100;
        input.oninput=()=>{
            prefs[key]=toggle?input.checked:Number(input.value);
            writeSave(optionsKey,prefs);
            set_rule_buttons();
            need_draw=true;
            lastState='';
        };
        if (!toggle) input.onchange=()=>sound(key);
    }
    add('p','Fair play keeps the shuffled draw order and hides your hand from the search AI. Turn it off before a match for Classic mode, which allows the AI to see hidden cards and enables the draw adjustment rule.');
    add('p','Press A for available actions, G for scoring, and Escape to close a panel. Use Tab and Enter to choose an action.');
    add('p','Standard controller · A opens Actions or confirms, B closes, Y opens the guide, Start opens Options. Use the D-pad or left stick to move and adjust volume. Shoulder buttons scroll long guides.');
}
function tableClick(x,y) {
    const rect=canvas.getBoundingClientRect();
    canvas.onmousedown({button:0,target:canvas,clientX:rect.left+padX+x*scaleRate,clientY:rect.top+padY+y*scaleRate});
}
function actions() {
    show('Available actions');
    const action=(text,fn)=>{
        const b=add('button',text);
        b.onclick=()=>{panel.close();fn();};
    };
    const button=(b,label=b.text)=>action(label,()=>b.press_func());
    const s=game.state;
    if (time_func) return add('p','Animation in progress. Press A again after it finishes.');
    if (guessing) {
        guess_card.forEach((c,i)=>action(i?'Right card':'Left card',()=>tableClick(c.px+20,c.py+30)));
    } else if (!s) {
        if (readSave(slot)) action('Resume',resumeMatch);
        title_button.forEach(b=>button(b));
    }
    else if (s<100) {
        if (s===1) {
            button(start_button,'Start match');
            rule_text[page].forEach((label,i)=>button(rule_button[page][i],label+' · '+rule_button[page][i].text));
        }
        if (s===4) [animation_button,...settings_button].forEach(b=>button(b));
        if (s===1 || s===2) {
            if (page) button(page_button[0],'Previous page');
            if (page<(s===1?rule_text.length:2)-1) button(page_button[1],'Next page');
        }
        button(back_button,'Back');
    } else if (s===103) {
        add('p','On the table · '+field.card.filter(i=>i>=0).map(cardName).join(', '));
        player[0].hand.forEach(id=>action(cardName(id),()=>tableClick(card[id].px+15,card[id].py+40)));
    } else if (s===104 || s===106) {
        const p=player[0], id=s===106?p.draw_cardID:p.hand[p.selected_handID];
        add('p','Match '+cardName(id));
        field.card.forEach((f,i)=>{
            if ((s===104 && p.needToThrow && f===-1) || (f>=0 && (f>>2)===(id>>2)))
                action(f<0?'Discard to space '+(i+1):cardName(f),()=>tableClick(Field.X(i)+20,Field.Y(i)+30));
        });
        if (s===104) action('Reselect',()=>tableClick(1,1));
    } else if (s===108) {
        add('p',riskLines().join(' '));
        button(end_button);button(koi_button);
    } else if (s===112) {
        add('p',roundSummary());
        button(game.month===data.MAXMONTH?to_result_button:next_month_button);
    } else if (s===113) button(home_button);
    else add('p','Waiting for the computer.');
    element('content').querySelector('button')?.focus();
}
if (ui) {
    element('guide').onclick=guide;
    element('options').onclick=optionsView;
    element('historyBtn').onclick=historyView;
    element('resume').onclick=resumeMatch;
    element('actions').onclick=actions;
    document.addEventListener('keydown',e=>{
        if (e.ctrlKey||e.metaKey||e.altKey||e.repeat||panel.open||!game) return;
        if (e.key.toLowerCase()==='a') actions();
        if (e.key.toLowerCase()==='g') guide();
    });
    function unlock() {
        if (window.AudioContext) {
            audioCtx ??= new AudioContext();
            if (audioCtx.state==='suspended') audioCtx.resume();
        }
    }
    document.addEventListener('pointerdown',unlock,{once:true});
    document.addEventListener('keydown',unlock,{once:true});
}
