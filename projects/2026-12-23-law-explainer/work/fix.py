import pathlib
def ed(f, pairs):
    p=pathlib.Path("compositions/"+f); t=p.read_text(encoding="utf-8")
    for a,b in pairs:
        assert t.count(a)==1,(f,a,t.count(a)); t=t.replace(a,b)
    p.write_text(t,encoding="utf-8",newline="\n")
ed("s1.html",[("x: 520, y: 1100, rotation: 70, duration: 0.6","x: 560, y: 1700, rotation: 80, duration: 0.7")])
ed("s2.html",[("top:420px;font-size:52px","top:410px;font-size:52px"),("top:480px;font-size:52px","top:468px;font-size:52px"),
 ("top:545px;font-size:80px","top:530px;font-size:80px"),("top:632px;font-size:50px","top:620px;font-size:50px"),
 ("top:690px;width:656px;height:148px","top:696px;width:656px;height:142px"),("top:699px;font-size:122px","top:702px;font-size:122px"),("y: -90,","y: -98,")])
ed("s4.html",[('class="vd" style="top:290px"','class="vd" style="top:302px"'),('class="tag" style="top:302px"','class="tag" style="top:320px"'),
 ('duration: 0.3, ease: "power2.in" }, 3.0);','duration: 0.22, ease: "power2.in" }, 4.4);\n// "each answer": every option is looked at in turn\n[0, 1, 2, 3].forEach(function (i) {\n  tl.to("#op" + i, { borderColor: "#1A1A1A", backgroundColor: "#F1F1EE", duration: 0.12, ease: "none" }, 3.57 + i * 0.2);\n  tl.to("#op" + i, { borderColor: "#E2E2DE", backgroundColor: "#FFFFFF", duration: 0.12, ease: "none" }, 3.77 + i * 0.2);\n});'),
 ('ease: "power3.out" }, 3.4);','ease: "power3.out" }, 4.6);'),
 ('tl.fromTo("#ex0 .sk, #ex1 .sk", { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: 0.5, ease: "power3.out", stagger: 0.12 }, 3.6);',
  'tl.fromTo("#ex0 .sk", { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: 0.4, ease: "power3.out", stagger: 0.1 }, 4.9);\ntl.fromTo("#ex1 .sk", { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: 0.3, ease: "power3.out", stagger: 0.05 }, 5.5);')])
ed("s5.html",[('<div class="ln hero" style="top:552px','<div id="s5-hard" class="ln hero" style="top:552px'),
 ('tl.to("#s5-a",','tl.to("#s5-hard", { opacity: 0.45, duration: 0.24, ease: "none" }, 2.72);\ntl.to("#s5-a",')])
