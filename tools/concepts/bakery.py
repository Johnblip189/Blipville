# Batch 1: Bakery Row (sweet). 16 wide x 12 rows, eyes drawn into the grid ("we"/"ee" = eye with a shine). Rows are centred if shorter than 16.
def C(rows):
    out=[]
    for r in rows:
        r=r.replace(" ",".")
        assert len(r)<=16,(len(r),r)
        out.append(r.center(16,".") if len(r)<16 else r)
    while len(out)<12: out.append("."*16)
    assert len(out)==12
    return out
EYE_PAL=dict(e="#2a1410",w="#ffffff",p="#ff9a9a",m="#7a2a2a")
def P(**k): d=dict(EYE_PAL); d.update(k); return d
K={}
K["Croissant"]=dict(theme="Bakery", body=C([
 "",
 "  oooooooooo  ",
 " ollllbbbbbbo ",
 "olbbBllBbbbbBo",
 "obbbBllBbbbbBo",
 "obwebBllBwebBo",
 "obeebBllBeebBo",
 "obbpbBllBbbpBo",
 "ooBbbBllBbbBoo",
 "  oBbbbmmbbBo  ",
 "   oooBBBBooo  ",
 ]),
 colors=[P(name="Butter",o="#6a3a14",b="#e8a84a",l="#f8d080",B="#b87a2a"),P(name="Almond",o="#5a3010",b="#d88a3a",l="#f0b868",B="#a8601c"),P(name="Chocolate",o="#2a1008",b="#8a5030",l="#b87a50",B="#5a3018")],
 lines=["flaky on the outside, soft on the inside","je suis... a bread? a moon? both!","i leave crumbs wherever i go","*shed a little butter*"],feet="...oo......oo...")
K["Pretzel Knot"]=dict(theme="Bakery", body=C([
 "",
 "..ooo......ooo..",
 ".owwBoo..ooBwwo.",
 "obbbBbbooobBbbbo",
 "obbbbbbbbbbbbbBo",
 "obbo.bwebweb.bBo",
 "obbo.beebeeb.bBo",
 "obbbo.bbmmbb.obo",
 "oBbbbbbbbbbbbbBo",
 ".oBBbbbBBbbbBBo.",
 "..ooooooooooooo.",
 "",
 ]),
 colors=[P(name="Soft Baked",o="#4a2410",b="#b86a2a",l="#e0a060",B="#8a4818",w="#f8f0e0"),P(name="Cinnamon Sugar",o="#4a2410",b="#c88a4a",l="#f0c080",B="#8a5a28",w="#ffd8e8"),P(name="Everything",o="#2a1408",b="#7a4a22",l="#a87040",B="#5a3416",w="#e8e0c0")],
 lines=["i'm tied up in a good way","salty? yes. sweet? also yes","you can't untangle me","*twists happily*"],feet=None)
K["Baguette Knight"]=dict(theme="Bakery", body=C([
 "   ooooooo    ",
 "  ohhhhhhho   ",
 "  ohhvvvhho   ",
 "  ohhweeehho  ",
 "  ooooooooo   ",
 "  oBlbbBlbo   ",
 " olbbBlbbBbo  ",
 " obbBlbbBlbo  ",
 " obBlbbBlbbo  ",
 "  oBbbBbbBo   ",
 "   oBBBBBo    ",
 "    ooooo     ",
 ]),
 colors=[P(name="Golden Crust",o="#4a2810",b="#d8923a",l="#f6c470",B="#a8681e",h="#b8c0d4",v="#2a3048"),P(name="Rye",o="#2a1c10",b="#8a6a44",l="#b89a6e",B="#5e4528",h="#c8c8d8",v="#242a40"),P(name="Black Baguette",o="#0a0a14",b="#2a2a3a",l="#5a5a7a",B="#16161f",h="#9aa0c0",v="#e8c84a",unlock="merch")],
 lines=["en garde! (with bread.)","i swear to protect your breakfast","this sword is also a baguette","*salutes, crumbs fall*"],feet="...oo......oo...")
K["Donut Hole"]=dict(theme="Bakery", body=C([
 "",
 "    oooooo    ",
 "  ooggggggoo  ",
 " oggrgggsggBo ",
 " ogsggggggrgo ",
 "oggweggggweggo",
 "obbeebbbbeebbo",
 "obbbbpbbpbbbBo",
 " obbbbmmbbbBo ",
 "  oBbbbbbbBo  ",
 "   ooBBBBoo   ",
 ]),
 colors=[P(name="Glazed",o="#5a2a14",b="#e8b068",l="#f6d098",B="#b87a38",g="#ff9ac8",r="#ffe08a",s="#9ad8ff"),P(name="Chocolate Glaze",o="#2a1208",b="#e0a860",l="#f0c888",B="#a87030",g="#6a3a22",r="#ffd8e8",s="#fff0b0"),P(name="Blueberry",o="#1a2050",b="#e8b068",l="#f6d098",B="#b87a38",g="#7a98ff",r="#fff0a0",s="#ffb0d0")],
 lines=["there's a hole where my sweater would be","i'm just a snack-size friend","pop me in your mouth! (no.)","sprinkles are my love language"],feet="...oo......oo...")
K["Waffle Wisp"]=dict(theme="Bakery", body=C([
 "   oooooooo   ",
 "  oWwWwWwWwo  ",
 "  owWwWwWwWo  ",
 "  oWqeWWqeWo  ",
 "  oWeeWWeeWo  ",
 "  oWwWmmWwWo  ",
 "  owWwWwWwWo  ",
 "  oWwWwWwWwo  ",
 "  osWwWwWwso  ",
 "  osyysyysyo  ",
 "   o.oo.oo.o  ",
 "    .o..o.o   ",
 ]),
 colors=[P(name="Golden",q="#ffffff",o="#6a3a14",b="#e8b868",l="#f8dca0",B="#c08a3a",W="#d89a48",w="#f2cc84",s="#a8581a",y="#8a3a10"),P(name="Blueberry Syrup",q="#ffffff",o="#2a2a5a",b="#e8c878",l="#f8e4b0",B="#c0983a",W="#d8a850",w="#f0d088",s="#5a68d8",y="#3a48a8"),P(name="Ghost Waffle",q="#ffffff",o="#5a5a78",b="#f4f4ff",l="#ffffff",B="#c8c8e0",W="#d8d8ee",w="#eeeeff",s="#b8c0ff",y="#9aa4f0")],
 lines=["i'm a waffle. spiritually.","*drifts through the kitchen*","every square holds a little syrup","boo! ...bakery boo!"],feet=None)
K["Pancake Stack"]=dict(theme="Bakery", body=C([
 "",
 "......uuuu......",
 "...oooooooooo...",
 "..oSSSSSSSSSSo..",
 ".oSSwessssweSSo.",
 ".oSSeesssseeSSo.",
 "..ooBBBmmBBBoo..",
 ".obbbbbbbbbbbbo.",
 ".oBBBBBBBBBBBBo.",
 "..obbbbbbbbbbo..",
 "...oooooooooo...",
 "",
 ]),
 colors=[P(name="Buttermilk",o="#5a3014",b="#e8b45a",l="#f8d890",B="#b8802a",S="#a8581a",s="#c8782a",u="#ffe888"),P(name="Blueberry",o="#2a2050",b="#d8b86a",l="#f0d890",B="#a88838",S="#4a4aa0",s="#6a6ad0",u="#ffe888"),P(name="Chocolate Chip",o="#2a1408",b="#d89a4a",l="#f0c078",B="#a86a22",S="#4a2410",s="#6a3a1c",u="#ffe888")],
 lines=["stack me high! i don't mind","there's a little butter on my head","syrup everywhere. this is fine","flip me again, i dare you"],feet=None)
K["Cinnamon Roll"]=dict(theme="Bakery", body=C([
 "",
 "....oooooooo....",
 "..ooblllllbboo..",
 ".oblbSSSSSblbo..",
 "oblbSbbbbbbSblbo",
 "obbbSbSSSSbSbbBo",
 "obbwebbbbbwebbBo",
 "obbeebbppbeebBo",
 "oBbbbbbmmbbbbBBo",
 ".oBBbbbbbbbbBBo.",
 "..ooBBBBBBBBoo..",
 "....oooooooo....",
 ]),
 colors=[P(name="Frosted",S="#8a4a1c",o="#5a2a10",b="#c0783a",l="#f4e8d8",B="#8a4a1c"),P(name="Maple",S="#6a3010",o="#4a2008",b="#b06a2a",l="#f8d8a0",B="#7a3e12"),P(name="Cream Cheese",S="#8a5a2a",o="#5a3a20",b="#d09a5a",l="#ffffff",B="#9a6a30")],
 lines=["i'm rolled up in my feelings","warm and gooey. like a hug.","there's a swirl. it's love.","*smells like cinnamon*"],feet="...oo......oo...")
K["Macaron Mouse"]=dict(theme="Bakery", body=C([
 " oo        oo ",
 "opo        opo",
 "opo        opo",
 " ooooooooooo  ",
 "oSsssssssssSo ",
 "oSweSssswe Sso"[:14],
 "ooooooooooooo ",
 "owwwwwwwwwwwo ",
 "oSsssssssssSo ",
 "oBsssmmsssBBo ",
 " ooooooooooo  ",
 ]),
 colors=[P(name="Raspberry",o="#6a1a3a",S="#e8588a",s="#ff88b0",w="#fff4f8"),P(name="Pistachio",o="#2a4a1a",S="#78b84a",s="#a8d878",w="#fffff0"),P(name="Lavender",o="#3a2a6a",S="#9878d8",s="#c0a8f0",w="#f8f0ff")],
 lines=["i'm a cookie AND a mouse","i squeak in pastel","please don't crush me. i'm delicate","*nibbles my own filling*"],feet=None)
K["Eclair Eel"]=dict(theme="Bakery", body=C([
 "",
 "",
 "  oooooooooooo  ",
 " occcccccccccco ",
 "occweccccccweco ",
 "oCceecccccceeCo ",
 "owwwwwwwwwwwwwwo"[:16],
 "obbbbbmmbbbbbbbo",
 " oBbbbbbbbbbBbo ",
 "  ooooooooooo   ",
 ]),
 colors=[P(name="Chocolate",o="#3a1a0a",b="#e8b868",l="#f8dca0",B="#b88438",c="#6a3a1e",C="#4a2410",w="#fff8e8"),P(name="Strawberry",o="#5a1a2a",b="#e8b868",l="#f8dca0",B="#b88438",c="#ff7aa8",C="#d85888",w="#fff8e8"),P(name="Vanilla",o="#5a4020",b="#e8b868",l="#f8dca0",B="#b88438",c="#f8ecc8",C="#d8c898",w="#ffffff")],
 lines=["a long friend with a sweet center","*glides smoothly through the kitchen*","french for 'lightning.' i'm very slow","filled with cream. and feelings."],feet=None)
K["Pie Slice"]=dict(theme="Bakery", body=C([
 "...s..s..s......",
 "....s..s..s.....",
 "..oooooooooooo..",
 ".occcccccccccco.",
 ".offfwefffwefffo",
 ".offfeefffeefffo",
 "..offffmmffffo..",
 "...oBffffffBo...",
 "....oBffffBo....",
 ".....oBffBo.....",
 "......oBBo......",
 ".......oo.......",
 ]),
 colors=[P(name="Apple",o="#5a2a10",b="#c8803a",l="#e8a860",B="#8a5018",c="#e0a858",f="#c0642a",s="#ffffff"),P(name="Cherry",o="#5a1020",b="#e8b064",l="#f0987a",B="#982a2a",c="#e8b064",f="#d02a48",s="#ffffff"),P(name="Blueberry",o="#201a50",b="#c8a060",l="#e8c88a",B="#907030",c="#e0b870",f="#5a5ad0",s="#ffffff")],
 lines=["i'm one slice of something big","the lattice is hand-woven","cool me on the windowsill","a la mode? please say yes."],feet=None)
