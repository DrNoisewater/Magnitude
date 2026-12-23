/* Magnitude: the five parts of the lab's ladder, biggest to smallest. hue = the part's colour everywhere in the lab. */
(function(){
const MG=window.MG;
MG.ZONES=[
 {name:'Deep space',hue:'#ab9bff',st:['universe','milkyway']},
 {name:'Our corner of space',hue:'#ffb765',st:['solar','sun','earth']},
 {name:'Things you can see',hue:'#74d9a8',st:['everest','whale','ant']},
 {name:'Under the microscope',hue:'#ff9690',st:['hair','blood','virus']},
 {name:'Inside everything',hue:'#79c8ff',st:['dna','atom','nucleus','proton','planck']}];
MG.zoneOf=id=>MG.ZONES.find(z=>z.st.includes(id))||{name:'Any two things',hue:'#e9dcc0',st:[]};
})();
