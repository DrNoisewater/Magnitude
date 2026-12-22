/* Magnitude: what there is to do. Zones (the five parts of the journey), one measuring job per station,
   and the things the size test can ask about.                                                         */
(function(){
const MG=window.MG;
// biggest to smallest; hue = the zone's colour everywhere in the app
MG.ZONES=[
 {name:'Deep space',hue:'#ab9bff',st:['universe','milkyway']},
 {name:'Our corner of space',hue:'#ffb765',st:['solar','sun','earth']},
 {name:'Things you can see',hue:'#74d9a8',st:['everest','whale','ant']},
 {name:'Under the microscope',hue:'#ff9690',st:['hair','blood','virus']},
 {name:'Inside everything',hue:'#79c8ff',st:['dna','atom','nucleus','proton','planck']}];
MG.zoneOf=id=>MG.ZONES.find(z=>z.st.includes(id))||{name:'Any two things',hue:'#e9dcc0',st:[]};

/* Measuring jobs. from/to are in the station's own units (or at(v) returns [from,to]).
   mode: 'mid'  the line must sit roughly on the target (its middle is checked)
         'from' one end must be at `from`, the other may point anywhere
         'free' only the length counts
   own: 1       the answer is the size on the card, which stays hidden until it is measured
   check(st)    a job without the measuring tape: done when it returns true                             */
MG.JOBS={
 universe:{own:1,q:'How wide is everything we can see? Measure from one side of the dashed edge to the other.',from:[-46.5,0],to:[46.5,0],
  tip:'Go straight through the middle, from edge to edge.',done:'93 billion light-years. A light-year is how far light flies in a whole year, about 9 trillion km.'},
 milkyway:{q:'How far are we from the middle of our galaxy? Measure from the Sun to the bright centre.',from:[0,0],to:[0,26],mode:'from',
  tip:'Find the "Sun is here" label, then stretch the tape to the centre of the yellow bar.',done:'26,000 light-years. The light we see from there set off during the last ice age.'},
 solar:{q:'How far is Neptune from the Sun? Measure from the Sun to the outermost ring.',from:[0,0],to:[30.07,0],mode:'from',
  tip:'Start on the Sun. Neptune\'s path is the biggest circle, and any point on it will do.',done:'4.5 billion km. A jet plane would need about 570 years to fly there.'},
 sun:{own:1,q:'How wide is the Sun? Measure straight across the ball.',from:[-1,0],to:[1,0],
  tip:'Go through the middle, from edge to edge. Leave out the glow.',done:'1.4 million km. A jet plane would need about two months to cross it.'},
 earth:{q:'How deep is the centre of the Earth? Measure from the middle out to the surface.',from:[0,0],to:[0,-1],mode:'from',
  tip:'The corner of the cutaway is the exact centre. Stop where the ground stops.',done:'About 6,400 km. The deepest hole anyone has dug is only 12 km deep.'},
 everest:{own:1,q:'How high is the top of Everest? Measure from the sea level line up to the summit.',at:v=>{const y=MG.everestBase(v);return[[0,y],[0,y-8.849]]},
  tip:'Go straight up from the "Sea level" line to the very tip.',done:'8.8 km, almost as high as passenger planes fly.'},
 whale:{own:1,q:'How long is a blue whale? Measure from its nose to the end of its tail.',from:[-15,-2],to:[15,-2],
  tip:'Start at the very front of the head and stop at the tips of the tail.',done:'30 metres: as long as two and a half buses.'},
 ant:{own:1,q:'How long is this ant? Measure its body from head to tail end. Feelers don\'t count.',at:()=>MG.antEnds(),
  tip:'Go from the front of the head, just behind the jaws, to the back of the big round abdomen.',done:'5 millimetres. Two hundred of them, nose to tail, would make one metre.'},
 hair:{own:1,q:'How wide is one hair? Measure straight across the round slice on the left.',from:[-9,0],to:[-2,0],
  tip:'Go through the middle of the round slice, from edge to edge.',done:'70 µm. That is 0.07 of a millimetre, about the smallest width you can see with your own eyes.'},
 blood:{own:1,q:'How wide is a red blood cell? Measure across one of the round red ones.',from:[-11.75,-5],to:[-4.25,-5],mode:'free',
  tip:'Pick a round red cell and go through its middle, from edge to edge.',done:'7.5 µm. About ten of them side by side are as wide as one hair.'},
 virus:{q:'How wide is the virus? Measure across the round body, without the spikes.',from:[-8,-2.2],to:[2,-2.2],
  tip:'Go from one side of the beaded ring to the other, through the middle.',done:'100 nm. Seventy-five of them would fit across one red blood cell.'},
 dna:{q:'How tall is one full twist of DNA? Measure the arrow next to the ladder.',from:[3.2,-5.4],to:[3.2,-2],mode:'free',
  tip:'Go from the top of the arrow to the bottom of the arrow.',done:'3.4 nm, with about 10 rungs in every full twist.'},
 atom:{own:1,q:'How wide is a carbon atom? Measure across the outer ring.',from:[-75,0],to:[75,0],prep:st=>{st.mag=1;st.stadium=false;st.view='bohr'},
  tip:'Go through the middle, from one side of the big ring to the other.',done:'150 pm. That is 0.15 of a millionth of a millimetre.'},
 nucleus:{q:'How wide is a single proton or neutron? Measure across one of the balls.',from:[-.8,0],to:[.8,0],mode:'free',tol:.22,
  tip:'Pick a ball at the front that you can see all of, and go from edge to edge.',done:'About 1.6 fm. A femtometre is a millionth of a millionth of a millimetre.'},
 proton:{own:1,q:'How wide is one proton? Measure across the pink ball.',from:[-.85,-.28],to:[.85,-.28],
  tip:'Go through the middle of the pink ball, from edge to edge.',done:'1.7 fm. The quarks inside are at least a thousand times smaller still.'},
 planck:{q:'No tape can measure this. Walk down the scale instead: open the Guess tab and slide all 20 steps down.',check:st=>st.k>=20,
  done:'20 steps, each one 10 times smaller. Nobody has ever seen what is down there.'}
};

/* Size test: [id in MG.OBJECTS, how to say it in a sentence, station that teaches it]. Biggest first. */
MG.TEST=[['universe','the observable universe','universe'],['milkyway','the Milky Way','milkyway'],['solar','the Solar System','solar'],['sun','the Sun','sun'],
 ['jupiter','Jupiter','solar'],['earth','Earth','earth'],['mars','Mars','solar'],['moon','the Moon','earth'],['everest','Mount Everest','everest'],['pitch','a football pitch','whale'],
 ['whale','a blue whale','whale'],['human','a grown-up','whale'],['ant','an ant','ant'],['sand','a grain of sand','ant'],['hair','the width of a hair','hair'],['redcells','a red blood cell','blood'],
 ['bacteria','a gut bacterium','blood'],['virus','a coronavirus','virus'],['dna','the width of DNA','dna'],['atom','a carbon atom','atom'],['nucleus','the nucleus of an atom','nucleus'],['proton','a proton','proton']];
MG.RANKS=[[0,'New explorer'],[40,'Size spotter'],[60,'Scale scientist'],[78,'Master measurer'],[92,'Magnitude master']];
})();
