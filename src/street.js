export const foldStreet=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase().replace(/\s+/g,' ').trim();
export function streetTitle(p){return p.street&&!foldStreet(p.title).includes(foldStreet(p.street))?p.title+' - '+p.street:p.title;}
export function nearbyStreets(s){return [...new Set(String(s||'').split(/[;\n]+/).map(x=>x.trim()).filter(Boolean))].slice(0,8).join('; ');}
