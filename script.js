const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const objectDiv = document.getElementById("objects");

let model;
let personDetected = false;   // prevents repeated alerts

// Setup camera
async function setupCamera() {

const stream = await navigator.mediaDevices.getUserMedia({
video: true
});

video.srcObject = stream;

return new Promise(resolve => {
video.onloadedmetadata = () => {
resolve(video);
};
});

}

// Initialize model
async function init() {

await setupCamera();

model = await cocoSsd.load();

canvas.width = video.videoWidth;
canvas.height = video.videoHeight;

detectFrame();

}

// Detect objects
async function detectFrame() {

const predictions = await model.detect(video);

ctx.clearRect(0, 0, canvas.width, canvas.height);

let counts = {};
let personFound = false;

predictions.forEach(pred => {

const [x, y, width, height] = pred.bbox;

ctx.beginPath();
ctx.rect(x, y, width, height);
ctx.lineWidth = 2;
ctx.strokeStyle = "red";
ctx.stroke();

ctx.fillStyle = "red";
ctx.fillText(
pred.class + " " + Math.round(pred.score * 100) + "%",
x,
y > 10 ? y - 5 : 10
);

// Count objects
counts[pred.class] = (counts[pred.class] || 0) + 1;

// Check if person detected
if (pred.class === "person") {
personFound = true;

if (!personDetected) {
alert("Person detected!");
personDetected = true;
}
}

});

// Reset alert if person leaves camera
if (!personFound) {
personDetected = false;
}

displayCounts(counts);

requestAnimationFrame(detectFrame);

}

// Display object counts
function displayCounts(counts) {

let text = "";

for (let key in counts) {
text += key + ": " + counts[key] + " ";
}

objectDiv.innerText = text;

}

// Screenshot function
function capture() {

const tempCanvas = document.createElement("canvas");
const tempCtx = tempCanvas.getContext("2d");

tempCanvas.width = video.videoWidth;
tempCanvas.height = video.videoHeight;

tempCtx.drawImage(video, 0, 0);

const img = tempCanvas.toDataURL("image/png");

document.getElementById("snapshot").src = img;

}

// Start system
init();