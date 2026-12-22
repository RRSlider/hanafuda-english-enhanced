// Local English edition, adapted from C-W-Z Hanafuda.
/* home page */
const title_button_text = ['Play', 'Stats', 'Settings'];
let title_button = new Array(title_button_text.length);
let devSource;
let back_button;
let setting_panel;
let settings_button = new Array(3);
const settings_button_text = ["Import data","Export data","Delete data"];
let page = 0;
let page_button = new Array(2);
let statistic_panel;
let start_button;
let choose_rule_panel;
let rule_button;
// 月
let month_panel;
// 文
let score_panel = new Array(2);
// when ask player for koikoi
let koi_panel;
let end_button;
let koi_button;
let banner;
// when game end -> show yaku and score
let yaku_panel;
let next_month_button;
let to_result_button;
let result_panel;
let home_button;
let UI_created = false;


function drawTitle() {
    // draw Card Images
    const gap = 120, h = 195;
    draw_rotate_card_large( 0, SCREEN_W/2 - gap * 1.8, h      , -Math.PI/ 8);
    draw_rotate_card_large( 8, SCREEN_W/2 - gap      , h - 30 , -Math.PI/16);
    draw_rotate_card_large(44, SCREEN_W/2 + gap * 1.8, h      ,  Math.PI/ 8);
    draw_rotate_card_large(40, SCREEN_W/2 + gap      , h - 30 ,  Math.PI/16);
    draw_rotate_card_large(28, SCREEN_W/2            , h - 45, 0);

    plaque(380,220,440,145,'#112c31',true);
    context.fillStyle='#fff2d1';
    context.font='600 '+64*R+'px "IBM Plex Serif", serif';
    context.fillText('Hanafuda',600*R,274*R);
    context.font='italic '+30*R+'px "IBM Plex Serif", serif';
    context.fillStyle='#f0c583';
    context.fillText('Koi-Koi',600*R,329*R);
    blossom(502,328,9); blossom(698,328,9);
}

function create_UI() {
    let w, h;
    /* title */
    w = 224, h = 50;
    title_button[0] = new Button(SCREEN_W/2-w/2, SCREEN_H/2+(h+10)*1, w, h, 0, title_button_text[0], 40, show_choose_rules, '', '', 'black');
    title_button[1] = new Button(SCREEN_W/2-w/2, SCREEN_H/2+(h+10)*2, w, h, 0, title_button_text[1], 40, show_statistics, '', '', 'black');
    title_button[2] = new Button(SCREEN_W/2-w/2, SCREEN_H/2+(h+10)*3, w, h, 0, title_button_text[2], 40, show_settings, '', '', 'black');

    back_button = new Button(SCREEN_W/2-w/2, SCREEN_H/2+(h+10)*4, w, h, 0, 'Back', 40, back_to_title, '', '', 'black');

    /* 開發者 */
    w = FONT_SIZE*6, h = FONT_SIZE * 2;
    devSource = new Button(SCREEN_W - w, SCREEN_H - h, w, h, 0, '©C-W-Z', FONT_SIZE, ()=>{window.open('https://github.com/C-W-Z/hanafuda/','blank');}, '', '', 'black');

    /* settings */
    w = 500, h = 364;
    setting_panel = new Button(SCREEN_W/2-w/2, SCREEN_H/2-h/2, w, h, 10);
    w = 350, h = 50;
    animation_button = new Button(SCREEN_W/2-w/2, setting_panel.y+setting_panel.h/2-h*2.75, w, h, 10, `Animation speed  ·  ${(MOVE_TIME==normalMoveTime?'Normal':'Fast')}`, FONT_SIZE, changeAnimationTime, 'lightgray');
    settings_button[0] = new Button(SCREEN_W/2-w/2, setting_panel.y+setting_panel.h/2-h*1.25, w, h, 10, settings_button_text[0], FONT_SIZE, uploadData, 'lightgray');
    settings_button[1] = new Button(SCREEN_W/2-w/2, setting_panel.y+setting_panel.h/2+h*0.25, w, h, 10, settings_button_text[1], FONT_SIZE, downloadData, 'lightgray');
    settings_button[2] = new Button(SCREEN_W/2-w/2, setting_panel.y+setting_panel.h/2+h*1.75, w, h, 10, settings_button_text[2], FONT_SIZE, deleteData, 'red','black','red');

    w = 40, h = 50;
    page_button[0] = new Button(0, 0, w, h, 5, '<', 32, ()=>{page--;need_draw=true;});
    page_button[1] = new Button(0, 0, w, h, 5, '>', 32, ()=>{page++;need_draw=true;});

    w = 940, h = 500;
    statistic_panel = new Button(SCREEN_W/2-w/2, SCREEN_H/2-h/2-20, w, h, 10);

    /* choose rules */
    w = back_button.w, h = back_button.h;
    start_button = new Button(SCREEN_W/2-w/2, SCREEN_H/2+(h+10)*3, w, h, 0, 'Play', 40, start_game, '', '', 'black');
    w = 800, h = 450;
    choose_rule_panel = new Button(SCREEN_W/2-w/2, SCREEN_H/2-h/2-start_button.h-10, w, h, 10);

    rule_button = new Array(rule_text.length);
    for (let i = 0; i < rule_text.length; i++)
        rule_button[i] = new Array(rule_text[i].length);

    const fontsize = 30;
    w = 156, h = fontsize + 2;
    const padding = 50, rx = choose_rule_panel.x + choose_rule_panel.w - w - padding;
    for (let p = 0; p < rule_text.length; p++)
        for (let i = 0; i < rule_text[p].length; i++)
            rule_button[p][i] = new Button(rx, choose_rule_panel.y+padding + (choose_rule_panel.h-padding*2-fontsize)/(rule_text[p].length-1) * i, w, h, 5, '', FONT_SIZE, ()=>{rule_change(i)}, 'lightgray');

    set_rule_buttons();
    rule_button[5][3].text = rule_button[5][4].text = 'Unavailable';
    rule_button[5][3].borderColor = rule_button[5][4].borderColor = '';

//#region in game UI
    // 文
    w = 60, h = 35;
    score_panel[CPU] = new Button(5, 5, w, h, 5, '0 pts', 20);
    score_panel[PLR] = new Button(5, SCREEN_H-h-5, w, h, 5, '0 pts', 20);
    // the size of panel of decide koi
    w = 560, h = 240;
    koi_panel = new Button(SCREEN_W/2-w/2, SCREEN_H/2-h/2, w, h, 10);
    end_button = new Button(SCREEN_W/2-w/2+w/8-w/24, SCREEN_H/2 + h/8, w/3, h/4, 10, "Stop", 24, ()=>{player_win_month(PLR);}, 'lightgray');
    koi_button = new Button(SCREEN_W/2+w/2-w/8+w/24-w/3, SCREEN_H/2 + h/8, w/3, h/4, 10, "Koi-Koi", 24, ()=>{koikoi(PLR);}, 'lightgray');
    // the size of banner
    w = SCREEN_W + 20, h = 100;
    banner = new Button(-10, SCREEN_H/2-h/2, w, h, 0, '', 52, null);
    // the size of the panel of showing yaku and score
    w = 400, h = 400;
    yaku_panel = new Button(SCREEN_W/2-w/2, SCREEN_H/2-h/2 - 50/2, w, h, 10);
    // the size of restart button
    w = 400, h = 50;
    next_month_button = new Button(yaku_panel.x, yaku_panel.y+yaku_panel.h + 5, yaku_panel.w, h, 10, 'Next round', FONT_SIZE, start_month);
    to_result_button = new Button(yaku_panel.x, yaku_panel.y+yaku_panel.h + 5, yaku_panel.w, h, 10, 'Results', FONT_SIZE, result_game);
    // the size of  result panel
    w = 400, h = 480;
    result_panel = new Button(SCREEN_W/2-w/2, SCREEN_H/2-h/2, w, h, 10);
    w = 400, h = 50;
    home_button = new Button(result_panel.x, result_panel.y+result_panel.h + 5, result_panel.w, h, 10, 'Home', FONT_SIZE, back_to_title);
//#endregion
    UI_created = true;
}

function check_hover_home_buttons() {
    for (let i = 0; i < title_button.length; i++)
        title_button[i].text = title_button[i].include(mouse) ? ('>  ' + title_button_text[i] + '  <') : title_button_text[i];
    start_button.text = start_button.include(mouse) ? '>  Play  <' : 'Play';
    back_button.text = back_button.include(mouse) ? '>  Back  <' : 'Back';
    devSource.textColor = devSource.include(mouse) ? 'gold' : 'black';
    need_draw = true;
}

function back_to_title() {
    game.state = gameState.title;
    canvas.onmousemove = function (e) {
        updateMouseXY(e);
        check_hover_home_buttons();
    }
    need_draw = true;
}

function show_settings() {
    game.state = gameState.settings;
    need_draw = true;
}

function show_statistics() {
    page = 0;
    page_button[0].x = statistic_panel.x-page_button[0].w-20;
    page_button[1].x = statistic_panel.x+statistic_panel.w+20;
    page_button[0].y = page_button[1].y = statistic_panel.y+statistic_panel.h/2-page_button[0].h/2;
    game.state = gameState.statistic;
    need_draw = true;
}

const statistic_text = [
    [['Matches','Rounds','Points','Best match','Best round','Avg. points','Scored 7+','Opponent scored 7+','Koi-Koi rate','Koi-Koi wins','Opponent Koi-Koi failures'],
    ['Wins','Losses','Win rate','Rounds won','Rounds lost','Round win rate','Win streak','Loss streak','Round win streak','Round loss streak']],
    [["Five brights","Four brights","Four brights with rain","Three brights","Pine, Paulownia and Moon","Pine, Plum and Cherry","Flower and moon viewing","Flower viewing","Moon viewing","Boar-Deer-Butterfly","Five birds"],
    ["Seven ribbons","Six ribbons","Red and blue ribbons","Red poetry ribbons","Blue ribbons","Grass ribbons","Month set","Animals","Ribbons","Plain cards","Dealer wins a draw"]]
];

function draw_statistics() {
    statistic_panel.draw();
    context.fillStyle='#efc481'; context.font='600 '+18*R+'px "IBM Plex Serif", serif';
    context.fillText(page?'Scoring sets   ·   2 / 2':'Your record   ·   1 / 2',600*R,(statistic_panel.y+23)*R);

    context.fillStyle = '#fff2d7';
    const fontsize = 30;
    context.textAlign = 'left';
    context.font = 23 * R + "px 'IBM Plex Serif', sans-serif";
    const lx = SCREEN_W/4+SCREEN_W/16, rx = SCREEN_W*3/4-SCREEN_W/16, y = 120, xgap = 200, ygap = fontsize + 10;

    for (let i = 0; i < statistic_text[page][0].length; i++)
        context.fillText(statistic_text[page][0][i], (lx-xgap)*R, (y+ygap*i)*R, 270*R);
    for (let i = 0; i < statistic_text[page][1].length; i++)
        context.fillText(statistic_text[page][1][i], (rx-xgap)*R, (y+ygap*i)*R, 270*R);

    context.textAlign = 'right';

    const text = [
        [[
            `${data.battleTime}`,
            `${data.battleMonth}`,
            `${data.totalMoney[PLR]} pts`,
            `${data.maxTotalMoney[PLR]} pts`,
            `${data.maxMoneyMonth[PLR]} pts`,
            `${data.battleMonth > 0 ? (data.totalMoney[PLR] / data.battleMonth).toFixed(1) : 0} pts`,
            `${data.battleMonth > 0 ? (100 * data.sevenUpTime[PLR] / data.battleMonth).toFixed(1) : 0}%`,
            `${data.battleMonth > 0 ? (100 * data.sevenUpTime[CPU] / data.battleMonth).toFixed(1) : 0}%`,
            `${data.canKoiTime[PLR]   > 0 ? (100 * data.totalKoiTime[PLR] / data.canKoiTime[PLR]).toFixed(1) : 0}%`,
            `${data.totalKoiTime[PLR] > 0 ? (100 * data.koiSucessTime[PLR] / data.totalKoiTime[PLR]).toFixed(1) : 0}%`,
            `${data.totalKoiTime[CPU] > 0 ? (100 * (1 - data.koiSucessTime[CPU] / data.totalKoiTime[CPU])).toFixed(1) : 0}%`
        ],[
            `${data.totalWin[PLR]}`,
            `${data.totalWin[CPU]}`,
            `${data.battleTime > 0 ? (100 * data.totalWin[PLR] / data.battleTime).toFixed(1) : 0}%`,
            `${data.winMonth[PLR]}`,
            `${data.winMonth[CPU]}`,
            `${data.battleMonth > 0 ? (100 * data.winMonth[PLR] / data.battleMonth).toFixed(1):0}%`,
            `${data.totalMaxStreak[PLR]}`,
            `${data.totalMaxStreak[CPU]}`,
            `${data.maxStreakMonth[PLR]}`,
            `${data.maxStreakMonth[CPU]}`
        ]],
        [[
            `${data.yakuTime[PLR][1]}`,
            `${data.yakuTime[PLR][2]}`,
            `${data.yakuTime[PLR][3]}`,
            `${data.yakuTime[PLR][4]}`,
            `${data.yakuTime[PLR][5]}`,
            `${data.yakuTime[PLR][6]}`,
            `${data.yakuTime[PLR][7]}`,
            `${data.yakuTime[PLR][8]}`,
            `${data.yakuTime[PLR][9]}`,
            `${data.yakuTime[PLR][10]}`,
            `${data.yakuTime[PLR][11]}`
        ],[
            `${data.yakuTime[PLR][12]}`,
            `${data.yakuTime[PLR][13]}`,
            `${data.yakuTime[PLR][14]}`,
            `${data.yakuTime[PLR][15]}`,
            `${data.yakuTime[PLR][16]}`,
            `${data.yakuTime[PLR][17]}`,
            `${data.yakuTime[PLR][18]}`,
            `${data.yakuTime[PLR][19]}`,
            `${data.yakuTime[PLR][20]}`,
            `${data.yakuTime[PLR][21]}`,
            `${data.yakuTime[PLR][0]}`
        ]]
    ];

    for (let i = 0; i < text[page][0].length; i++)
        context.fillText(text[page][0][i], (lx+xgap)*R, (y+ygap*i)*R, 270*R);
    for (let i = 0; i < text[page][1].length; i++)
        context.fillText(text[page][1][i], (rx+xgap)*R, (y+ygap*i)*R, 270*R);

    context.textAlign = 'center';

    if (page > 0)
        page_button[0].draw();
    if (page < 1)
    page_button[1].draw();
}

function show_choose_rules() {
    page = 0;
    page_button[0].x = choose_rule_panel.x-page_button[0].w-20;
    page_button[1].x = choose_rule_panel.x+choose_rule_panel.w+20;
    page_button[0].y = page_button[1].y = choose_rule_panel.y+choose_rule_panel.h/2-page_button[0].h/2;
    game.state = gameState.choose_rules;
    need_draw = true;
}

const rule_text = [
    ['Computer level','Rounds','All four cards of the current month','Next dealer','Dealer wins a draw','Scoring bonus'],
    ['Flower and moon viewing','Flower viewing','Moon viewing','Rain Man cancels single viewings','Phoenix cancels single viewings','Single viewings count only as bonuses','Add single and combined viewing scores'],
    ['Five brights','Four brights','Four brights with rain','Three brights','Combine bright scores'],
    ['Pine, Paulownia and Moon','Pine, Plum and Cherry','Boar-Deer-Butterfly','Five birds','Grass ribbons','Sake cup can also count as a plain card'],
    ['Red and blue ribbons','Red poetry ribbons','Blue ribbons','Add red, blue and combined scores','Seven ribbons','Six ribbons','Add regular and special ribbon scores'],
    ['Animals','Ribbons','Plain cards','Four of a kind','Four pairs','Require 3 points to stop or call Koi-Koi','Adjust draws to balance captures']
];

function draw_choose_rules() {
    choose_rule_panel.draw();
    context.fillStyle='#efc481'; context.font='600 '+18*R+'px "IBM Plex Serif", serif';
    context.fillText(['Match rules','Sake cup','Bright cards','Special sets','Ribbons','Other rules'][page]+'   ·   '+(page+1)+' / 6',600*R,(choose_rule_panel.y+27)*R);
    start_button.draw();
    back_button.draw();
    if (page > 0)
        page_button[0].draw();
    if (page < rule_text.length-1)
        page_button[1].draw();

    context.fillStyle = '#fff2d7';
    const fontsize = 30;
    context.textAlign = 'left';
    context.font = 23 * R + "px 'IBM Plex Serif', sans-serif";

    const padding = 50, lx = choose_rule_panel.x + padding, y = choose_rule_panel.y, h = choose_rule_panel.h;
    for (let i = 0; i < rule_text[page].length; i++)
        context.fillText(rule_text[page][i], lx * R, (y+padding+fontsize/2 + (h-padding*2-fontsize)/(rule_text[page].length-1) * i) * R, 520*R);

    context.textAlign = 'center';
    
    for (let i = 0; i < rule_button[page].length; i++)
        rule_button[page][i].draw();
}

function rule_change(i) {
    switch (page) {
        case 0:
            switch (i) {
                case 0:
                    if (data.cpuLevel < 4) data.cpuLevel++;
                    else data.cpuLevel = 0;
                    rule_button[page][i].text = `${levels[data.cpuLevel]}`;
                    break;
                case 1:
                    if (data.MAXMONTH == 1) data.MAXMONTH = 3;
                    else if (data.MAXMONTH == 3) data.MAXMONTH = 6;
                    else if (data.MAXMONTH == 6) data.MAXMONTH = 12;
                    else data.MAXMONTH = 1;
                    rule_button[page][i].text = `${data.MAXMONTH}`
                    if (data.MAXMONTH != 12) {
                        data.month_yaku = false;
                        rule_button[0][2].text = '✘';
                    }
                    if (data.MAXMONTH == 1) rule_button[0][3].text = '✘';
                    else rule_button[0][3].text = data.first_change ? 'Alternate' : 'Winner';
                    break;
                case 2:
                    if (!data.month_yaku && data.MAXMONTH == 12) data.month_yaku = true;
                    else data.month_yaku = false;
                    rule_button[page][i].text = data.month_yaku ? `${data.yaku_score[18]} pts` : '✘';
                    break;
                case 3:
                    if (data.MAXMONTH != 1) {
                        data.first_change = !data.first_change;
                        rule_button[0][3].text = data.first_change ? 'Alternate' : 'Winner';
                    }
                    break;
                case 4:
                    data.first_priority = !data.first_priority;
                    rule_button[page][i].text = data.first_priority ? `${data.yaku_score[0]} pts` : '✘';
                    break;
                case 5:
                    if (data.koi_bonus) {
                        data.koi_bonus = false;
                        data.seven_bonus = true;
                    } else if (data.seven_bonus) {
                        data.koi_bonus = false;
                        data.seven_bonus = false;
                    } else {
                        data.koi_bonus = true;
                        data.seven_bonus = false;
                    }
                    rule_button[0][5].text = data.koi_bonus ? 'Koi-Koi multiplier' : (data.seven_bonus ? 'Double at 7+' : '✘');
            }
            break;
        case 1:
            switch (i) {
                case 0:
                    if (!data.flower_moon_sake) data.yaku_score[7] = 3, data.flower_moon_sake = true;
                    else if (data.flower_moon_sake && data.yaku_score[7] == 3) data.yaku_score[7] = 5;
                    else if (data.flower_moon_sake && data.yaku_score[7] == 5) data.yaku_score[7] = 6;
                    else data.flower_moon_sake = data.flower_moon_sake_accumulate = false, rule_button[1][6].text = '✘';
                    rule_button[page][i].text = data.flower_moon_sake ? `${data.yaku_score[7]} pts` : '✘';
                    break;
                case 1:
                    if (!data.flower_sake) data.yaku_score[8] = 2, data.flower_sake = true;
                    else if (data.flower_sake && data.yaku_score[8] == 2) data.yaku_score[8] = 3;
                    else if (data.flower_sake && data.yaku_score[8] == 3) data.yaku_score[8] = 5;
                    else data.flower_sake = false;
                    rule_button[page][i].text = data.flower_sake ? `${data.yaku_score[8]} pts` : '✘';
                    if (!data.flower_sake && !data.moon_sake) {
                        data.rain_rule = data.fog_rule = data.flower_moon_sake_bonus = data.flower_moon_sake_accumulate = false;
                        rule_button[1][3].text = '✘';
                        rule_button[1][4].text = '✘';
                        rule_button[1][5].text = '✘';
                        rule_button[1][6].text = '✘';
                    }
                    break;
                case 2:
                    if (!data.moon_sake) data.yaku_score[9] = 2, data.moon_sake = true;
                    else if (data.moon_sake && data.yaku_score[9] == 2) data.yaku_score[9] = 3;
                    else if (data.moon_sake && data.yaku_score[9] == 3) data.yaku_score[9] = 5;
                    else data.moon_sake = false;
                    rule_button[page][i].text = data.moon_sake ? `${data.yaku_score[9]} pts` : '✘';
                    if (!data.flower_sake && !data.moon_sake) {
                        data.rain_rule = data.fog_rule = data.flower_moon_sake_bonus = data.flower_moon_sake_accumulate = false;
                        rule_button[1][3].text = '✘';
                        rule_button[1][4].text = '✘';
                        rule_button[1][5].text = '✘';
                        rule_button[1][6].text = '✘';
                    }
                    break;
                case 3:
                    if (data.flower_sake || data.moon_sake)
                        data.rain_rule = !data.rain_rule;
                    rule_button[1][3].text = data.rain_rule ? '✔' : '✘';
                    break;
                case 4:
                    if (data.flower_sake || data.moon_sake)
                        data.fog_rule = !data.fog_rule;
                    rule_button[1][4].text = data.fog_rule ? '✔' : '✘';
                    break;
                case 5:
                    if (data.flower_sake || data.moon_sake)
                        data.flower_moon_sake_bonus = !data.flower_moon_sake_bonus;
                    rule_button[1][5].text = data.flower_moon_sake_bonus ? '✔' : '✘';
                    break;
                case 6:
                    if (data.flower_moon_sake && (data.flower_sake || data.moon_sake))
                        data.flower_moon_sake_accumulate = !data.flower_moon_sake_accumulate;
                    rule_button[1][6].text = data.flower_moon_sake_accumulate ? '✔' : '✘';
                    break;
            }
            break;
        case 2:
            switch (i) {
                case 0:
                    if (data.yaku_score[1] == 10) data.yaku_score[1] = 15;
                    else data.yaku_score[1] = 10;
                    rule_button[page][i].text = `${data.yaku_score[1]} pts`;
                    break;
                case 1:
                    if (data.yaku_score[2] == 8) data.yaku_score[2] = 10;
                    else data.yaku_score[2] = 8;
                    rule_button[page][i].text = `${data.yaku_score[2]} pts`;
                    break;
                case 2:
                    if (data.yaku_score[3] == 7) data.yaku_score[3] = 8;
                    else data.yaku_score[3] = 7;
                    rule_button[page][i].text = `${data.yaku_score[3]} pts`;
                    break;
                case 3:
                    if (data.yaku_score[4] == 5) data.yaku_score[4] = 6;
                    else data.yaku_score[4] = 5;
                    rule_button[page][i].text = `${data.yaku_score[4]} pts`;
                    break;
                case 4:
                    data.light_accumulate = !data.light_accumulate;
                    rule_button[page][i].text = data.light_accumulate ? '✔' : '✘';
                    break;
            }
            break;
        case 3:
            switch (i) {
                case 0:
                    data.matsukiribozu = !data.matsukiribozu;
                    rule_button[3][0].text = data.matsukiribozu ? `${data.yaku_score[5]} pts` : '✘';
                    break;
                case 1:
                    data.sugawara = !data.sugawara;
                    rule_button[3][1].text = data.sugawara ? `${data.yaku_score[6]} pts` : '✘';
                    break;
                case 2:
                    data.inoshikacho = !data.inoshikacho;
                    rule_button[3][2].text = data.inoshikacho ? `${data.yaku_score[10]} pts` : '✘';
                    break;
                case 3:
                    data.five_bird = !data.five_bird;
                    rule_button[3][3].text = data.five_bird ? `${data.yaku_score[11]} pts` : '✘';
                    break;
                case 4:
                    data.grass = !data.grass;
                    rule_button[3][4].text = data.grass ? `${data.yaku_score[17]} pts` : '✘';
                    break;
                case 5:
                    data.kiku_dross = !data.kiku_dross;
                    rule_button[3][5].text = data.kiku_dross ? '✔' : '✘';
                    break;
            }
            break;
        case 4:
            switch (i) {
                case 0:
                    if (!data.akatan_aotan) data.akatan_aotan = true, data.yaku_score[14] = 4;
                    else if (data.yaku_score[14] == 4) data.yaku_score[14] = 10;
                    else if (data.yaku_score[14] == 10) data.yaku_score[14] = 15;
                    else data.akatan_aotan = data.akatan_aotan_accumulate = false, rule_button[4][3].text = '✘';
                    rule_button[4][0].text = data.akatan_aotan ? `${data.yaku_score[14]} pts` : '✘';
                    break;
                case 1:
                    if (!data.akatan) data.akatan = true, data.yaku_score[15] = 5;
                    else if (data.yaku_score[15] == 5) data.yaku_score[15] = 6;
                    else data.akatan = false;
                    rule_button[4][1].text = data.akatan ? `${data.yaku_score[15]} pts` : '✘';
                    if (!data.akatan && !data.aotan) {
                        data.akatan_aotan_accumulate = false;
                        rule_button[4][3].text = '✘';
                    }
                    break;
                case 2:
                    if (!data.aotan) data.aotan = true, data.yaku_score[16] = 5;
                    else if (data.yaku_score[16] == 5) data.yaku_score[16] = 6;
                    else data.aotan = false;
                    rule_button[4][2].text = data.aotan ? `${data.yaku_score[16]} pts` : '✘';
                    if (!data.akatan && !data.aotan) {
                        data.akatan_aotan_accumulate = false;
                        rule_button[4][3].text = '✘';
                    }
                    break;
                case 3:
                    if (data.akatan_aotan && (data.akatan || data.aotan))
                        data.akatan_aotan_accumulate = !data.akatan_aotan_accumulate;
                    rule_button[4][3].text = data.akatan_aotan_accumulate ? '✔' : '✘';
                    break;
                case 4:
                    data.seven_tan = !data.seven_tan;
                    rule_button[4][4].text = data.seven_tan ? `${data.yaku_score[12]} pts` : '✘';
                    if (!data.seven_tan && !data.six_tan) {
                        data.tan_accumulate = false;
                        rule_button[4][6].text = '✘';
                    }
                    break;
                case 5:
                    data.six_tan = !data.six_tan;
                    rule_button[4][5].text = data.six_tan ? `${data.yaku_score[13]} pts` : '✘';
                    if (!data.seven_tan && !data.six_tan) {
                        data.tan_accumulate = false;
                        rule_button[4][6].text = '✘';
                    }
                    break;
                case 6:
                    if (data.seven_tan || data.six_tan)
                        data.tan_accumulate = !data.tan_accumulate;
                    rule_button[4][6].text = data.tan_accumulate ? '✔' : '✘';
                    break;
            }
            break;
        case 5:
            switch (i) {
                case 0:
                    if (data.yaku_score[19] == 1) data.yaku_score[19] = 2;
                    else data.yaku_score[19] = 1;
                    rule_button[5][0].text = `${data.yaku_score[19]} pts`;
                    break;
                case 1:
                    if (data.yaku_score[20] == 1) data.yaku_score[20] = 2;
                    else data.yaku_score[20] = 1;
                    rule_button[5][1].text = `${data.yaku_score[20]} pts`;
                    break;
                case 2:
                    if (data.yaku_score[21] == 1) data.yaku_score[21] = 2;
                    else data.yaku_score[21] = 1;
                    rule_button[5][2].text = `${data.yaku_score[21]} pts`;
                    break;
                case 5:
                    data.koi_lower_2 = !data.koi_lower_2;
                    rule_button[5][5].text = data.koi_lower_2 ? '✘' : '✔';
                    break;
                case 6:
                    if (prefs.fair) return;
                    data.adjust_deck = !data.adjust_deck;
                    rule_button[5][6].text = prefs.fair ? 'Fair' : data.adjust_deck ? '✔' : '✘';
                    break;
            }
            break;
    }
    data.store();
    need_draw = true;
}

function set_rule_buttons() {
    rule_button[0][0].text = `${levels[data.cpuLevel]}`;
    rule_button[0][1].text = `${data.MAXMONTH}`;
    rule_button[0][2].text = data.month_yaku ? `${data.yaku_score[18]} pts` : '✘';
    rule_button[0][3].text = (data.MAXMONTH != 1) ? (data.first_change ? 'Alternate' : 'Winner') : '✘';
    rule_button[0][4].text = data.first_priority ? `${data.yaku_score[0]} pts` : '✘';
    rule_button[0][5].text = data.koi_bonus ? 'Koi-Koi multiplier' : (data.seven_bonus ? 'Double at 7+' : '✘');

    rule_button[1][0].text = data.flower_moon_sake ? `${data.yaku_score[7]} pts` : '✘';
    rule_button[1][1].text = data.flower_sake ? `${data.yaku_score[8]} pts` : '✘';
    rule_button[1][2].text = data.moon_sake ? `${data.yaku_score[9]} pts` : '✘';
    rule_button[1][3].text = data.rain_rule ? '✔' : '✘';
    rule_button[1][4].text = data.fog_rule ? '✔' : '✘';
    rule_button[1][5].text = data.flower_moon_sake_bonus ? '✔' : '✘';
    rule_button[1][6].text = data.flower_moon_sake_accumulate ? '✔' : '✘';

    rule_button[2][0].text = `${data.yaku_score[1]} pts`;
    rule_button[2][1].text = `${data.yaku_score[2]} pts`;
    rule_button[2][2].text = `${data.yaku_score[3]} pts`;
    rule_button[2][3].text = `${data.yaku_score[4]} pts`;
    rule_button[2][4].text = data.light_accumulate ? '✔' : '✘';

    rule_button[3][0].text = data.matsukiribozu ? `${data.yaku_score[5]} pts` : '✘';
    rule_button[3][1].text = data.sugawara ? `${data.yaku_score[6]} pts` : '✘';
    rule_button[3][2].text = data.inoshikacho ? `${data.yaku_score[10]} pts` : '✘';
    rule_button[3][3].text = data.five_bird ? `${data.yaku_score[11]} pts` : '✘';
    rule_button[3][4].text = data.grass ? `${data.yaku_score[17]} pts` : '✘';
    rule_button[3][5].text = data.kiku_dross ? '✔' : '✘';

    rule_button[4][0].text = data.akatan_aotan ? `${data.yaku_score[14]} pts` : '✘';
    rule_button[4][1].text = data.akatan ? `${data.yaku_score[15]} pts` : '✘';
    rule_button[4][2].text = data.aotan ? `${data.yaku_score[16]} pts` : '✘';
    rule_button[4][3].text = data.akatan_aotan_accumulate ? '✔' : '✘';
    rule_button[4][4].text = data.seven_tan ? `${data.yaku_score[12]} pts` : '✘';
    rule_button[4][5].text = data.six_tan ? `${data.yaku_score[13]} pts` : '✘';
    rule_button[4][6].text = data.tan_accumulate ? '✔' : '✘';

    rule_button[5][0].text = `${data.yaku_score[19]} pts`;
    rule_button[5][1].text = `${data.yaku_score[20]} pts`;
    rule_button[5][2].text = `${data.yaku_score[21]} pts`;
    rule_button[5][5].text = data.koi_lower_2 ? '✘' : '✔';
    rule_button[5][6].text = prefs.fair ? 'Fair' : data.adjust_deck ? '✔' : '✘';
}

function changeAnimationTime() {
    if (MOVE_TIME == normalMoveTime)
        MOVE_TIME = fastMoveTime;
    else
        MOVE_TIME = normalMoveTime;
    FLIP_TIME = MOVE_TIME * 2;
    animation_button.text = `Animation speed  ·  ${(MOVE_TIME==normalMoveTime?'Normal':'Fast')}`;

    data.animationTime = MOVE_TIME;
    data.store();
    need_draw = true;
}