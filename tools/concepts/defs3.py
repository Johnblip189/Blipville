# The Elementals, slug version 2: tall eye stalks, a low wide body, a wavy foot. Each element's crest rises between the stalks.
T = ["..owwo....owwo..",
     "..oweo....oweo..",
     "...obo....obo...",
     "...obo....obo...",
     "...obo....obo...",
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
            if ch!='.': g[3+i][6+j]=ch
    for (r,c,ch) in extra: g[r][c]=ch
    if foot: g[11]=list(foot)
    return ["".join(r) for r in g]
E = {
 "Cindrel":   dict(type="spark", name2="Fire slug", note="a flame rises between its eye stalks; ember foot",
   body=make([".yy.","yrry","ryyr"],[(7,1,"a"),(8,2,"a"),(7,14,"a"),(8,13,"a")]),
   pal=dict(o="#3a1208",b="#f07a30",B="#b84a14",l="#ffd8a8",p="#ff8a8a",w="#fff0c0",e="#2a0c06",m="#7a2a10",f="#ff4a1a",y="#ffd23a",r="#ff4a1a",a="#ffd23a")),
 "Rivulet":   dict(type="splash", name2="Water slug", note="clear blue body, a droplet crest, rippling foot",
   body=make([".ww.","wccw","cwwc"],[(8,3,"w"),(8,12,"w"),(9,6,"c"),(9,9,"c")]),
   pal=dict(o="#06203a",b="#4a9af0",B="#2a6ac0",l="#aadcff",p="#ff9ab4",w="#f0fbff",e="#061428",m="#1a4a8a",f="#9adcff",c="#6ad8ff")),
 "Thornwick": dict(type="sprout", name2="Plant slug", note="a sprout on top, leafy frills like a sea slug",
   body=make(["g..g",".gg.","gggg"],[(6,0,"g"),(7,0,"g"),(8,0,"g"),(6,15,"g"),(7,15,"g"),(8,15,"g"),(9,1,"g"),(9,14,"g")]),
   pal=dict(o="#0e2a10",b="#6ac070",B="#3a8a46",l="#c8f0b0",p="#ff9aa0",w="#f4ffe8",e="#0a1a0c",m="#1e5a2a",f="#3a8a46",g="#2a8a3a")),
 "Thundrel":  dict(type="volt", name2="Lightning slug", note="a bolt-shaped crest and sparks along its sides",
   body=make(["..yy",".yy.","yy.."],[(7,1,"y"),(8,1,"y"),(8,2,"y"),(7,14,"y"),(8,14,"y"),(8,13,"y")]),
   pal=dict(o="#2a2208",b="#f0d63a",B="#c8a818",l="#fff4a8",p="#ff9a7a",w="#ffffff",e="#1a1404",m="#7a5a08",f="#ff9a1a",y="#ff7a1a")),
 "Pebblor":   dict(type="stone", name2="Rock slug", note="a boulder shell on its back, gravel foot",
   body=make([".kk.","kkdk","kdkk"],[(6,5,"k"),(6,10,"k"),(8,3,"d"),(8,12,"d")]),
   pal=dict(o="#1a1818",b="#a8a298",B="#7a756c",l="#e0dcd4",p="#d89a9a",w="#ffffff",e="#12100e",m="#3a3630",f="#6a655c",k="#5a554e",d="#3e3a34")),
 "Whirlwick": dict(type="gust", name2="Wind slug", note="a cloud puff crest, a swirl on its side",
   body=make([".xx.","xxxx","xxxx"],[(7,1,"x"),(8,1,"x"),(8,2,"x"),(9,2,"x"),(7,14,"x"),(8,14,"x")]),
   pal=dict(o="#2a3848",b="#d8ecf6",B="#a8c8dc",l="#ffffff",p="#ffb0c0",w="#ffffff",e="#1a2430",m="#5a7a92",f="#a8d8f0",x="#ffffff")),
 "Frostwick": dict(type="frost", name2="Ice slug", note="crystal spines on its back, frosty foot",
   body=make(["w..w","w.ww","wwww"],[(7,2,"w"),(8,3,"w"),(7,13,"w"),(8,12,"w")]),
   pal=dict(o="#14284a",b="#aee0f6",B="#78b4d8",l="#eaf8ff",p="#ffb0d0",w="#ffffff",e="#0a1a38",m="#3a6a98",f="#d8f0ff")),
 "Sugarwick": dict(type="sweet", name2="Candy slug", note="a frosting swirl on top, sprinkles, syrup foot",
   body=make([".rw.","wrrw","rwwr"],[(6,2,"y"),(8,3,"r"),(9,12,"y"),(6,13,"r"),(9,6,"w"),(8,9,"y")]),
   pal=dict(o="#4a1a3a",b="#f6a8cc",B="#d878a8",l="#ffe4f2",p="#ff7aa8",w="#ffffff",e="#3a1028",m="#a8286a",f="#e8457a",r="#e8457a",y="#ffe23a")),
 "Wispwick":  dict(type="phantom", name2="Spirit slug", note="a ghostly flame on top, fades into mist",
   body=make(["..p.",".pp.","pppp"],[(8,3,"l"),(8,12,"l")],foot="..o.o.o..o.o.o.."),
   pal=dict(o="#1c1030",b="#9a7ae0",B="#6a4ab8",l="#d0c0ff",p="#ff9ad0",w="#f4eeff",e="#10081c",m="#3a1a6a",f="#6a4ab8")),
 "Stardrel":  dict(type="cosmic", name2="Cosmos slug", note="a crescent and starfield skin, comet foot",
   body=make([".ww.",".w..",".ww."],[(6,2,"w"),(8,4,"w"),(7,13,"w"),(9,9,"w"),(6,11,"w"),(9,2,"w")]),
   pal=dict(o="#0a0a24",b="#4a4aa8",B="#2a2a78",l="#9a9aff",p="#e88aff",w="#ffe8a0",e="#06061a",m="#1a1a50",f="#8a5ae8")),
}
