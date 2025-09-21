

const svg = d3.select('#intersection-svg');
const vehiclesClearedSpan = document.getElementById('vehicles-cleared');
const avgWaitSpan = document.getElementById('avg-wait');
const totalClearSpan = document.getElementById('total-clear');
const toggleBtn = document.getElementById('toggle-mode');
const infoIcon = document.getElementById('info-icon');
const infoBox = document.getElementById('info-box');


let warningDiv = document.getElementById('warning-area');
if (!warningDiv) {
    warningDiv = document.createElement('div');
    warningDiv.id = 'warning-area';
    warningDiv.className = 'warning-area';
    document.querySelector('.container').insertBefore(warningDiv, document.getElementById('metrics-area').nextSibling);
}

let mode = 'before'; 

const icons = {
    car: `<svg width="32" height="16" viewBox="0 0 32 16"><rect x="2" y="4" width="28" height="8" rx="2" fill="#d32f2f" stroke="#222"/><circle cx="8" cy="14" r="2" fill="#333"/><circle cx="24" cy="14" r="2" fill="#333"/></svg>`,
    bus: `<svg width="40" height="16" viewBox="0 0 40 16"><rect x="2" y="3" width="36" height="10" rx="3" fill="#ffb300" stroke="#222"/><circle cx="10" cy="14" r="2" fill="#333"/><circle cx="30" cy="14" r="2" fill="#333"/></svg>`,
    bike: `<svg width="24" height="16" viewBox="0 0 24 16"><circle cx="6" cy="13" r="3" fill="#1976d2"/><circle cx="18" cy="13" r="3" fill="#1976d2"/><rect x="10" y="6" width="4" height="4" fill="#1976d2"/></svg>`
};

function drawBackground() {
    svg.selectAll('*').remove();
    svg.append('rect').attr('x', 0).attr('y', 0).attr('width', 1280).attr('height', 717).attr('fill', '#4b6e3a');
    svg.append('rect').attr('x', 0).attr('y', 300).attr('width', 1280).attr('height', 117).attr('fill', '#444');
    svg.append('rect').attr('x', 570).attr('y', 0).attr('width', 140).attr('height', 717).attr('fill', '#444');
    svg.append('rect').attr('x', 570).attr('y', 300).attr('width', 140).attr('height', 117).attr('fill', '#888');
    svg.append('rect').attr('x', 570).attr('y', 295).attr('width', 140).attr('height', 10).attr('fill', '#fff');
    svg.append('rect').attr('x', 570).attr('y', 412).attr('width', 140).attr('height', 10).attr('fill', '#fff');
    svg.append('rect').attr('x', 565).attr('y', 300).attr('width', 10).attr('height', 117).attr('fill', '#fff');
    svg.append('rect').attr('x', 710).attr('y', 300).attr('width', 10).attr('height', 117).attr('fill', '#fff');
   
    function drawLight(x, y, color, timer) {
        svg.append('rect').attr('x', x).attr('y', y).attr('width', 30).attr('height', 70).attr('rx', 8).attr('fill', '#222');
        svg.append('circle').attr('cx', x+15).attr('cy', y+20).attr('r', 10).attr('fill', color === 'green' ? 'green' : '#222');
        svg.append('circle').attr('cx', x+15).attr('cy', y+40).attr('r', 10).attr('fill', color === 'red' ? 'red' : '#222');
        svg.append('text').attr('x', x+40).attr('y', y+30).attr('font-size', 24).attr('fill', '#fff').text(timer);
    }
    drawLight(500, 220, 'green', 31);
    drawLight(800, 220, 'red', 9);
    drawLight(500, 500, 'red', 12);
    drawLight(800, 500, 'red', 9);
   
    svg.append('rect').attr('x', 1000).attr('y', 20).attr('width', 220).attr('height', 40).attr('fill', '#fff').attr('stroke', '#222');
    svg.append('text').attr('x', 1110).attr('y', 48).attr('font-size', 28).attr('fill', '#222').attr('font-weight', 'bold').text('Time Elapsed: 97');
}

function drawIcon(type, x, y, scale=1, id=null, label=null) {
    const g = svg.append('g').attr('transform', `translate(${x},${y}) scale(${scale})`);
    if (id) g.attr('id', id);
    g.html(icons[type]);
    if (label) {
        g.append('text')
            .attr('x', 16)
            .attr('y', -8)
            .attr('text-anchor', 'middle')
            .attr('font-size', 14)
            .attr('fill', '#222')
            .attr('font-weight', 'bold')
            .text(label);
    }
}

function drawOtherQueues() {
    
    for(let i=0;i<3;i++) drawIcon('car', 670, 470+i*35, 0.6);
    for(let i=0;i<2;i++) drawIcon('bus', 640, 470+i*35, 0.7);
    for(let i=0;i<3;i++) drawIcon('bike', 700, 470+i*20, 0.5);
   
    for(let i=0;i<4;i++) drawIcon('car', 900+i*35, 340, 0.6);
    for(let i=0;i<3;i++) drawIcon('bus', 900+i*35, 370, 0.7);
    for(let i=0;i<5;i++) drawIcon('bike', 900+i*20, 400, 0.5);
    
    for(let i=0;i<3;i++) drawIcon('car', 400-i*35, 340, 0.6);
    for(let i=0;i<2;i++) drawIcon('bus', 400-i*35, 370, 0.7);
    for(let i=0;i<4;i++) drawIcon('bike', 400-i*20, 400, 0.5);
   
    drawIcon('car', 640, 340, 0.6);
    drawIcon('bus', 670, 370, 0.7);
    drawIcon('bike', 700, 400, 0.5);
    drawIcon('car', 710, 340, 0.6);
    drawIcon('bus', 740, 370, 0.7);
    drawIcon('bike', 770, 400, 0.5);
}

function displayStoredDelays() {
    fetch('http://localhost:3000/api/delays')
        .then(response => response.json())
        .then(data => {
            const delayStats = document.createElement('div');
            delayStats.className = 'delay-stats';
            delayStats.innerHTML = `
                <h3>Traffic Delay Statistics</h3>
                <p>Total vehicles delayed: ${data.length}</p>
                <p>Average delay time: ${(data.reduce((sum, item) => sum + item.delay_time, 0) / data.length).toFixed(2)}s</p>
            `;
            
         
            const metricsArea = document.getElementById('metrics-area');
            metricsArea.parentNode.insertBefore(delayStats, metricsArea.nextSibling);
        })
        .catch(error => {
            console.error('Error fetching delay data:', error);
        });
}

function simulate(mode) {
    drawBackground();
    warningDiv.innerHTML = '';
    
    const northQueue = [];
    let vehicleNum = 1001;
    for(let i=0;i<6;i++) northQueue.push({type:'bus', x:640, y:180-i*35, scale:0.7, num:vehicleNum++});
    for(let i=0;i<6;i++) northQueue.push({type:'car', x:670, y:180-i*35, scale:0.6, num:vehicleNum++});
    for(let i=0;i<6;i++) northQueue.push({type:'bike', x:700, y:180-i*20, scale:0.5, num:vehicleNum++});
    northQueue.forEach((v, i) => drawIcon(v.type, v.x, v.y, v.scale, `northveh${i}`, v.num));
    drawOtherQueues();
    
    let delays = [];
    let totalTime = 0;
    let baseDelay = mode === 'before' ? 500 : 200; 
    let randomPart = mode === 'before' ? 1000 : 100; 
    let t = 0;
    northQueue.forEach((v, i) => {
        let d = baseDelay + (mode === 'before' ? Math.random()*randomPart : 0);
        t += d;
        delays.push(t);
        setTimeout(() => {
            d3.select(`#northveh${i}`)
                .transition()
                .duration(600)
                .attr('transform', `translate(${v.x},${v.y+120}) scale(${v.scale})`);
         
            if (mode === 'before' && d > 1200) {
                warningDiv.innerHTML += `<div class='warning-msg'>Vehicle <b>#${v.num}</b> delayed at green light. <span style='color:#d32f2f;font-weight:bold;'>E-challan issued!</span></div>`;
                
               
                fetch('http://localhost:3000/api/delays', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        vehicleId: v.num,
                        delayTime: d / 1000
                    })
                })
                .then(response => response.json())
                .then(data => {
                    console.log('Delay data stored:', data);
                })
                .catch(error => {
                    console.error('Error storing delay data:', error);
                });
            }
        }, t);
    });
 
    let vehiclesCleared = northQueue.length;
    let avgWait = Math.round(delays.reduce((a,b)=>a+b,0)/delays.length)/1000;
    let totalClear = Math.round(delays[delays.length-1]/100)/10;
    setTimeout(() => {
        vehiclesClearedSpan.textContent = vehiclesCleared;
        avgWaitSpan.textContent = avgWait;
        totalClearSpan.textContent = totalClear;
        displayStoredDelays();
    }, t+700);
}


simulate('before');


let aiMode = false;
toggleBtn.onclick = () => {
    aiMode = !aiMode;
    mode = aiMode ? 'after' : 'before';
    toggleBtn.textContent = aiMode ? 'Show Without AI/ML Solution' : 'Show With AI/ML Solution';
    vehiclesClearedSpan.textContent = '-';
    avgWaitSpan.textContent = '-';
    totalClearSpan.textContent = '-';
    warningDiv.innerHTML = '';
    simulate(mode);
};


infoIcon.onclick = () => {
    infoBox.style.display = infoBox.style.display === 'none' ? 'block' : 'none';
}; 