"""Check the delivered pictures and compare audio timing to the supplied MP3.

Run from the project root with python3 + numpy, Node, FFmpeg and FFprobe.
The geometric tests run separately in motion.mjs and short-test.mjs.
"""
import json
import subprocess as sp
import sys
from pathlib import Path
import numpy as np


def read(*args):
    return sp.check_output(list(map(str, args)))


def decode(path, *options):
    return read("ffmpeg", "-v", "error", "-xerror", "-nostdin", "-i", path, *options, "pipe:1")


def audio(path):
    return np.frombuffer(decode(path, "-map", "0:a:0", "-ac", "1", "-ar", "44100", "-f", "f32le"), "<f4")


def packets(path):
    return decode(path, "-map", "0:a:0", "-c", "copy", "-f", "hash", "-hash", "sha256").decode().strip()


def clock():
    return json.loads(read("node", "--input-type=module", "-e", """
    import {shots,markers,duration,intro,title} from './src/live/story.js';
    import {encore,omitted,cut} from './src/live/encore.js';
    console.log(JSON.stringify({title,omitted,cut,
       full:{shots,markers,duration,pickup:intro},
       short:{shots:encore.shots,markers:encore.markers,duration:encore.duration,pickup:encore.pickup}}))
    """))


def check_sound(path, score, source, short):
    ref = ".sound/live-encore.m4a" if short else ".sound/live-stage.m4a"
    digest = packets(path)
    assert digest == packets(ref)
    hz = 44100
    start = round(score["pickup"] * hz)
    out = audio(path)[start:round(score["duration"] * hz)]
    skip = round(guide["omitted"] * hz) if short else 0
    assert len(source) == 7412736 and len(out) == len(source) - skip
    offsets = [.083, .894, 1.949, 4, 8, 13, 19, 23, 29.1, 37, 40.33, 46, 51, 56.79] if short else [
        .115, 3, 17, 33, 45, 57, 74, 90, 104, 118, 132.45, 143, 158, 166.91]
    samples = []
    for t in offsets:
        j = round(t*hz)
        a = j + (skip if t+score["pickup"] >= guide["cut"] else 0)
        z = round(hz * .75)
        signal = source[a:a+z]
        region = out[j-740:j+z+740]
        assert len(region) == z+1480
        lag = int(np.argmax(np.correlate(region,signal,mode="valid")))-740
        corr = float(np.corrcoef(signal,out[j:j+z])[0,1])
        assert abs(lag) <= 1 and corr > .97, (path, t, lag, corr)
        samples.append([round(t+score["pickup"],4),a,lag,round(corr,6)])
    return {"sha":digest, "offset":max(abs(x[2]) for x in samples), "samples":samples}


def pictures(path, score, vertical):
    width,height = (54,96) if vertical else (96,54)
    seq = np.frombuffer(decode(path,"-map","0:v:0","-an","-vf",f"scale={width}:{height}:flags=area",
                               "-f","rawvideo","-pix_fmt","gray"),np.uint8).reshape(-1,width*height)
    assert len(seq) == round(60*score["duration"])
    white = float(np.max((seq>242).mean(1)))
    dark = float(np.max((seq<10).mean(1)))
    var = float(seq.std(axis=1).min())
    assert white < .7 and dark < .78 and var > 3, (white,dark,var)
    differences = np.abs(np.diff(seq.astype("i2"),axis=0)).mean(1)
    static = np.flatnonzero(differences < .03)
    groups = np.split(static, np.where(np.diff(static)>1)[0]+1)
    longest = max(map(len,groups))
    assert longest < 4, ("static frames", longest)
    boundaries = [s["frame"] for s in score["shots"]][1:]
    changes = [round(float(differences[k-1]),3) for k in boundaries]
    return {"frames":len(seq),"maxWhite":round(white,4),"maxBlack":round(dark,4),
            "minContrast":round(var,3),"repeat":int((differences==0).sum()),"still":longest,
            "cuts":len(changes),"minCut":min(changes)}


def color_test(path, short, portrait):
    # Compare like with like across editions. The coverage ratio counts
    # pixels whose highest and lowest RGB channels differ by more than 86.
    width,height = (81,144) if portrait else (144,81)
    start = 24.3 if short else 8159/60
    frames = np.frombuffer(read("ffmpeg","-nostdin","-v","error","-ss",f"{start:.8f}","-i",path,"-an",
                                "-vf",f"scale={width}:{height}:flags=area","-frames:v","84","-pix_fmt","rgb24",
                                "-f","rawvideo","pipe:1"),np.uint8).reshape(-1,width*height,3)
    ratio=(np.ptp(frames,axis=-1)>86).mean(1)
    assert len(frames)==84
    assert ratio[:2].mean()+.12<ratio[12:25].mean()
    return [[round(start+i/60,5),round(float(ratio[i])*100,1)] for i in [0,3,6,10,15,21,26,40,58,83]]


def inspect(path):
    pr=json.loads(read("ffprobe","-v","error","-show_streams","-show_format","-show_chapters","-of","json",path))
    vid,snd=pr["streams"][:2]
    short="精华" in str(path)
    portrait="竖屏" in str(path)
    score=guide["short" if short else "full"]
    size=[720,1280] if portrait else [1280,720]
    assert [vid["width"],vid["height"]]==size
    assert (vid["avg_frame_rate"],vid["pix_fmt"],snd["sample_rate"],snd["channels"])==("60/1","yuv420p","44100",2)
    assert abs(float(snd["duration"])-score["duration"])<.00004 and float(snd["start_time"])==0
    assert int(vid["nb_frames"])==round(score["duration"]*60)
    assert len(pr["chapters"])==len(score["markers"])
    for chap,(at,txt) in zip(pr["chapters"],score["markers"]):
        assert chap["tags"]["title"]==txt and abs(float(chap["start_time"])-at)<.001
    with path.open('rb') as f:
        head=f.read(4194304)
    assert head.index(b"moov")<head.index(b"mdat")
    assert path.stat().st_size < (45 if short else 100)*1024*1024
    details={"file":path.name,"size":path.stat().st_size, "format":size, "duration":score["duration"],
             "chapters":len(pr["chapters"]), "sound":check_sound(path,score,source,short),
             "image":pictures(path,score,portrait),"bowl":color_test(path,short,portrait)}
    key="portrait" if portrait else "short" if short else "full"
    (target/(key+".json")).write_text(json.dumps(details,ensure_ascii=False,indent=2))
    print(path, size, details["image"], "sample lag", details['sound']['offset'],
          "min correlation",min(q[3] for q in details["sound"]["samples"]), "colour",details["bowl"],flush=True)


if __name__ == "__main__":
    target=Path(".renders/encore/qa")
    target.mkdir(parents=True, exist_ok=True)
    guide=clock()
    source=audio(".sound/live.mp3")
    files=sys.argv[1:] or [guide["title"] + "-" + label + ".mp4" for label in ["轻量版","精华版","竖屏精华版"]]
    for name in files:
        inspect(Path(name))
