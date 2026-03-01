const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const baseInput = document.getElementById("baseImageInput");
const watermarkInput = document.getElementById("watermarkInput");

const sizeSlider = document.getElementById("sizeSlider");
const opacitySlider = document.getElementById("opacitySlider");
const rotationSlider = document.getElementById("rotationSlider");

const downloadBtn = document.getElementById("downloadBtn");
const positionButtons = document.querySelectorAll(".position-grid button");

let baseImage = new Image();
let watermarkImage = new Image();

let position = "br"; // default bottom-right

// Load base image
baseInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    baseImage.src = URL.createObjectURL(file);
    baseImage.onload = () => {
        canvas.width = baseImage.width;
        canvas.height = baseImage.height;
        draw();
    };
});

// Load watermark image
watermarkInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    watermarkImage.src = URL.createObjectURL(file);
    watermarkImage.onload = draw;
});

// Position buttons
positionButtons.forEach(btn => {
    btn.addEventListener("click", () => {
        position = btn.dataset.pos;
        draw();
    });
});

// Sliders
[sizeSlider, opacitySlider, rotationSlider].forEach(slider => {
    slider.addEventListener("input", draw);
});

function draw() {
    if (!baseImage.src) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(baseImage, 0, 0);

    if (!watermarkImage.src) return;

    const scale = sizeSlider.value / 100;
    const wmWidth = watermarkImage.width * scale;
    const wmHeight = watermarkImage.height * scale;

    let x = 0, y = 0;
    const padding = 20;

    switch (position) {
        case "tl": x = padding; y = padding; break;
        case "tc": x = (canvas.width - wmWidth) / 2; y = padding; break;
        case "tr": x = canvas.width - wmWidth - padding; y = padding; break;
        case "ml": x = padding; y = (canvas.height - wmHeight) / 2; break;
        case "c": x = (canvas.width - wmWidth) / 2; y = (canvas.height - wmHeight) / 2; break;
        case "mr": x = canvas.width - wmWidth - padding; y = (canvas.height - wmHeight) / 2; break;
        case "bl": x = padding; y = canvas.height - wmHeight - padding; break;
        case "bc": x = (canvas.width - wmWidth) / 2; y = canvas.height - wmHeight - padding; break;
        case "br": x = canvas.width - wmWidth - padding; y = canvas.height - wmHeight - padding; break;
    }

    ctx.save();
    ctx.globalAlpha = opacitySlider.value;

    ctx.translate(x + wmWidth / 2, y + wmHeight / 2);
    ctx.rotate(rotationSlider.value * Math.PI / 180);

    ctx.drawImage(watermarkImage, -wmWidth / 2, -wmHeight / 2, wmWidth, wmHeight);
    ctx.restore();
}

// Download image
downloadBtn.addEventListener("click", () => {
    if (!baseImage.src) {
        alert("Please upload a base image first!");
        return;
    }

    const link = document.createElement("a");
    link.download = "watermarked-image.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
});