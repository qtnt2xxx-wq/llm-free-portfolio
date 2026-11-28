const API='https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,cardano,polkadot,polygon,base,arbitrum&vs_currencies=usd';
const SYM={bitcoin:'BTC',ethereum:'ETH',solana:'SOL',cardano:'ADA',polkadot:'DOT',polygon:'MATIC',base:'BASE',arbitrum:'ARB'};
let prices={};

async function fetchPrices(){
  try{
    const r=await fetch(API);
    if(!r.ok) throw new Error('HTTP '+r.status);
    prices=await r.json();
    renderPrices();
    renderPortfolio();
  }catch(e){
    document.getElementById('pricesList').innerHTML='<p class=note>Unable to load prices. Please try again later.</p>';
    console.error(e);
  }
}

function fmt(n){return n===undefined||n===null?'--':new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n);}

function renderPrices(){
  const el=document.getElementById('pricesList');
  el.innerHTML='';
  Object.keys(SYM).forEach(id=>{
    const usd=prices[id]?.usd;
    const div=document.createElement('div');
    div.className='price-card';
    div.innerHTML='<div class=sym>'+SYM[id]+'</div><div class=val>'+fmt(usd)+'</div>';
    el.appendChild(div);
  });
}

function getPortfolio(){try{return JSON.parse(localStorage.getItem('portfolio')||'[]');}catch(e){return [];}}
function setPortfolio(list){localStorage.setItem('portfolio',JSON.stringify(list));}

function renderPortfolio(){
  const list=getPortfolio();
  const el=document.getElementById('portfolioList');
  if(!list.length){el.innerHTML='<p class=note>No assets yet.</p>';document.getElementById('totalValue').textContent=fmt(0);return;}
  el.innerHTML='';
  let total=0;
  list.forEach((item,idx)=>{
    const usd=prices[item.id]?.usd||0;
    const val=item.amount*usd;
    total+=val;
    const div=document.createElement('div');
    div.className='asset';
    div.innerHTML='<span><strong>'+SYM[item.id]+'</strong> '+item.amount+'</span><span>'+fmt(val)+'</span><button data-i='+idx+'>Remove</button>';
    el.appendChild(div);
  });
  document.getElementById('totalValue').textContent=fmt(total);
  el.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
    const i=+b.getAttribute('data-i');
    const list=getPortfolio();list.splice(i,1);setPortfolio(list);renderPortfolio();
  }));
}

document.getElementById('addBtn').addEventListener('click',()=>{
  const id=document.getElementById('coinSelect').value;
  const amt=parseFloat(document.getElementById('amountInput').value);
  if(!amt||amt<=0) return;
  const list=getPortfolio();list.push({id,amount:amt});setPortfolio(list);renderPortfolio();
  document.getElementById('amountInput').value='';
});

fetchPrices();
setInterval(fetchPrices,60000);
