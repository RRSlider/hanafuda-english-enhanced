let trace=[];
let seed=42; Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2**32)
window.onload()
const profile=JSON.parse(JSON.stringify(data));
check(validProfile(data,profile) && !validProfile(data,{...profile,cpuLevel:99}) && !validProfile(data,{...profile,yaku_score:[]}),"profile validation")
writeSave(slot,{data:profile});
resumeMatch();
check(game.state===0,'incomplete save changed the game');
writeSave(slot,null);
function points(ids){const p=new Player(0);for(const id of ids)p.collect[card_type[id]].push(id);p.check_yaku();return p.score}
const cup=[2,3,6,7,10,11,14,15,18,32],lights=[0,8,28,44];
check(points(cup)===0 && points(lights)===8,"standard scoring");
data.light_accumulate=data.kiku_dross=true;
check(points(cup)===1 && points(lights)===13 && points([...lights,40])===30,"optional scoring");
data.init();
function click(x,y){canvas.onmousedown({button:0,clientX:x,clientY:y,target:canvas})}
function button(b){click(b.x+b.w/2,b.y+b.h/2)}
function fld(i){click(Field.X(i)+20,Field.Y(i)+30)}
function check(b,msg){if(!b)throw Error(msg)}
function intact(){
 const ids=[...deck,...field.card.filter(x=>x>=0),...player.flatMap(p=>p.hand.concat(p.collect.flat()))]
 check(ids.length===48&&new Set(ids).size===48&&ids.every(i=>i>=0&&i<48),'card integrity')
}
async function match(level,months,adjust,n){
 seed=n;data.cpuLevel=level;data.MAXMONTH=months;data.adjust_deck=adjust;
 button(title_button[0]);button(start_button);click(375,337)
 let delayed=false
 let rounds=0,choices=0,kois=0,step=0
 for(;step<80000;step++){
  if(step>0){trace.push([step,game.state,time_func?.name,next_func?.name,pending(),startTime,performance.now()]);if(trace.length>8)trace.shift()}
  if(!delayed && game.state===102){for(let delay=0;delay<12;delay++)tick();delayed=true}
  animate(tick());await Promise.resolve();await Promise.resolve()
  if(guessing||time_func||pending()) continue
  updateEdition()
  if ([103,106,108,112].includes(game.state)) {
    const saved=readSave(slot)
    check(validTurn(saved),'invalid checkpoint '+game.state)
    saved.card.pop()
    check(!validTurn(saved),'missing card accepted')
  }
  let p=player[0]
  switch(game.state){
   case gameState.player_select_hand:{
    intact()
    if (step && p.hand.length===8) {game.state=0;resumeMatch();p=player[0];check(game.state===103,"resume");intact()}
    let opts=p.hand.map(id=>[id,field.card.findIndex(f=>f>=0&&(f>>2)===(id>>2))])
    let [id,j]=opts.find(x=>x[1]>=0)||opts[0]
    click(card[id].px+15,card[id].py+40);check(game.state===104,'hand')
    fld(j<0?field.card.indexOf(-1):j);check(game.state!==104,'field');break}
   case gameState.player_choose_card:choices++;fld(field.card.findIndex(f=>f>=0&&(f>>2)===(p.draw_cardID>>2)));break
   case gameState.player_decide_koi:if(p.koi_time===0&&p.hand.length>1&&p.score<6){kois++;button(koi_button)}else button(end_button);break
   case gameState.month_end:
    intact();rounds++
    for(const q of player)check(q.total_money===q.money.reduce((a,b)=>a+b,0),'score mismatch')
    button(game.month===months?to_result_button:next_month_button);break
   case gameState.game_result:{
    check(readSave(archive)[0].rounds.length===months && !readSave(slot),'history')
    check(rounds===months,'rounds');check(game.winner===(p.total_money===player[1].total_money?-1:Number(p.total_money<player[1].total_money)),'winner')
    let result=[level,months,adjust,n,...player.map(p=>p.total_money),choices,kois]
    button(home_button);check(game.state===0,'return');return result}
   default:log(trace);throw Error('stuck '+game.state)
  }
 }
 throw Error('timeout '+game.state)
}
(async()=>{for(let l of processArgs.map(Number))for(let [m,a,n] of [[1,true,12],[3,false,35],[6,true,63],[12,true,101],[12,false,202]])log((await match(l,m,a,n)).join(','))
})()
check(Array.from({length:12},(_,i)=>seasonFor(i+1,true)).join(' ')==='winter spring spring spring summer summer summer autumn autumn autumn winter winter','season boundaries')
for (const [k,index] of [0,1,2,3,9,12,13,14,15,4,5].entries()) {
 const pad={buttons:Array.from({length:16},(_,i)=>({pressed:i===index})),axes:[0,0]};
 check(padButtons(pad).findIndex(Boolean)===k,'controller button '+index)
}
check(padButtons({buttons:[],axes:[0,-1]})[5],'stick up')
