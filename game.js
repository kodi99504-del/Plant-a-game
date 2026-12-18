const grid = document.querySelector('#garden-grid');
const moneyEl = document.querySelector('#money');
const tip = document.querySelector('#garden-tip');
const plantBtn = document.querySelector('#plant-btn');
const plotCount = 6;
let unlockedPlots = 3;
let money = 12;
let plants = Array(plotCount).fill(null);
const SAVE_KEY = 'sprout-and-sell-save-v1';
try {
  const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
  if (saved) { money = Number.isFinite(saved.money) ? saved.money : money; plants = Array.isArray(saved.plants) ? saved.plants : plants; unlockedPlots = saved.unlockedPlots || unlockedPlots; }
} catch (error) { console.warn('Could not load local save', error); }
function saveGame(){ localStorage.setItem(SAVE_KEY, JSON.stringify({ money, plants, unlockedPlots })); }
const stages = [{name:'Seed', icon:'🌰'}, {name:'Sprout', icon:'🌱'}, {name:'Growing', icon:'🌿'}, {name:'Blooming', icon:'🌼'}, {name:'Ready to sell', icon:'🌻'}];

function render(){
  saveGame();
  moneyEl.textContent = `$${money}`;
  grid.innerHTML = '';
  plants.forEach((plant, index) => {
    const plot = document.createElement('div'); plot.className = `plot ${plant ? '' : 'empty'}`;
    if (index >= unlockedPlots) {
      plot.className = 'plot locked';
      plot.innerHTML = `<div class="empty-content"><div>🔒</div><strong>Locked plot</strong><br><small>Unlock for $150</small><button class="unlock">Buy plot · $150</button></div>`;
      plot.querySelector('.unlock').onclick = () => buyPlot(index);
    } else if (!plant) { plot.innerHTML = `<div class="empty-content"><div>＋</div>Empty plot<br><small>Plant here</small></div>`; plot.onclick = () => plantSeed(index); }
    else {
      const stageIndex = Math.min(4, Math.floor(plant.progress / 25)); const stage = stages[stageIndex];
      plot.innerHTML = `<div class="plant-card"><div><div class="plant-visual ${stageIndex > 0 && stageIndex < 4 ? 'growing' : ''}">${stage.icon}</div><div class="plant-name">Sunny sunflower</div><div class="stage">${stage.name} · ${Math.round(plant.progress)}%</div><div class="progress"><i style="width:${plant.progress}%"></i></div></div><div class="actions"><button class="water">💧 Water</button>${stageIndex === 4 ? '<button class="sell">Sell +$8</button>' : '<button class="wait" disabled>Keep growing</button>'}</div></div>`;
      plot.querySelector('.water').onclick = () => water(index);
      const sell = plot.querySelector('.sell'); if (sell) sell.onclick = () => sellPlant(index);
    }
    grid.appendChild(plot);
  });
  const growing = plants.filter(Boolean).length; tip.textContent = growing ? `${growing} plant${growing > 1 ? 's are' : ' is'} growing. Keep the soil moist!` : 'You have an empty plot. Plant your first seed!';
}
function plantSeed(index){ if(money<3){alert('You need $3 to plant a seed. Sell a harvest first!');return} money-=3; plants[index]={progress:5,lastWatered:Date.now()}; render(); }
function water(index){ const p=plants[index]; if(!p)return; p.progress=Math.min(100,p.progress+12); p.lastWatered=Date.now(); render(); }
function sellPlant(index){ money+=8; plants[index]=null; render(); }
function buyPlot(index){ if(index!==unlockedPlots)return; if(money<150){alert('You need $150 to unlock a new plot. Keep growing and selling!');return} money-=150; unlockedPlots++; render(); }
setInterval(()=>{ plants.forEach(p=>{if(p && p.progress<100) p.progress=Math.min(100,p.progress+1)}); render(); },1000);
plantBtn.onclick=()=>{ const index=plants.findIndex((p,i)=>i<unlockedPlots&&!p); if(index<0){alert('All unlocked plots are full. Buy another plot or harvest a plant!');return} plantSeed(index); };
render();
