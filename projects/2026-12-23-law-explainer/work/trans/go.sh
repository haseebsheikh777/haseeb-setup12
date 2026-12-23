node work/trans/make.cjs || exit 1
CLI="E:/Claude Setup AI/.claude/skills/hyperframes/scripts/plugin-cli.mjs"
(cd work/trans && node "$CLI" render --quality standard --output out.mp4 > render.txt 2>&1; grep -iE "error|comp:|capture" render.txt | head -5)
SEL=$(for i in 0 1 2 3 4; do for q in 0.4 1.55 1.65 1.75 1.9 2.1 3.35 3.45 3.55 3.7; do echo -n "eq(n\,$(awk "BEGIN{print int(($i*4.1+$q)*30)}"))+"; done; done | sed 's/+$//')
ffmpeg -v error -y -i work/trans/out.mp4 -vf "select=$SEL,scale=200:-1,tile=10x5:padding=4:color=red" -frames:v 1 -fps_mode vfr work/trans/sheet.png
