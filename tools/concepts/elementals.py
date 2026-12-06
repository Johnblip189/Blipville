import os
# The Elementals, slug version 3 (no eye stalks): a low, wide, glossy body with normal Blip eyes, a wavy foot skirt, a drip trail,
# and the element's crest rising from its back. Eyes are drawn by the game (rows 5-6, x 4-5 and 10-11).
import importlib.util
_sp=importlib.util.spec_from_file_location("d3",os.path.join(os.path.dirname(os.path.abspath(__file__)),"defs3.py"));_d3=importlib.util.module_from_spec(_sp);_sp.loader.exec_module(_d3)
T = ["................",
     "................",
     "................",
     "....oooooooo....",
     "..ooobbbbbbooo..",
     ".obbbbbbbbbbbbo.",
     "obbbbbbbbbbbbbBo",
     "obbpbbbmmbbpbbBo",
     "obbbbbbbbbbbbbBo",
     "oBbbbbbbbbbbbbBo",
     ".offffffffffffo.",
     "..oofoofoofoofo."]
def make(crest, extra=(), foot=None):
    g=[list(r) for r in T]
    for i,row in enumerate(crest):
        for j,ch in enumerate(row):
            if ch!='.': g[i][6+j]=ch
    g[4][5]="l"; g[4][6]="l"                      # a wet gloss on its back
    for (r,c,ch) in extra: g[r][c]=ch
    if foot: g[11]=list(foot)
    return ["".join(r) for r in g]
CRESTS = {"Cindrel":[".yy.","yrry","ryyr"],"Rivulet":[".ww.","wccw","cwwc"],"Thornwick":["g..g",".gg.","gggg"],"Thundrel":["..yy",".yy.","yy.."],
          "Pebblor":[".kk.","kkdk","kdkk"],"Whirlwick":[".xx.","xxxx","xxxx"],"Frostwick":["w..w","w.ww","wwww"],"Sugarwick":[".rw.","wrrw","rwwr"],
          "Wispwick":["..p.",".pp.","pppp"],"Stardrel":[".ww.",".w..",".ww."]}
EXTRA = {"Cindrel":[(8,2,"a"),(8,13,"a"),(9,6,"r")],"Rivulet":[(8,3,"w"),(8,12,"w"),(9,6,"c"),(9,9,"c")],
         "Thornwick":[(6,0,"g"),(7,0,"g"),(6,15,"g"),(7,15,"g"),(8,1,"g"),(8,14,"g")],"Thundrel":[(8,1,"y"),(8,2,"y"),(8,13,"y"),(8,14,"y")],
         "Pebblor":[(8,3,"d"),(8,12,"d"),(9,7,"d")],"Whirlwick":[(8,1,"x"),(9,2,"x"),(8,14,"x"),(9,13,"x")],
         "Frostwick":[(8,2,"w"),(8,13,"w"),(9,7,"w")],"Sugarwick":[(6,2,"y"),(8,3,"r"),(9,12,"y"),(6,13,"r"),(9,6,"w")],
         "Wispwick":[(8,3,"l"),(8,12,"l")],"Stardrel":[(6,2,"w"),(9,4,"w"),(7,13,"w"),(9,9,"w"),(6,11,"w")]}
NOTES = {"Cindrel":"a flame rises from its back, ember foot","Rivulet":"clear blue, a droplet crest, rippling foot","Thornwick":"a sprout on top, leafy frills at its sides",
 "Thundrel":"a bolt-shaped crest, sparks along its sides","Pebblor":"a boulder shell on its back, gravel foot","Whirlwick":"a cloud puff crest, a swirl on its side",
 "Frostwick":"crystal spines on its back, frosty foot","Sugarwick":"a frosting swirl, sprinkles, syrup foot","Wispwick":"a ghostly flame, its foot fades to mist",
 "Stardrel":"a crescent, a starfield skin, comet foot"}
E={}
for n,old in _d3.E.items():
    E[n]=dict(type=old['type'],name2=old['name2'],note=NOTES[n],pal=old['pal'],eyes=5,
              body=make(CRESTS[n],EXTRA[n],foot="..o.o.o..o.o.o.." if n=="Wispwick" else None))
