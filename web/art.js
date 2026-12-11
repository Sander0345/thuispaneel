const paths={
 home:'m3 11 9-7 9 7 M6 9v11h5v-6h3v6h4V9',grid:'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',cal:'M4 6h16v15H4z M8 3v6 M16 3v6 M4 11h16 M8 15h2 M14 15h2',alarm:'M19 13a7 7 0 1 1-14 0 7 7 0 0 1 14 0z M12 9v4l3 2 M3 6l4-3 M17 3l4 3 M7 19l-2 2 M17 19l2 2',settings:'M4 7h8m4 0h4 M4 17h3m4 0h9 M12 4h4v6h-4z M7 14h4v6H7z',power:'M12 2v10 M6.3 5.7a8.6 8.6 0 1 0 11.4 0',door:'M3 21h18 M6 21V4h12v17 M8 20V6l7-1v16 M12 13h.2',sun:'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z M12 2v2m0 16v2 M2 12h2m16 0h2 M5 5l1.5 1.5m11 11L19 19 M5 19l1.5-1.5m11-11L19 5',moon:'M20 15.4A8.8 8.8 0 0 1 8.6 4a8.8 8.8 0 1 0 11.4 11.4z',sofa:'M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3 M5 11a2 2 0 0 0-3 2v5h20v-5a2 2 0 0 0-4 0v1H6v-1a2 2 0 0 0-1-2z M5 18v2m14-2v2',bath:'M3 13h18l-1 4a3 3 0 0 1-3 2H7a3 3 0 0 1-3-2z M6 13V6a3 3 0 0 1 6 0 M10 7h4 M7 19l-1 2m11-2 1 2',bed:'M3 18V7m18 11V9 M3 14h18 M3 17h18 M5 13v-3h5v3m2 0V9h5a3 3 0 0 1 3 3v1',arrow:'m9 5 7 7-7 7',diag:'M6 17 18 5m-9 0h9v9',down:'m6 9 6 6 6-6',close:'m6 6 12 12M6 18 18 6',bulb:'M9 17c0-2-3-3.5-3-7a6 6 0 0 1 12 0c0 3.5-3 5-3 7z M9 20h6',tv:'M3 5h18v13H3z M9 21h6m-3-3v3',fan:'M12 12C8 3 16-1 17 6c.4 2-1 4-4 6 M12 12c10 1 11 9 4 7-2-.5-3-3-4-6 M12 12C6 20-1 16 4 12c2-1.5 5-1.5 8 0',cloud:'M5 18a4 4 0 0 1-1-8 6.5 6.5 0 0 1 12-1 4.5 4.5 0 1 1 2 9z',pin:'M18 10c0 5-6 11-6 11S6 15 6 10a6 6 0 1 1 12 0z M14 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0z',screen:'M3 4h18v14H3z M9 21h6',sound:'M3 9h4l5-4v14l-5-4H3z M16 8a6 6 0 0 1 0 8m2-11a10 10 0 0 1 0 14',back:'m14 5-7 7 7 7',check:'m4 12 5 5L20 6',link:'m9 15 6-6 M8 17l-2 2a4 4 0 0 1-5-5l4-4a4 4 0 0 1 5 0 M16 7l2-2a4 4 0 0 1 5 5l-4 4a4 4 0 0 1-5 0',sunrise:'M2 17h20 M4 21h16 M7 17a5 5 0 0 1 10 0 M12 3v5 M3 10l3 2m12 0 3-2',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M12 6v6l4 2',cast:'M3 9V4h18v15h-9 M3 14c3 0 6 2 6 6m-6-2a2 2 0 0 1 2 2'};
export const icon=(k,s=20)=>'<svg aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+(paths[k]||paths.bulb)+'"/></svg>';
// Orthographic cutaway, drawn from simple planes. This is a room diagram, not a measured floor plan.
export function house(){
 const xy=(x,y,z=0)=>[255+(x-y)*1.12,45+(x+y)*.46-z].map(v=>v.toFixed(1)).join(',');
 const poly=(v,c,stroke='#5d80c2',w=.85)=>'<polygon points="'+v.map(p=>xy(...p)).join(' ')+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
 const line=(a,b,c='#88a5d6',w=.8)=>'<path d="M'+xy(...a)+' L'+xy(...b)+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>';
 function box(x,y,z,w,d,h,top='#fcfdff',left='#d7e4f8',right='#afc9f0'){return poly([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]],top)+poly([[x,y+d,z+h],[x+w,y+d,z+h],[x+w,y+d,z],[x,y+d,z]],left)+poly([[x+w,y,z+h],[x+w,y+d,z+h],[x+w,y+d,z],[x+w,y,z]],right)}
 const wall=(...a)=>box(...a,'#fff','#e8f0fd','#c6d9f5');
 let a=box(0,0,-9,176,139,8,'#ecf3ff','#abc6ed','#94b3de');
 for(let y=8;y<139;y+=9){a+=line([0,y,0],[176,y,0],'#c4d7ef',.55);for(let x=(y%3)*9+20;x<176;x+=44)a+=line([x,y-8,0],[x,y,0],'#c4d7ef',.5)}
 a+=wall(0,0,0,176,3,41)+wall(0,0,0,3,139,41);
 // Back windows and mullions.
 for(const x of [22,52,111,135]){a+=poly([[x,3,13],[x+19,3,13],[x+19,3,33],[x,3,33]],'#c5ddfc');a+=line([x+9.5,3,13],[x+9.5,3,33]);a+=line([x,3,22],[x+19,3,22]);}
 a+=wall(88,3,0,3,48,31)+wall(90,63,0,48,3,19)+wall(151,63,0,25,3,19);
 // Bed with two pillows and folded quilt.
 a+=box(109,12,0,47,45,5)+box(109,13,5,47,45,4,'#e7e9fc')+box(108,11,0,49,3,16)+box(112,16,9,16,8,2)+box(135,16,9,16,8,2)+box(109,31,9,47,25,2,'#b9cdf3');a+=line([110,35,12],[155,35,12]);
 // Wall screen, console, rug, sofa and table.
 a+=poly([[3,20,16],[3,52,16],[3,52,35],[3,20,35]],'#6288c5')+poly([[3.5,22,18],[3.5,50,18],[3.5,50,33],[3.5,22,33]],'#b8d5fa')+box(4,17,0,9,40,7);
 a+=poly([[22,38,1],[72,38,1],[72,86,1],[22,86,1]],'#d5e5fb');
 a+=box(34,46,1,16,26,6,'#eff5ff')+box(60,37,0,17,48,6)+box(61,38,6,13,22,4,'#d7e5f8')+box(61,61,6,13,22,4,'#d7e5f8')+box(74,37,6,4,48,10)+box(60,36,6,18,3,7)+box(60,83,6,18,3,7);
 a+=wall(3,99,0,47,3,18)+wall(65,99,0,29,3,18)+wall(91,70,0,3,69,22);
 // Bath, inner basin and mat.
 a+=box(117,78,0,44,21,9)+poly([[121,81,9.3],[156,81,9.3],[156,95,9.3],[121,95,9.3]],'#c8ddf5')+box(157,111,0,14,16,11)+poly([[119,109,.3],[142,109,.3],[142,120,.3],[119,120,.3]],'#d7e4f7');
 // Low cutaway lip, leaving the hall entrance open.
 a+=wall(0,136,0,35,3,5)+wall(56,136,0,120,3,5)+wall(173,3,0,3,136,5);
 const dot=(x,y)=>'<g transform="translate('+xy(x,y,2).replace(',',' ')+')"><ellipse rx="7" ry="3.3" fill="#8bb1ee" opacity=".3"/><circle cy="-3" r="3.6" fill="#396edf" stroke="#fff" stroke-width="1.5"/></g>';
 a+=dot(35,119)+dot(42,82)+dot(146,106)+dot(105,50);
 return '<svg class="house" aria-hidden="true" viewBox="75 -10 400 216"><g>'+a+'</g></svg>';
}
