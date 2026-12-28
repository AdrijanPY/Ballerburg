// Sprites are drawn on a pixel grid. Each row corresponds to one row of pixels.
const colors = {
  '#':'#110f22','w':'#fffce8','y':'#ffe47e','g':'#ffbe31','o':'#d97920','m':'#90422c',
  'x':'#482b31','f':'#fac483','t':'#bd7545','l':'#834227','k':'#4b2930',
  'a':'#d3deea','b':'#8995ac','c':'#535c77','d':'#32374e','e':'#202034',
  'B':'#3266dc','L':'#59bcff','D':'#1b3283','R':'#ed3e48','H':'#ff8975','F':'#921b38',
  's':'#ff9c58','v':'#4e2848','z':'#8b61ab'
}
export const sprites = {
 people:['...####.........','..#yyyy#..###...','..#ttff#.#ggo#..','..#tfft#.#tff#..','...#ff#..#ttt#..','..#LttL#..###...','.#LLBBLL##RDD#..','#LLBBBBLL#RRRR#.','#LBBLLBBL#RRRR#.','#BBBBBBBB#FFFF#.','#DDBBBBDD#####..','.########.......'],
 smile:['....####....','..##yyyy##..','.#yyyyyyyg#.','.#yyyyyyyg#.','#yy##yy##yg#','#yy##yy##yg#','#yyyyyyyyyg#','#yg#yyyy#gg#','.#gg####gg#.','.#yggggggg#.','..##oooo##..','....####....'],

 logo:[
 '..#.............#..',
 '.#g#....###....#g#.',
 '.#g##..#gyy#..##g#.',
 '.#g#.#.#ggg#.#.#g#.',
 '.###..#.###.#..###.',
 '..#.....#.......#..',
 '#y#y#y#y#y#y#y#y#y#',
 '#gyyyyyyyyyyyyyyyg#',
 '.#ogggggggggggggo#.',
 '..#gyg#gyyyg#gyg#..',
 '..#gyg#ggggg#gyg#..',
 '..#ggggggooggggg#..',
 '..#gggo#####oggg#..',
 '.#ogggo#####ogggo#.',
 '.#oggo#######oggo#.',
 '#ogggg#######ggggo#',
 '###################'],
 coin:['....kkkk....','..kkwyygkk..','.kwyyggggok.','.kyggoyggok.','kyggooygggok','kyggggygggok','kgggggygggok','kggggyyyggok','.kggggggook.','.koggggoomk.','..kkooomkk..','....kkkk....'],
 brick:['......######....','.....#ssssss#...','....#sRRRRRs#...','...#sssssss##...','..##RRRRRRl##...','.#ss######sss#..','#sssssss#sssss#.','#RRRRRRl#RRRRRl#','#Rllllll#Rlllll#','################'],
 powder:['....########....','...#tfffffft#...','..#xbbbbbbbbx#..','..#bbaaaaabbb#..','..#ttltflttll#..','..#ttltflttll#..','.#ltlf#yy#tllk#.','.#abba#gg#abbc#.','.#bbbygooggbcc#.','.#ltfl#gg#tllk#.','..#ttltflttll#..','..#ttltflttll#..','..#bbaaaaabbc#..','..#xbbbbccccx#..','...#llllllll#...','....########....'],
 ball:['.....####.....','...##bbbb##...','..#baaaaabc#..','.#bawwaabbcc#.','.#awaabbcccd#.','#baabbbccccdd#','#babbccccdddd#','#bbbcccddddde#','#cbccddddddee#','.#ccdddddeee#.','.#ddddddeeec#.','..#deeeeeec#..','...##cccc##...','.....####.....'],
 cannon:['..................##..','.................#ab#.','...............##caa#.','.............##aabcab#','...........##aabbc#bc#','.........##aabbcdd###.','.......##aabbcddd##...','.....##aabbcddd##.....','....#abbcdddd##.......','...#cb######d#........','...#d#tyyyyt#.........','...#tytkkktyt#........','...#ytktgtktg#........','...#gtkgygktg#........','..#ktgktotktok######..','.#tx#gtkkkto#tttttto#.','#xxkk#tooot#xllllllx#.','######kkkkk##########.'],
 hammer:['........##.....','..####.#aa#....','.#baaa#aaa#....','#baaaawwbb##...', '.##cbabwabb#...', '...##cbaaba#...', '....#t#bcba##..','...#ftl#.#baa#.','..#ftl#...#bc#.','.#ftl#.....##..','#ftl#..........','#tl#...........','.##............'],
 shop:['..############..','.#HHHwwwHHHwww#.','.#RRRwwwRRRwww#.','#RRRwwwRRRRwwww#','#RRRaaaRRRRaaaa#','#FFFbbbFFFFbbbb#','.##l######kll##.','..#t#......lt#..','..#t#.ygg..lt#..','..#t#ggggg.lt#..','.##############.','.#tfffffffffft#.','.#ltlltlltlltl#.','.#llllllllllll#.','.##############.'],
 flag:['..y............','.ygy...........','..l####........','..lBLLL###..##.','..lBBBBBLL##L#.','..lBBBBBBBBBD#.','..lBBDDBBBBDD#.','..lDDD##DDDDD#.','..l###..#####..','..l............','..t............','..t............','..t............'],
 shield:['........yy........','......yywwyy......','...yyywwggwwyyy...','.yywwwggggggwwwyy.','.ygoggggggggggogy.','.ygDBBBBBBBBBBDgy.','.ygDBLLLLBBBBBDgy.','.ygDBBBBBBBBBBDgy.','.ygDBByBByBByBDgy.','.ygDBByyywyyyBDgy.','.ygDBBygggggyBDgy.','.ygDBBgggggggBDgy.','.ygDBBBBBBBBDDDgy.','..ygDBBBBBBBDDgg..','..ygDBBBBBBBDDgo..','...ygDBBBBBDDgo...','....ygDBBBDDgo....','.....ygDDDdgo.....','......yggggo......','.......yggo.......','........oo........'],
 crown:['......o....','o....oyo..o','yo..oyyyooy','gyyygygyyyg','gyoBgggRgyg','oggggyggggo','oyyyyyyyyyo'],
 king:['...y..y..y...','...gyygyyg...','...ggggggg...','..#llffffl#..','..#tff#ff##..','..#llffftf#..','..#tlwwwll#..','.##wtlttlww#.','#BwawlllwayB#','#BBawwgwawBB#','#fBBaygyBBff#','#BwaBByBBawB#','#BBwBBBBBwBB#','#DDDwwwwwDDD#','###kk###kk###'],
}
export const team = i=> i?{B:colors.R,L:colors.H,D:colors.F}:{}
export function sprite(ctx,name,x,y,scale=1,overrides={}){
 const rows=sprites[name], palette={...colors,...overrides}
 rows.forEach((row,j)=>{for(let i=0;i<row.length;i++){
   if(!palette[row[i]])continue
   ctx.fillStyle=palette[row[i]];ctx.fillRect(x+i*scale,y+j*scale,scale,scale)
 }})
}
export function icon(name,side=0,overrides={}){
 const c=document.createElement('canvas'),rows=sprites[name]
 c.width=Math.max(...rows.map(r=>r.length)); c.height=rows.length
 sprite(c.getContext('2d'),name,0,0,1,{...team(side),...overrides})
 return c.toDataURL()
}
