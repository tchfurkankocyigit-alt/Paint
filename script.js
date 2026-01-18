const canvas = document.querySelector("canvas"),
toolBtns = document.querySelectorAll(".tool"),
fillColor = document.querySelector("#fill-color"),
sizeSlider = document.querySelector("#size-slider"),
colorBtns = document.querySelectorAll(".colors .option"),
colorPicker = document.querySelector("#color-picker"),
clearCanvas = document.querySelector(".clear-canvas"),
saveImg = document.querySelector(".save-img"),
ctx = canvas.getContext("2d");

let shapes = [];
let selectedShape = null;

let prevMouseX, prevMouseY, snapshot,
isDrawing = false,
selectedTool = "brush",
brushWidth = 5,
selectedColor = "#000";

const undoBtn = document.getElementById("undo");
let undoStack = [];



function saveState() {
	undoStack.push(ctx.getImageData(0,0,canvas.width, canvas.height));
	if (undoStack.length>20) 
	{
		undoStack.shift();
	}
}

undoBtn.addEventListener("click",()=>{

	if(undoStack.length>0)
	{
		const prevState = undoStack.pop();
		ctx.putImageData(prevState,0,0);
	}

});



const setCanvasBackground = () => {
    
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = selectedColor; 
}
window.addEventListener("load", () => {
    
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    setCanvasBackground();
});
const drawRect = (e) => {
    
    if(!fillColor.checked) {
        
        return ctx.strokeRect(e.offsetX, e.offsetY, prevMouseX - e.offsetX, prevMouseY - e.offsetY);
    }
    ctx.fillRect(e.offsetX, e.offsetY, prevMouseX - e.offsetX, prevMouseY - e.offsetY);
}
const drawCircle = (e) => {
    ctx.beginPath(); 
    
    let radius = Math.sqrt(Math.pow((prevMouseX - e.offsetX), 2) + Math.pow((prevMouseY - e.offsetY), 2));
    ctx.arc(prevMouseX, prevMouseY, radius, 0, 2 * Math.PI); 
    fillColor.checked ? ctx.fill() : ctx.stroke(); 

   
}
const drawTriangle = (e) => {
    ctx.beginPath(); 
    ctx.moveTo(prevMouseX, prevMouseY); 
    ctx.lineTo(e.offsetX, e.offsetY); 
    ctx.lineTo(prevMouseX * 2 - e.offsetX, e.offsetY); 
    ctx.closePath(); 
    fillColor.checked ? ctx.fill() : ctx.stroke(); 
}

const drawHeart = (e) =>{
	ctx.beginPath();
	let width = Math.abs(prevMouseX-e.offsetX);
	let height = Math.abs(prevMouseY-e.offsetY);
	
	ctx.moveTo(prevMouseX, prevMouseY + height / 4);
    ctx.bezierCurveTo(
        prevMouseX - width / 2, prevMouseY - height / 2, 
        prevMouseX - width, prevMouseY + height / 2,   
        prevMouseX, prevMouseY + height                
    );
    ctx.bezierCurveTo(
        prevMouseX + width, prevMouseY + height / 2,   
        prevMouseX + width / 2, prevMouseY - height / 2, 
        prevMouseX, prevMouseY + height / 4            
    );

    ctx.closePath();
    fillColor.checked ? ctx.fill() : ctx.stroke();
}
const drawPentagon = (e) => {
	ctx.beginPath();
	const sides = 5;
	const step = (2 * Math.PI) / sides;
	const shift = (Math.PI / 180) * -18;
	let radius = Math.sqrt(Math.pow((prevMouseX - e.offsetX), 2) +
		Math.pow((prevMouseY - e.offsetY), 2));
	for (let i = 0; i <= sides; i++) {
		const x = prevMouseX + radius * Math.cos(i * step + shift);
		const y = prevMouseY + radius * Math.sin(i * step + shift);
		if (i === 0) {
			ctx.moveTo(x, y);
		} else {
			ctx.lineTo(x, y);
		}
	}
	ctx.closePath();
	fillColor.checked ? ctx.fill() : ctx.stroke();
}

const startDraw = (e) => {
    isDrawing = true;
    prevMouseX = e.offsetX; 
    prevMouseY = e.offsetY; 
    ctx.beginPath(); 
    saveState();
    ctx.lineWidth = brushWidth; 
    ctx.strokeStyle = selectedColor; 
    ctx.fillStyle = selectedColor; 
    
    snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
}
const drawing = (e) => {
    if(!isDrawing) return; 
    ctx.putImageData(snapshot, 0, 0); 
    if(selectedTool === "brush" || selectedTool === "eraser") {
        
        ctx.strokeStyle = selectedTool === "eraser" ? "#fff" : selectedColor;
        ctx.lineTo(e.offsetX, e.offsetY); 
        ctx.stroke(); 
    }
    else if(selectedTool === "rectangle")
    {
        drawRect(e);
    } 
    else if(selectedTool === "circle")
    {
        drawCircle(e);
    } 
    else if(selectedTool === "heart")
    {
        drawHeart(e);      
    }
    else if(selectedTool === "pentagon")
    {
        drawPentagon(e);      
    }
    else 
    {
        drawTriangle(e);
    }
}
toolBtns.forEach(btn => {
    btn.addEventListener("click", () => { 
        
        document.querySelector(".options .active").classList.remove("active");
        btn.classList.add("active");
        selectedTool = btn.id;
    });
});
sizeSlider.addEventListener("change", () => brushWidth = sizeSlider.value); 
colorBtns.forEach(btn => {
    btn.addEventListener("click", () => { 
       
        document.querySelector(".options .selected").classList.remove("selected");
        btn.classList.add("selected");
        
        selectedColor = window.getComputedStyle(btn).getPropertyValue("background-color");
    });
});
colorPicker.addEventListener("change", () => {
   
    colorPicker.parentElement.style.background = colorPicker.value;
    colorPicker.parentElement.click();
});
clearCanvas.addEventListener("click", () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height); 
    setCanvasBackground();
});
saveImg.addEventListener("click", () => {
    const link = document.createElement("a"); 
    link.download = `${Date.now()}.jpg`; 
    link.href = canvas.toDataURL(); 
    link.click(); 
});
canvas.addEventListener("mousedown", startDraw);
canvas.addEventListener("mousemove", drawing);
canvas.addEventListener("mouseup", () => isDrawing = false);