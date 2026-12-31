/* jan2027 */

const IMG_URLS = [
    './img/box.png',
    './img/cooked1.png',
    './img/cooked2.png',
    './img/cooked3.png',
    './img/neoguri1.png',
    './img/neoguri2.png',
    './img/neoguri3.png',
    './img/ramen1.png',
    './img/sheep1.png'
];
const NUM_IMGS = IMG_URLS.length;
const NUM_FLAKES = 100;
const CANVAS_W = 380;
const CANVAS_H = 380;

var imgs = [];
var loaded = 0;
var canvas = null;
var ctx = null;
var snapshot = null;
var ctx_snapshot = null;
var stage = 0;
var generation = 0;
var animId = null;
var prevDt = 0;

var bgStyle = 'rgb(255, 255, 255)';
var flakes = [];
var dishes = [];

function canvas_Click() {
    const urls = [
        'https://youtu.be/IKI6d3sob9o', 
        'https://youtu.be/RQq0mMB0LGM', 
        'https://youtu.be/2xVB_-G_IOc', 
        'https://youtu.be/gVnMuv7Uj9k', 
        'https://youtu.be/d60e-cR6yYg', 
        'https://youtu.be/jp8iCxE-qrs', 
        'https://youtu.be/fFUrNKmUCt8' 
    ];
    /* 
        if the canvas is clicked when animation has terminated, 
        then show a random food-related video. 
    */
    if (stage == -1) {
        const url = urls[Math.floor(urls.length * Math.random())];

        window.open(url, '_blank', 'noopener,noreferrer');
    }
}

function addImage(on_complete) {
    loaded++;
    if (loaded == NUM_IMGS) {
        on_complete();
    }
}

function loadImages(on_complete) {
    for (var i = 0; i < IMG_URLS.length; i++) {
        const url = IMG_URLS[i];
        var img = new Image();

        img.src = url;
        img.onload = function() {
            addImage(on_complete);
        };
        imgs.push(img);
    }
}

function randomBrightStyle() {
    const r = 120 + Math.floor(120 * Math.random());
    const g = 120 + Math.floor(120 * Math.random());
    const b = 120 + Math.floor(120 * Math.random());

    return 'rgb(' + r + ',' + g + ',' + b  + ')';
}

function drawBall(ball, context) {
    const unit = Math.PI / 6;
    const img = imgs[ball.imageId];

    context.save();
    context.translate(ball.x, ball.y);
    context.rotate(unit * ((ball.id + generation) % 12));
    context.drawImage(img, -img.width / 2, -img.height / 2);
    context.restore();
}

function nextBallStateOf(now) {
    const r = Math.floor(imgs[now.imageId].width / 2);
    var next = Object();

    next.id = now.id;
    next.imageId = now.imageId;
    next.x = now.x;
    next.bounce = now.bounce;
    next.y = now.y + now.speed;
    /* when it reaches the bottom, force it bounce */
    if (next.y > CANVAS_H - r && now.speed > 0) {
        next.speed = now.speed * -now.bounce;
    } else {
        next.speed = now.speed + 8;
    }

    return next;
}

function generateFlakes() {
    for (var i = 0; i < NUM_FLAKES; i++) {
        var ball = Object();

        ball.id = Math.floor(128 * Math.random());
        ball.imageId = 4 + Math.floor(6 * Math.random());
        ball.x = Math.floor(CANVAS_W * Math.random());
        ball.y = Math.floor(120 * Math.random());
        ball.speed = 1;
        ball.bounce = 0.9;
        flakes.push(ball);
    }
}

function render() {
    const isFinal = (generation >= 133)? true : false;
    const sx = CANVAS_W / 2;
    const sy = CANVAS_H / 2;
    const LOGO1 = '三 养 开 泰';
    const LOGO2 = '2027년도 K-라면과 함께';
    const LOGO3 = '정미(丁未)년 새해 복 많이 받으세요!';

    ctx.fillStyle = bgStyle;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    /* draw snapshot as a background. */
    ctx.globalAlpha = 0.39;
    ctx.drawImage(snapshot, 0, 0, sx, sy);
    ctx.drawImage(snapshot, sx, 0, sx, sy);
    ctx.drawImage(snapshot, 0, sy, sx, sy);
    ctx.drawImage(snapshot, sx, sy, sx, sy);
    ctx.globalAlpha = 1.0;
    /* the final frame */
    if (isFinal) {
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = bgStyle;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        ctx.globalAlpha = 1.0;
    }
    /* draw flakes. */
    for (var i = 0; i < flakes.length; i++) {
        flakes[i] = nextBallStateOf(flakes[i]);
        drawBall(flakes[i], ctx);
    }
    /* save snapshot. */
    ctx_snapshot.drawImage(canvas, 0, 0);
    /* dishes */
    for (var i = 0; i < dishes.length; i++) {
        dishes[i] = nextBallStateOf(dishes[i]);
        drawBall(dishes[i], ctx_snapshot);        
    }
    /* Hanja logo */
    ctx.textBaseline = 'top';
    ctx.textAlign = 'center';
    ctx.font = '48px sans-serif';
    ctx.fillStyle = 'rgb(60, 60, 0)';
    ctx.fillText(LOGO1, CANVAS_W / 2, 64);
    if (isFinal) {
        ctx.fillStyle = 'rgb(220, 220, 220)';
        ctx.fillText(LOGO1, (CANVAS_W / 2) - 2, 62);
    }
    /* may K-ramyeon with you... */
    ctx.font = '20px sans-serif';
    ctx.fillStyle = 'rgb(60, 60, 0)';
    ctx.fillText(LOGO2, CANVAS_W / 2, 120);
    if (isFinal) {
        ctx.fillStyle = 'rgb(220, 220, 220)';
        ctx.fillText(LOGO2, (CANVAS_W / 2) - 1, 119);
    }
    /* tail logo */
    ctx.textBaseline = 'top';
    ctx.textAlign = 'center';
    ctx.font = 'bold 20px serif';
    ctx.fillStyle = 'rgb(30, 30, 30)';
    ctx.fillText(LOGO3, CANVAS_W / 2, 
                 320 - Math.floor(10 * Math.cos(generation)));
    if (isFinal) {
        ctx.fillStyle = 'rgb(220, 220, 220)';
        ctx.fillText(LOGO3, CANVAS_W / 2 - 1, 
                     319 - Math.floor(10 * Math.cos(generation)));
    }
    /* the final frame */
    if (isFinal) {
        const sz = imgs[0].width;

        ctx.drawImage(imgs[0], (CANVAS_W - sz) / 2, (CANVAS_H - sz) / 2);
    }
}

function animate() {
    const now = new Date().getTime();

    if (now - prevDt > 320) {
        render();
        generation++;
        prevDt = now;

        if (stage == 1 && generation > 10) {
            bgStyle = randomBrightStyle();
            stage = 2;
        }
        if (stage == 2 && generation > 32) {
            bgStyle = randomBrightStyle();
            stage = 3;
        }
        if (stage == 3 && generation > 77) {
            /* re-activate sheeps. */
            for (var i = 0; i < flakes.length; i++) {
                if (flakes[i].imageId == 8) {
                    flakes[i].speed = -70;
                }
            }
            bgStyle = randomBrightStyle();
            stage = 4;
        }
        if (stage == 4 && generation > 90) {
            bgStyle = randomBrightStyle();
            stage = 5;
        }
        if (stage == 5 && generation > 133) {
            /* stop the animation. */
            window.cancelAnimationFrame(animId);
            stage = -1;
            /* disable controls. */
            document.getElementById('txt_logo').disabled = true;
            document.getElementById('btn_apply').disabled = true;
            /* modify style for the canvas. */
            document.getElementById('canvas').style.cursor = 'pointer';
            return;
        }
    }
    animId = window.requestAnimationFrame(animate);
}

function createCustomBall() {
    const plate_sz = 30;
    const text = document.getElementById('txt_logo').value;

    /* create a custom ball. */
    const plate = document.createElement('canvas');
    plate.width  = plate_sz;
    plate.height = plate_sz;
    ctx_plate = plate.getContext('2d');
    ctx_plate.fillStyle = randomBrightStyle();
    ctx_plate.fillRect(0, 0, plate_sz, plate_sz);
    ctx_plate.textBaseline = 'middle';
    ctx_plate.textAlign = 'center';
    ctx_plate.font = 'bold 10px monospace';
    ctx_plate.fillStyle = 'rgb(0, 0, 0)';
    ctx_plate.fillText(text, plate_sz / 2, plate_sz / 2);
    imgs.push(plate);
}

function applyCustomText() {
    if (stage == 0) {
        /* it hasn't started yet. */
        return;
    } else {
        /* it has stopped or, it is still running. */
        imgs.pop();
        createCustomBall()
        return;
    }
}

function startAnim() {
    createCustomBall();
    stage = 1;
    animate();
}

function init() {
    const dish1 = Object();
    const dish2 = Object();
    const dish3 = Object();

    canvas = document.getElementById('canvas');
    canvas.width  = CANVAS_W;
    canvas.height = CANVAS_H;
    ctx = canvas.getContext('2d');
    ctx.fillStyle = 'rgb(220, 220, 220)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.textBaseline = 'top';
    ctx.textAlign = 'center';
    ctx.font = '32px sans-serif';
    ctx.fillStyle = 'rgb(20, 10, 10)';
    ctx.fillText('로딩중. 좀 기다려 주세요~', CANVAS_W / 2, 128);
    /* initialize the mirror canvas. */
    snapshot = document.createElement('canvas');
    snapshot.width  = CANVAS_W;
    snapshot.height = CANVAS_H;
    ctx_snapshot = snapshot.getContext('2d');
    ctx_snapshot.fillStyle = 'rgb(255, 255, 255)';
    ctx_snapshot.fillRect(0, 0, CANVAS_W, CANVAS_H);
    /* dishes */
    dish1.id = 0;
    dish1.imageId = 1;
    dish1.x = (CANVAS_W / 2) - 120;
    dish1.y = 30;
    dish1.speed = 3;
    dish1.bounce = 0.939;
    dishes.push(dish1);
    dish3.id = 0;
    dish3.imageId = 3;
    dish3.x = (CANVAS_W / 2) + 120;
    dish3.y = 30;
    dish3.speed = 8;
    dish3.bounce = 0.935;
    dishes.push(dish3);
    dish2.id = 0;
    dish2.imageId = 2;
    dish2.x = CANVAS_W / 2;
    dish2.y = 30;
    dish2.speed = 8;
    dish2.bounce = 0.932;
    dishes.push(dish2);
    generateFlakes();
    loadImages(function() {
        startAnim();
    });
}

