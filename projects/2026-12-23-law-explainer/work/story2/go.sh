node work/story2/make.cjs && echo A B C D E | xargs -n1 -P3 bash work/story2/one.sh
cd storyboard/questions && ffmpeg -v error -y -i idea-A.png -i idea-B.png -i idea-C.png -i idea-D.png -i idea-E.png -filter_complex "[0][1]hstack[a];[2][3]hstack[b];[4]pad=4000:1130[c];[a][b][c]vstack=3,scale=2060:-1" ../../work/story2/all.png; ls
