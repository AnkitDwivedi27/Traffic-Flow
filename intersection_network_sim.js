
document.addEventListener('DOMContentLoaded', function() {
    const networkSvg = d3.select('#network-svg');
    const sourceSelect = document.getElementById('source-select');
    const destSelect = document.getElementById('dest-select');
    const vehicleTypeSelect = document.getElementById('vehicle-type');
    const startSimulationBtn = document.getElementById('start-simulation');
    const toggleBtnNet = document.getElementById('toggle-mode-net');
    const infoIconNet = document.getElementById('info-icon-net');
    const infoBoxNet = document.getElementById('info-box-net');

 
    const normalMetrics = {
        travelTime: document.getElementById('net-travel-time'),
        stops: document.getElementById('net-stops'),
        delay: document.getElementById('net-delay'),
        traffic: document.getElementById('net-traffic')
    };

    const optMetrics = {
        travelTime: document.getElementById('opt-travel-time'),
        stops: document.getElementById('opt-stops'),
        delay: document.getElementById('opt-delay'),
        traffic: document.getElementById('opt-traffic')
    };

    let networkMode = 'before';
    let currentSimulation = null;

    
    const icons = {
        car: `<svg width="32" height="16" viewBox="0 0 32 16"><rect x="2" y="4" width="28" height="8" rx="2" fill="#d32f2f" stroke="#222"/><circle cx="8" cy="14" r="2" fill="#333"/><circle cx="24" cy="14" r="2" fill="#333"/></svg>`,
        bus: `<svg width="40" height="16" viewBox="0 0 40 16"><rect x="2" y="3" width="36" height="10" rx="3" fill="#ffb300" stroke="#222"/><circle cx="10" cy="14" r="2" fill="#333"/><circle cx="30" cy="14" r="2" fill="#333"/></svg>`
    };

    
    const network = {
        nodes: [
            { id: 'A', x: 100, y: 200, type: 'intersection' },
            { id: 'B', x: 300, y: 200, type: 'intersection' },
            { id: 'C', x: 500, y: 200, type: 'intersection' },
            { id: 'D', x: 300, y: 100, type: 'intersection' },
            { id: 'E', x: 300, y: 300, type: 'intersection' },
            { id: 'F', x: 700, y: 200, type: 'intersection' },
            { id: 'G', x: 700, y: 100, type: 'intersection' },
            { id: 'H', x: 700, y: 300, type: 'intersection' }
        ],
        edges: [
            { source: 'A', target: 'B', weight: 2, traffic: 0.8 },
            { source: 'B', target: 'C', weight: 2, traffic: 0.6 },
            { source: 'B', target: 'D', weight: 1, traffic: 0.4 },
            { source: 'B', target: 'E', weight: 1, traffic: 0.4 },
            { source: 'C', target: 'F', weight: 2, traffic: 0.7 },
            { source: 'F', target: 'G', weight: 1, traffic: 0.3 },
            { source: 'F', target: 'H', weight: 1, traffic: 0.3 },
            { source: 'D', target: 'G', weight: 2, traffic: 0.5 },
            { source: 'E', target: 'H', weight: 2, traffic: 0.5 }
        ]
    };

    
    class Vehicle {
        constructor(id, type, start, end) {
            this.id = id;
            this.type = type;
            this.start = start;
            this.end = end;
            this.path = [];
            this.currentNode = start;
            this.position = { x: network.nodes.find(n => n.id === start).x, y: network.nodes.find(n => n.id === start).y };
            this.stops = 0;
            this.delay = 0;
            this.waiting = false;
        }
    }

    function drawNetwork() {
        networkSvg.selectAll('*').remove();
        
       
        networkSvg.selectAll('line')
            .data(network.edges)
            .enter()
            .append('line')
            .attr('x1', d => network.nodes.find(n => n.id === d.source).x)
            .attr('y1', d => network.nodes.find(n => n.id === d.source).y)
            .attr('x2', d => network.nodes.find(n => n.id === d.target).x)
            .attr('y2', d => network.nodes.find(n => n.id === d.target).y)
            .attr('stroke', '#666')
            .attr('stroke-width', 2);

     
        network.edges.forEach(edge => {
            const sourceNode = network.nodes.find(n => n.id === edge.source);
            const targetNode = network.nodes.find(n => n.id === edge.target);
            const numVehicles = Math.floor(edge.traffic * 5); // Number of vehicles based on traffic

            for(let i = 0; i < numVehicles; i++) {
                const progress = (i + 1) / (numVehicles + 1);
                const x = sourceNode.x + (targetNode.x - sourceNode.x) * progress;
                const y = sourceNode.y + (targetNode.y - sourceNode.y) * progress;
                
              
                const type = Math.random() > 0.7 ? 'bus' : 'car';
                drawVehicle(type, x, y, 0.4, `bg-vehicle-${edge.source}-${edge.target}-${i}`);
            }
        });

   
        networkSvg.selectAll('circle')
            .data(network.nodes)
            .enter()
            .append('circle')
            .attr('cx', d => d.x)
            .attr('cy', d => d.y)
            .attr('r', 12)
            .attr('fill', '#4CAF50')
            .attr('stroke', '#2E7D32')
            .attr('stroke-width', 2);

       
        networkSvg.selectAll('text')
            .data(network.nodes)
            .enter()
            .append('text')
            .attr('x', d => d.x + 15)
            .attr('y', d => d.y + 5)
            .attr('fill', '#333')
            .attr('font-weight', 'bold')
            .text(d => d.id);
    }

    function findOptimalPath(start, end) {
        const distances = {};
        const previous = {};
        const unvisited = new Set(network.nodes.map(n => n.id));
        
        network.nodes.forEach(node => {
            distances[node.id] = Infinity;
        });
        distances[start] = 0;

        while (unvisited.size > 0) {
            let current = null;
            let minDistance = Infinity;
            
            unvisited.forEach(node => {
                if (distances[node] < minDistance) {
                    minDistance = distances[node];
                    current = node;
                }
            });

            if (current === end) break;
            unvisited.delete(current);

            network.edges
                .filter(edge => edge.source === current || edge.target === current)
                .forEach(edge => {
                    const neighbor = edge.source === current ? edge.target : edge.source;
                  
                    const distance = distances[current] + edge.weight * (1 + edge.traffic);
                    
                    if (distance < distances[neighbor]) {
                        distances[neighbor] = distance;
                        previous[neighbor] = current;
                    }
                });
        }

        const path = [];
        let current = end;
        while (current) {
            path.unshift(current);
            current = previous[current];
        }
        return path;
    }

    function findNormalPath(start, end) {
       
        const paths = [];
        const visited = new Set();
        
        function dfs(current, path, totalTraffic) {
            if (current === end) {
                paths.push({ path: [...path], traffic: totalTraffic });
                return;
            }
            
            visited.add(current);
            
            network.edges
                .filter(edge => edge.source === current || edge.target === current)
                .forEach(edge => {
                    const neighbor = edge.source === current ? edge.target : edge.source;
                    if (!visited.has(neighbor)) {
                        path.push(neighbor);
                        dfs(neighbor, path, totalTraffic + edge.traffic);
                        path.pop();
                    }
                });
            
            visited.delete(current);
        }
        
        dfs(start, [start], 0);
        
        
        paths.sort((a, b) => b.traffic - a.traffic);
        
       
        if (paths.length === 0) {
            return [start, end];
        }
        
        return paths[0].path;
    }

    function calculatePathMetrics(path) {
        let totalTime = 0;
        let totalTraffic = 0;
        let stops = path.length - 1;

        for (let i = 0; i < path.length - 1; i++) {
            const edge = network.edges.find(e => 
                (e.source === path[i] && e.target === path[i + 1]) ||
                (e.source === path[i + 1] && e.target === path[i])
            );
            if (edge) {
                totalTime += edge.weight * (1 + edge.traffic);
                totalTraffic += edge.traffic;
            }
        }

        return {
            travelTime: totalTime,
            stops: stops,
            traffic: totalTraffic / (path.length - 1)
        };
    }

    function drawVehicle(type, x, y, scale = 1, id = null) {
        const g = networkSvg.append('g')
            .attr('transform', `translate(${x},${y}) scale(${scale})`);
        if (id) g.attr('id', id);
        g.html(icons[type]);
    }

    function simulateRoute(start, end, type, isOptimized = false) {
        const vehicle = new Vehicle(1, type, start, end);
        const path = isOptimized ? findOptimalPath(start, end) : findNormalPath(start, end);
        vehicle.path = path;

        const startNode = network.nodes.find(n => n.id === start);
     
        const mainVehicle = networkSvg.append('g')
            .attr('id', `vehicle-${isOptimized ? 'opt' : 'normal'}`)
            .attr('transform', `translate(${startNode.x},${startNode.y}) scale(0.6)`);
        
      
        mainVehicle.append('circle')
            .attr('r', 20)
            .attr('fill', 'none')
            .attr('stroke', isOptimized ? '#4CAF50' : '#d32f2f')
            .attr('stroke-width', 2)
            .attr('stroke-dasharray', '5,5');
        
        mainVehicle.html(icons[type]);

        let currentPathIndex = 0;
        const animateVehicle = () => {
            if (currentPathIndex < vehicle.path.length - 1) {
                const currentNode = network.nodes.find(n => n.id === vehicle.path[currentPathIndex]);
                const nextNode = network.nodes.find(n => n.id === vehicle.path[currentPathIndex + 1]);
                
                const edge = network.edges.find(e => 
                    (e.source === currentNode.id && e.target === nextNode.id) ||
                    (e.source === nextNode.id && e.target === currentNode.id)
                );
                
                const delay = edge ? edge.traffic * 1000 : 0;
                vehicle.delay += delay;
                
                d3.select(`#vehicle-${isOptimized ? 'opt' : 'normal'}`)
                    .transition()
                    .duration(1000 + delay)
                    .attr('transform', `translate(${nextNode.x},${nextNode.y}) scale(0.6)`)
                    .on('end', () => {
                        currentPathIndex++;
                        vehicle.stops++;
                        animateVehicle();
                    });
            }
        };

        animateVehicle();
        return vehicle;
    }

    function updateMetrics(vehicle, metrics, isOptimized = false) {
        const pathMetrics = calculatePathMetrics(vehicle.path);
        metrics.travelTime.textContent = `${pathMetrics.travelTime.toFixed(1)}s`;
        metrics.stops.textContent = pathMetrics.stops;
        metrics.delay.textContent = `${(vehicle.delay/1000).toFixed(1)}s`;
        metrics.traffic.textContent = `${(pathMetrics.traffic * 100).toFixed(1)}%`;
    }

    function startSimulation() {
        const start = sourceSelect.value;
        const end = destSelect.value;
        const type = vehicleTypeSelect.value;

      
        if (currentSimulation) {
            clearTimeout(currentSimulation);
        }

       
        drawNetwork();

     
        const vehicle = simulateRoute(start, end, type, networkMode === 'after');

     
        currentSimulation = setTimeout(() => {
            const metrics = networkMode === 'after' ? optMetrics : normalMetrics;
            updateMetrics(vehicle, metrics, networkMode === 'after');
        }, 5000);
    }

   
    startSimulationBtn.onclick = startSimulation;

    toggleBtnNet.onclick = () => {
        networkMode = networkMode === 'before' ? 'after' : 'before';
        toggleBtnNet.textContent = networkMode === 'before' ? 'Show With Solution Routing' : 'Show Without Solution Routing';
        
      
        const normalMetricsDiv = document.getElementById('metrics-area-net');
        const optMetricsDiv = document.getElementById('metrics-area-opt');
        
        if (networkMode === 'before') {
            normalMetricsDiv.style.display = 'block';
            optMetricsDiv.style.display = 'none';
        } else {
            normalMetricsDiv.style.display = 'none';
            optMetricsDiv.style.display = 'block';
        }
        
        startSimulation();
    };

    infoIconNet.onclick = () => {
        infoBoxNet.style.display = infoBoxNet.style.display === 'none' ? 'block' : 'none';
    };

    
    drawNetwork();
}); 