

const svgWave = d3.select('#intersection-svg');


svgWave.selectAll('*').remove();


svgWave.append('rect').attr('x', 0).attr('y', 0).attr('width', 1280).attr('height', 717).attr('fill', '#4b6e3a');
svgWave.append('rect').attr('x', 0).attr('y', 300).attr('width', 1280).attr('height', 117).attr('fill', '#444');
svgWave.append('rect').attr('x', 570).attr('y', 0).attr('width', 140).attr('height', 717).attr('fill', '#444');
svgWave.append('rect').attr('x', 570).attr('y', 300).attr('width', 140).attr('height', 117).attr('fill', '#888');
svgWave.append('rect').attr('x', 570).attr('y', 295).attr('width', 140).attr('height', 10).attr('fill', '#fff');
svgWave.append('rect').attr('x', 570).attr('y', 412).attr('width', 140).attr('height', 10).attr('fill', '#fff');
svgWave.append('rect').attr('x', 565).attr('y', 300).attr('width', 10).attr('height', 117).attr('fill', '#fff');
svgWave.append('rect').attr('x', 710).attr('y', 300).attr('width', 10).attr('height', 117).attr('fill', '#fff');


function drawLightWave(x, y, color, timer) {
    svgWave.append('rect').attr('x', x).attr('y', y).attr('width', 30).attr('height', 70).attr('rx', 8).attr('fill', '#222');
    svgWave.append('circle').attr('cx', x+15).attr('cy', y+20).attr('r', 10).attr('fill', color === 'green' ? 'green' : '#222');
    svgWave.append('circle').attr('cx', x+15).attr('cy', y+40).attr('r', 10).attr('fill', color === 'red' ? 'red' : '#222');
    svgWave.append('text').attr('x', x+40).attr('y', y+30).attr('font-size', 24).attr('fill', '#fff').text(timer);
}
drawLightWave(500, 220, 'green', 31);
drawLightWave(800, 220, 'red', 9);
drawLightWave(500, 500, 'red', 12);
drawLightWave(800, 500, 'red', 9);


svgWave.append('rect').attr('x', 1000).attr('y', 20).attr('width', 220).attr('height', 40).attr('fill', '#fff').attr('stroke', '#222');
svgWave.append('text').attr('x', 1110).attr('y', 48).attr('font-size', 28).attr('fill', '#222').attr('font-weight', 'bold').text('Time Elapsed: 97');


const icons = {
    car: `<svg width="32" height="16" viewBox="0 0 32 16"><rect x="2" y="4" width="28" height="8" rx="2" fill="#d32f2f" stroke="#222"/><circle cx="8" cy="14" r="2" fill="#333"/><circle cx="24" cy="14" r="2" fill="#333"/></svg>`,
    bus: `<svg width="40" height="16" viewBox="0 0 40 16"><rect x="2" y="3" width="36" height="10" rx="3" fill="#ffb300" stroke="#222"/><circle cx="10" cy="14" r="2" fill="#333"/><circle cx="30" cy="14" r="2" fill="#333"/></svg>`,
    bike: `<svg width="24" height="16" viewBox="0 0 24 16"><circle cx="6" cy="13" r="3" fill="#1976d2"/><circle cx="18" cy="13" r="3" fill="#1976d2"/><rect x="10" y="6" width="4" height="4" fill="#1976d2"/></svg>`
};


const northQueue = [];
for(let i=0;i<6;i++) northQueue.push({type:'bus', x:640, y:180-i*35, scale:0.7});
for(let i=0;i<6;i++) northQueue.push({type:'car', x:670, y:180-i*35, scale:0.6});
for(let i=0;i<6;i++) northQueue.push({type:'bike', x:700, y:180-i*20, scale:0.5});


function drawIconWave(type, x, y, scale=1, id=null) {
    const g = svgWave.append('g').attr('transform', `translate(${x},${y}) scale(${scale})`);
    if (id) g.attr('id', id);
    g.html(icons[type]);
}

northQueue.forEach((v, i) => drawIconWave(v.type, v.x, v.y, v.scale, `northveh${i}`));


function animateNorthQueue() {
    let delay = 0;
    northQueue.forEach((v, i) => {
        delay += 500 + Math.random()*1000; // 0.5-1.5s per vehicle
        setTimeout(() => {
            d3.select(`#northveh${i}`)
                .transition()
                .duration(600)
                .attr('transform', `translate(${v.x},${v.y+120}) scale(${v.scale})`);
        }, delay);
    });
}

animateNorthQueue();


function drawOtherQueues() {
  
    for(let i=0;i<3;i++) drawIconWave('car', 670, 470+i*35, 0.6);
    for(let i=0;i<2;i++) drawIconWave('bus', 640, 470+i*35, 0.7);
    for(let i=0;i<3;i++) drawIconWave('bike', 700, 470+i*20, 0.5);
  
    for(let i=0;i<4;i++) drawIconWave('car', 900+i*35, 340, 0.6);
    for(let i=0;i<3;i++) drawIconWave('bus', 900+i*35, 370, 0.7);
    for(let i=0;i<5;i++) drawIconWave('bike', 900+i*20, 400, 0.5);
    
    for(let i=0;i<3;i++) drawIconWave('car', 400-i*35, 340, 0.6);
    for(let i=0;i<2;i++) drawIconWave('bus', 400-i*35, 370, 0.7);
    for(let i=0;i<4;i++) drawIconWave('bike', 400-i*20, 400, 0.5);
   
    drawIconWave('car', 640, 340, 0.6);
    drawIconWave('bus', 670, 370, 0.7);
    drawIconWave('bike', 700, 400, 0.5);
    drawIconWave('car', 710, 340, 0.6);
    drawIconWave('bus', 740, 370, 0.7);
    drawIconWave('bike', 770, 400, 0.5);
}
drawOtherQueues();


const recDiv = document.getElementById('recommendation');
recDiv.innerHTML = '<b>AI/ML Recommendation:</b> Stagger vehicle entry at green lights to reduce traffic waves and improve flow.'; 