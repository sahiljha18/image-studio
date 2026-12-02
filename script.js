const $ = (id) => document.getElementById(id);
const fileInput = $("fileInput");
const preview = $("previewImage");
const previewHolder = $("previewHolder");
const emptyState = $("emptyState");
const galleryList = $("galleryList");
const dropZone = $("dropZone");
const toast = $("toast");

let images = [];
let activeImage = null;
let originalUrl = null;
let removedBlobUrl = null;
let backgroundImage = null;
let transparent = false;
let backgroundColor = $("backgroundColor").value;
let activeFilter = "original";
let toastTimer;

const defaults = {brightness:100, contrast:100, saturation:100, grayscale:0, blur:0, warmth:0};
const filterSettings = {
  original:{}, mono:{grayscale:100}, warm:{brightness:103,contrast:106,saturation:88,warmth:24},
  fade:{brightness:108,contrast:82,saturation:78,warmth:8}, cool:{brightness:102,contrast:105,saturation:90,warmth:-22}
};
let settings = {...defaults};

function notify(message){
  toast.textContent = message; toast.classList.add("show");
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>toast.classList.remove("show"),2800);
}
function setStatus(text){$("previewStatus").textContent=text.toUpperCase();}
function updatePreview(){
  if(!activeImage) return;
  const f = filterSettings[activeFilter] || {};
  const value = (key) => settings[key] ?? defaults[key];
  const brightness = (value("brightness") + ((f.brightness ?? 100)-100))/100;
  const contrast = (value("contrast") + ((f.contrast ?? 100)-100))/100;
  const saturation = (value("saturation") + ((f.saturation ?? 100)-100))/100;
  const grayscale = Math.min(100,value("grayscale")+(f.grayscale||0));
  const blur = value("blur");
  const warm = value("warmth")+(f.warmth||0);
  preview.style.filter = `brightness(${Math.max(0,brightness)}) contrast(${Math.max(0,contrast)}) saturate(${Math.max(0,saturation)}) grayscale(${grayscale}%) blur(${blur}px) sepia(${Math.max(0,warm)/100}) hue-rotate(${warm<0?Math.abs(warm)*1.3:0}deg)`;
  preview.src = removedBlobUrl || activeImage.url;
  previewHolder.classList.remove("hidden"); emptyState.classList.add("hidden");
  $("downloadBtn").disabled=false;
  $("removeBgBtn").disabled=false;
  $("imageMeta").textContent = activeImage.name.toUpperCase();
  $("canvasDimensions").textContent = `${activeImage.width} × ${activeImage.height}`;
  $("checkerboard").classList.toggle("hidden",!removedBlobUrl || !transparent || !!backgroundImage);
  if(removedBlobUrl && (backgroundImage || !transparent)){
    $("canvasStage").style.background = backgroundImage ? `center / cover no-repeat url("${backgroundImage}")` : backgroundColor;
  } else $("canvasStage").style.background = "#f0f0ec";
}
function setControlValues(){
  Object.keys(defaults).forEach(key=>{
    $(key).value=settings[key];
    $(`${key}Value`).textContent=settings[key];
  });
}
function resetAdjustments(){settings={...defaults};activeFilter="original";setControlValues();document.querySelectorAll(".filter-card").forEach(b=>b.classList.toggle("selected",b.dataset.filter==="original"));updatePreview();}
function renderGallery(){
  galleryList.innerHTML="";
  if(!images.length){galleryList.innerHTML='<div class="gallery-empty">Your selected images will appear here.</div>';return;}
  images.forEach(item=>{
    const el=document.createElement("button");el.className=`gallery-item ${activeImage?.id===item.id?"active":""}`;el.type="button";
    el.innerHTML=`<img alt=""><span></span>`;el.querySelector("img").src=item.url;el.querySelector("span").textContent=item.name;
    el.addEventListener("click",()=>selectImage(item));galleryList.appendChild(el);
  });
}
function selectImage(item){
  activeImage=item;removedBlobUrl=null;backgroundImage=null;transparent=false;
  $("canvasStage").style.background="#f0f0ec";
  $("checkerboard").classList.add("hidden");
  resetAdjustments();updatePreview();renderGallery();
  $("removeBgBtn").disabled=false;setStatus("Image loaded");
}
function addFiles(files){
  [...files].filter(f=>f.type.startsWith("image/")).forEach(file=>{
    if(file.size>20*1024*1024){notify(`${file.name} is larger than 20 MB.`);return;}
    const url=URL.createObjectURL(file), img=new Image();
    img.onload=()=>{const item={id:crypto.randomUUID(),name:file.name,width:img.naturalWidth,height:img.naturalHeight,url,file};images.unshift(item);if(!activeImage)selectImage(item);else renderGallery();};
    img.onerror=()=>notify(`Couldn't open ${file.name}.`);
    img.src=url;
  });
}
$("chooseImage").addEventListener("click",()=>fileInput.click());
$("addMore").addEventListener("click",()=>fileInput.click());
fileInput.addEventListener("change",e=>{addFiles(e.target.files);fileInput.value="";});
["dragenter","dragover"].forEach(evt=>dropZone.addEventListener(evt,e=>{e.preventDefault();dropZone.style.outline="2px dashed #a6bd7a";}));
["dragleave","drop"].forEach(evt=>dropZone.addEventListener(evt,e=>{e.preventDefault();dropZone.style.outline="";}));
dropZone.addEventListener("drop",e=>addFiles(e.dataTransfer.files));

Object.keys(defaults).forEach(key=>$(key).addEventListener("input",e=>{settings[key]=Number(e.target.value);$(`${key}Value`).textContent=e.target.value;updatePreview();}));
$("resetAdjustments").addEventListener("click",resetAdjustments);
$("resetAll").addEventListener("click",()=>{resetAdjustments();removedBlobUrl=null;backgroundImage=null;transparent=false;if(activeImage)updatePreview();notify("Edits reset.");});
document.querySelectorAll(".filter-card").forEach(btn=>btn.addEventListener("click",()=>{activeFilter=btn.dataset.filter;document.querySelectorAll(".filter-card").forEach(b=>b.classList.toggle("selected",b===btn));updatePreview();}));

document.querySelectorAll(".panel-tab").forEach(btn=>btn.addEventListener("click",()=>{
  document.querySelectorAll(".panel-tab").forEach(b=>b.classList.toggle("active",b===btn));
  $("editPanel").classList.toggle("hidden",btn.dataset.panel!=="adjustments");
  $("filterPanel").classList.toggle("hidden",btn.dataset.panel!=="filters");
}));
document.querySelectorAll(".rail-item").forEach(btn=>btn.addEventListener("click",()=>{
  const bg=btn.dataset.tab==="background";
  document.querySelectorAll(".rail-item").forEach(b=>b.classList.toggle("active",b===btn));
  $("modeLabel").textContent=bg?"BACKGROUND":"EDIT";
  $("pageTitle").innerHTML=bg?'A cleaner cut<span>.</span>':'Make it yours<span>.</span>';
  $("backgroundPanel").classList.toggle("hidden",!bg);
  $("editPanel").classList.toggle("hidden",bg);
  $("filterPanel").classList.add("hidden");
  document.querySelectorAll(".panel-tab").forEach(b=>b.classList.remove("active"));
  if(!bg)document.querySelector('[data-panel="adjustments"]').classList.add("active");
}));

$("backgroundColor").addEventListener("input",e=>{backgroundColor=e.target.value;$("colorHex").textContent=backgroundColor.toUpperCase();if(removedBlobUrl&&!transparent&&!backgroundImage)$("canvasStage").style.background=backgroundColor;});
$("transparentBg").addEventListener("click",()=>{transparent=true;backgroundImage=null;updatePreview();notify("Transparent background selected. Export as PNG.");});
$("backgroundUpload").addEventListener("change",e=>{
  const file=e.target.files[0];if(!file)return;
  if(backgroundImage)URL.revokeObjectURL(backgroundImage);
  backgroundImage=URL.createObjectURL(file);transparent=false;
  if(removedBlobUrl){$("canvasStage").style.background=`center / cover no-repeat url("${backgroundImage}")`; $("checkerboard").classList.add("hidden");}
});

async function removeImageBackground(){
  if(!activeImage)return;
  const btn=$("removeBgBtn"),progress=$("bgProgress"),bar=progress.querySelector("span"),label=$("progressText");
  btn.disabled=true;progress.classList.remove("hidden");bar.style.width="8%";label.textContent="Loading background-removal model…";
  setStatus("Removing background");
  try{
    // The model is downloaded from the CDN on first use and then cached by the browser.
    const { removeBackground } = await import("https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.5.5/+esm");
    bar.style.width="25%";label.textContent="Finding the subject…";
    const blob=await removeBackground(activeImage.file,{
      progress:(key,current,total)=>{if(total){const pct=Math.max(25,Math.min(94,25+(current/total)*69));bar.style.width=`${pct}%`;label.textContent=`Processing ${key}…`;} }
    });
    if(removedBlobUrl)URL.revokeObjectURL(removedBlobUrl);
    removedBlobUrl=URL.createObjectURL(blob);transparent=true;backgroundImage=null;
    bar.style.width="100%";label.textContent="Background removed successfully.";
    updatePreview();setStatus("Background removed");notify("Background removed. Export as PNG to keep transparency.");
  }catch(err){
    console.error(err);label.textContent="Couldn't remove the background. Check your internet connection and try again.";
    notify("Background removal failed. Try a clear JPG or PNG and check your connection.");
    setStatus("Ready");
  }finally{btn.disabled=false;}
}
$("removeBgBtn").addEventListener("click",removeImageBackground);

function loadImage(src){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src;});}
$("downloadBtn").addEventListener("click",async()=>{
  if(!activeImage)return;
  try{
    const source=await loadImage(removedBlobUrl||activeImage.url);
    const canvas=document.createElement("canvas");canvas.width=source.naturalWidth;canvas.height=source.naturalHeight;
    const ctx=canvas.getContext("2d");
    if(removedBlobUrl&&!transparent){
      if(backgroundImage){const bg=await loadImage(backgroundImage);ctx.drawImage(bg,0,0,canvas.width,canvas.height);}
      else{ctx.fillStyle=backgroundColor;ctx.fillRect(0,0,canvas.width,canvas.height);}
    }
    const f=filterSettings[activeFilter]||{};
    const brightness=(settings.brightness+(f.brightness??100)-100)/100;
    const contrast=(settings.contrast+(f.contrast??100)-100)/100;
    const saturation=(settings.saturation+(f.saturation??100)-100)/100;
    const grayscale=Math.min(100,settings.grayscale+(f.grayscale||0));
    const warm=settings.warmth+(f.warmth||0);
    ctx.filter=`brightness(${Math.max(0,brightness)}) contrast(${Math.max(0,contrast)}) saturate(${Math.max(0,saturation)}) grayscale(${grayscale}%) blur(${settings.blur}px) sepia(${Math.max(0,warm)/100}) hue-rotate(${warm<0?Math.abs(warm)*1.3:0}deg)`;
    ctx.drawImage(source,0,0,canvas.width,canvas.height);ctx.filter="none";
    const mime=removedBlobUrl&&transparent?"image/png":"image/jpeg";
    canvas.toBlob(blob=>{
      if(!blob){notify("Export failed.");return;}
      const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;
      a.download=`forma-${activeImage.name.replace(/\.[^.]+$/,"")}.${mime==="image/png"?"png":"jpg"}`;
      a.click();URL.revokeObjectURL(url);notify("Your edited image is ready.");
    },mime,.94);
  }catch(err){console.error(err);notify("Couldn't export this image.");}
});

setControlValues();
