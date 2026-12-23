CLI="E:/Claude Setup AI/.claude/skills/hyperframes/scripts/plugin-cli.mjs"; N=$2
node "$CLI" snapshot --at $1 > work/snap.txt 2>&1; grep -iE "error" work/snap.txt | head
D=$(ls -td .hyperframes/artifacts/snapshots/*/ | head -1); rm -rf work/n; mkdir work/n; i=0; for f in $(ls "$D"frame-*.png | sort | head -$N); do cp "$f" work/n/$i.png; i=$((i+1)); done
ffmpeg -v error -y -i work/n/%d.png -vf "scale=360:-1,tile=6x$(((N+5)/6)):padding=6:color=red" -frames:v 1 work/n/sheet.png
