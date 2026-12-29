// Local fixtures keep the original search controls usable during an API outage.
export function sampleHotels(params, cities) {
  const hotels = cities.map((location,i)=>{
    const hues=['#ce8753','#4c8d91','#7178a1','#bd6854'];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 330">
    <rect width="600" height="330" fill="#f8dfb2"/><circle cx="${100+i*31}" cy="85" r="50" fill="#f7ac43"/>
    <path d="M0 210L160 90 410 220 480 110 600 150V330H0" fill="${hues[i%4]}"/>
    <path fill="#233850" d="M0 260L170 170 370 250 600 145V330H0"/>
    <path fill="#fcf2dc" d="M120 310V180H230V125Q300 15 370 125V180H480V310"/>
    <path fill="#b45536" d="M100 180L175 125 250 180M350 180L425 125 500 180M220 125Q300 -10 380 125"/>
    ${[150,205,275,345,400].map((x,j)=>`<path fill="#223247" d="M${x} 310v-85a${j===2?25:17} 32 0 0 1 ${j===2?50:34} 0v85"/>`).join('')}
    <path fill="#597f78" d="M0 310H600V330H0"/></svg>`;
    return {location,id:i,name:['Amber','Juniper','Orchid','Cedar'][i%4]+' House '+location,
      price:1800+350*i,rating:3.4+(i*7%16)/10,description:'A courtyard stay in '+location+' with breakfast and Wi-Fi. Fictional sample listing.',
      thumbnail:'data:image/svg+xml,'+encodeURIComponent(svg)};
  }).filter(h=>(!params.location||h.location===params.location)&&h.name.toLowerCase().includes((params.search||'').toLowerCase())&&
  h.price>=(params.min_price||0)&&h.price<=(params.max_price||Infinity)&&h.rating>=(params.min_rating||0));
  if(params.order_by){
    const field=params.order_by.replace('-','');
    hotels.sort((a,b)=>(field==='name'?a.name.localeCompare(b.name):a[field]-b[field])*(params.order_by.startsWith('-')?-1:1));
  }
  return {hotels:hotels.slice(params.skip,params.skip+params.limit),count:hotels.length};
}
