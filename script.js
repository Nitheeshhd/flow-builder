let connections = [];
let selectedNodes = [];
let nodeCount = 0;
let selectedNode = null;

function addNode(type="rectangle"){

nodeCount++;

let node = document.createElement("div");

node.className = "node " + type;

if(type === "diamond"){
node.innerHTML = "<span>Node " + nodeCount + "</span>";
}else{
node.innerText = "Node " + nodeCount;
}

node.style.left = "50px";
node.style.top = "50px";

makeDraggable(node);

document.getElementById("canvas").appendChild(node);

}

function makeDraggable(element){

let offsetX, offsetY;

element.onmousedown = function(e){

offsetX = e.clientX - element.offsetLeft;
offsetY = e.clientY - element.offsetTop;

document.onmousemove = function(e){

element.style.left = (e.clientX - offsetX) + "px";
element.style.top = (e.clientY - offsetY) + "px";

drawConnections();

}

document.onmouseup = function(){

document.onmousemove = null;

}

}

}

document.addEventListener("click", function(e){

let node = e.target.closest(".node");

if(node){

if(e.ctrlKey){

if(!selectedNodes.includes(node)){
selectedNodes.push(node);
node.classList.add("selected");
}

}else{

if(selectedNode === null){

selectedNode = node;

}else{

drawConnection(selectedNode, node);
selectedNode = null;

}

}

}

});

function drawConnection(node1, node2){

if(node1 === node2){
return;
}

let exists = connections.some(c => c.from === node1 && c.to === node2);
if(exists){
return;
}

connections.push({
from: node1,
to: node2
});

drawConnections();
updateJSON();

}

function drawConnections(){

let svg = document.getElementById("connections");

svg.innerHTML = `<defs> <marker id="arrow" markerWidth="10" markerHeight="10"
refX="10" refY="5" orient="auto" markerUnits="strokeWidth"> <path d="M0,0 L10,5 L0,10 z" fill="black"/> </marker> </defs>`;

let canvasRect = document.getElementById("canvas").getBoundingClientRect();

connections.forEach(conn => {

let node1 = conn.from;
let node2 = conn.to;

let r1 = node1.getBoundingClientRect();
let r2 = node2.getBoundingClientRect();

let x1 = r1.left + r1.width/2 - canvasRect.left;
let y1 = r1.top + r1.height/2 - canvasRect.top;

let x2 = r2.left + r2.width/2 - canvasRect.left;
let y2 = r2.top + r2.height/2 - canvasRect.top;

let dx = x2 - x1;
let dy = y2 - y1;

if(Math.abs(dx) > Math.abs(dy)){

if(dx > 0){
x1 = r1.right - canvasRect.left;
y1 = r1.top + r1.height/2 - canvasRect.top;

x2 = r2.left - canvasRect.left;
y2 = r2.top + r2.height/2 - canvasRect.top;

}else{

x1 = r1.left - canvasRect.left;
y1 = r1.top + r1.height/2 - canvasRect.top;

x2 = r2.right - canvasRect.left;
y2 = r2.top + r2.height/2 - canvasRect.top;

}

}else{

if(dy > 0){

x1 = r1.left + r1.width/2 - canvasRect.left;
y1 = r1.bottom - canvasRect.top;

x2 = r2.left + r2.width/2 - canvasRect.left;
y2 = r2.top - canvasRect.top;

}else{

x1 = r1.left + r1.width/2 - canvasRect.left;
y1 = r1.top - canvasRect.top;

x2 = r2.left + r2.width/2 - canvasRect.left;
y2 = r2.bottom - canvasRect.top;

}

}

let path = document.createElementNS("http://www.w3.org/2000/svg","path");

let curveX = (x2 - x1) / 2;
let curveY = (y2 - y1) / 2;

let d;

if(Math.abs(dx) > Math.abs(dy)){

d = `M ${x1} ${y1}
C ${x1 + curveX} ${y1},
  ${x2 - curveX} ${y2},
  ${x2} ${y2}`;

}else{

d = `M ${x1} ${y1}
C ${x1} ${y1 + curveY},
  ${x2} ${y2 - curveY},
  ${x2} ${y2}`;

}

path.setAttribute("d", d);
path.setAttribute("stroke", "black");
path.setAttribute("stroke-width", "2");
path.setAttribute("fill", "none");
path.setAttribute("marker-end","url(#arrow)");

svg.appendChild(path);

});

}

function updateJSON(){

let json = {};

connections.forEach(conn => {

let from = conn.from.innerText;
let to = conn.to.innerText;

if(!json[from]){
json[from] = [];
}

if(!json[from].includes(to)){
json[from].push(to);
}

});

document.getElementById("jsonOutput").textContent =
JSON.stringify(json, null, 2);

}

function clearFlow(){

document.getElementById("connections").innerHTML = "";

document.querySelectorAll(".node").forEach(node => node.remove());

connections = [];
selectedNodes = [];
nodeCount = 0;

updateJSON();

}

document.addEventListener("keydown", function(e){

if(e.key === "Delete"){

selectedNodes.forEach(node => node.remove());

selectedNodes = [];

drawConnections();
updateJSON();

}

if(e.key === "Escape"){

selectedNodes.forEach(node => node.classList.remove("selected"));

selectedNodes = [];
selectedNode = null;

}

});
