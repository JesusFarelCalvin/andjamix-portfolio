#!/usr/bin/env bash
# =============================================================
#  build_film.sh  -  Assemble AI video clips into one film
#  Clips: clips/clip1.mp4 … clips/clipN.mp4  (1280x720, 24fps)
#
#  Steps:
#   1. xfade (fade) at every join  (0.25 s overlap)
#   2. delogo  -  covers the Veo 2 watermark (bottom-right)
#   3. colorlevels  -  push dark greys to black (blackpoint 0.045)
#   4. film_master.mp4  (crf 17, no audio)
#   5. Web versions: site/media/film.mp4, film_mobile.mp4, poster.jpg
#   6. Join-check frames exported to checks/
# =============================================================
set -euo pipefail

# ---------- Veo 2 watermark  (1280x720 frame, after upscale) ----------
# Location measured on these clips after normalization to 1280x720:
#   x=1100  y=692  w=170  h=27
# The region sits at the very bottom-right corner.
# On dark content the watermark is nearly invisible (<10/255 luma)
# but delogo smears the region to be safe.
# NOTE: x+w must be < frame width and y+h must be < frame height.
WM_X=1100
WM_Y=692
WM_W=170
WM_H=27

echo ""
echo "[INFO] Veo watermark position: x=${WM_X}, y=${WM_Y}, w=${WM_W}, h=${WM_H}"
echo "[INFO] (measured on 1280x720 frame; adjust if clips are a different size)"
echo ""

# ---------- validate ffmpeg ----------
if ! command -v ffmpeg &>/dev/null; then
    echo "[INFO] ffmpeg not found."
    if [[ "$OSTYPE" == "darwin"* ]]; then
        echo "[INFO] Installing via Homebrew..."
        brew install ffmpeg
    else
        echo "[ERROR] Please install ffmpeg: https://ffmpeg.org/download.html"
        exit 1
    fi
fi

# ---------- discover clips ----------
CLIPS=()
i=1
while [[ -f "clips/clip${i}.mp4" ]]; do
    CLIPS+=("clips/clip${i}.mp4")
    (( i++ ))
done

CLIP_COUNT=${#CLIPS[@]}
if [[ $CLIP_COUNT -lt 1 ]]; then
    echo "[ERROR] No clips found in clips/clip1.mp4 ..."
    exit 1
fi
echo "[INFO] Found ${CLIP_COUNT} clip(s)."

# ---------- read durations ----------
declare -a DURS
for clip in "${CLIPS[@]}"; do
    d=$(ffprobe -v quiet -show_entries format=duration -of csv=p=0 "$clip")
    DURS+=("$d")
done

FADE_DUR=0.25

# ---------- compute xfade offsets ----------
# offset[k] = sum(DURS[0..k]) - (k+1)*FADE_DUR   (1-indexed join k)
declare -a OFFSETS
cumulative=0
for (( k=0; k<CLIP_COUNT-1; k++ )); do
    cumulative=$(echo "$cumulative + ${DURS[$k]}" | bc -l)
    offset=$(echo "$cumulative - $FADE_DUR * ($k + 1)" | bc -l)
    OFFSETS+=("$offset")
    echo "[INFO] xfade join$((k+1)) (clip$((k+1))->clip$((k+2))): offset=${offset}s"
done
echo ""

# ---------- colour + delogo filter chain ----------
# IMPORTANT: Veo clips may have mixed resolutions (1280x720, 640x360, 1216x672, etc.)
# and mixed timebases (1/12288 vs 1/90000). Both are normalised before xfade.
#   scale+setsar : normalise ALL clips to 1280x720
#   fps+settb    : unify timebase (xfade requires identical timebases)
#   format       : force yuv420p after xfade (xfade may output yuv444p)
#   delogo       : covers the Veo watermark patch
#   colorlevels  : black input 0.045 -> crush dark greys to black
NORM="scale=1280:720:flags=lanczos,setsar=1,fps=24,settb=1/24"
GRADE="format=yuv420p,delogo=x=${WM_X}:y=${WM_Y}:w=${WM_W}:h=${WM_H},colorlevels=rimin=0.045:gimin=0.045:bimin=0.045"

# ---------- build filter_complex ----------
# Input flags
INPUT_FLAGS=()
for clip in "${CLIPS[@]}"; do
    INPUT_FLAGS+=(-i "$clip")
done

# Build xfade chain
# IMPORTANT: scale+fps+settb normalisation is required because Veo clips may have
# mixed resolutions (640x360, 1216x672, 1280x720) and mixed timebases.
if [[ $CLIP_COUNT -eq 1 ]]; then
    # Single clip - no xfade needed
    FILTER_COMPLEX="[0:v]${NORM},${GRADE}[vout]"
else
    FC=""
    # Normalise every input first
    for (( k=0; k<CLIP_COUNT; k++ )); do
        FC+="[${k}:v]${NORM}[s${k}];"
    done
    prev="[s0]"
    for (( k=0; k<CLIP_COUNT-1; k++ )); do
        offset="${OFFSETS[$k]}"
        next_in="[s$((k+1))]"
        if [[ $k -lt $((CLIP_COUNT-2)) ]]; then
            out_label="[v$(( k+1 ))]"
        else
            out_label="[vxf]"
        fi
        FC+="${prev}${next_in}xfade=transition=fade:duration=${FADE_DUR}:offset=${offset}${out_label};"
        prev="$out_label"
    done
    # Append grade (format=yuv420p first normalises xfade output, then delogo+colorlevels)
    FC+="[vxf]${GRADE}[vout]"
    FILTER_COMPLEX="$FC"
fi

# ---------- output dirs ----------
mkdir -p site/media checks

# =============================================================
#  STEP 1: film_master.mp4  (CRF 17, no audio, full 1280x720)
# =============================================================
echo "[STEP 1] Building film_master.mp4 ..."
ffmpeg -y \
    "${INPUT_FLAGS[@]}" \
    -filter_complex "${FILTER_COMPLEX}" \
    -map "[vout]" \
    -c:v libx264 -crf 17 -preset slow \
    -profile:v high -pix_fmt yuv420p \
    -an \
    film_master.mp4
echo "[OK] film_master.mp4 written."
echo ""

# =============================================================
#  STEP 2: Web versions
# =============================================================

# --- 2a: 1280px wide web version (CRF 27) ---
echo "[STEP 2a] Building site/media/film.mp4 (1280px, crf 27) ..."
ffmpeg -y \
    -i film_master.mp4 \
    -vf "scale=1280:-2" \
    -c:v libx264 -crf 27 -preset slow \
    -profile:v high -pix_fmt yuv420p \
    -g 1 -keyint_min 1 \
    -movflags +faststart \
    -an \
    site/media/film.mp4
echo "[OK] site/media/film.mp4 written."
echo ""

# --- 2b: 854px wide mobile version (CRF 28) ---
echo "[STEP 2b] Building site/media/film_mobile.mp4 (854px, crf 28) ..."
ffmpeg -y \
    -i film_master.mp4 \
    -vf "scale=854:-2" \
    -c:v libx264 -crf 28 -preset slow \
    -profile:v high -pix_fmt yuv420p \
    -g 1 -keyint_min 1 \
    -movflags +faststart \
    -an \
    site/media/film_mobile.mp4
echo "[OK] site/media/film_mobile.mp4 written."
echo ""

# --- 2c: poster.jpg (first frame of film_master) ---
echo "[STEP 2c] Building site/media/poster.jpg ..."
ffmpeg -y \
    -i film_master.mp4 \
    -vf "select=eq(n\,0),scale=1280:-2" \
    -frames:v 1 -update 1 \
    -q:v 2 \
    site/media/poster.jpg
echo "[OK] site/media/poster.jpg written."
echo ""

# =============================================================
#  STEP 3: Join-check frames  (3 joins x 10 frames @ 10fps)
#  Exports frames from -0.4s to +0.5s around each join point
# =============================================================
echo "[STEP 3] Exporting join-check frames ..."
for (( k=0; k<CLIP_COUNT-1; k++ )); do
    join_num=$((k+1))
    # midpoint of the fade
    mid_t=$(echo "${OFFSETS[$k]} + ${FADE_DUR}/2" | bc -l)
    start_t=$(echo "$mid_t - 0.4" | bc -l)
    ffmpeg -y -ss "$start_t" -i film_master.mp4 \
        -frames:v 10 -vf fps=10 \
        "checks/join${join_num}_%02d.jpg" 2>/dev/null
    echo "[OK] checks/join${join_num}_*.jpg"
done
echo ""

# =============================================================
#  REPORT
# =============================================================
echo "=============================================="
echo " FILM BUILD COMPLETE"
echo "=============================================="

FILM_DUR=$(ffprobe -v quiet -show_entries format=duration -of csv=p=0 film_master.mp4)
echo " Duration       : ${FILM_DUR}s (expected ~31.24 s)"

for f in film_master.mp4 site/media/film.mp4 site/media/film_mobile.mp4 site/media/poster.jpg; do
    if [[ -f "$f" ]]; then
        SIZE=$(stat -f%z "$f" 2>/dev/null || stat -c%s "$f" 2>/dev/null)
        SIZE_MB=$(echo "scale=2; $SIZE/1048576" | bc)
        echo " $f : ${SIZE_MB} MB"
    fi
done

echo ""
echo " Veo watermark covered at:"
echo "   x=${WM_X}  y=${WM_Y}  w=${WM_W}  h=${WM_H}  (1280x720 frame coords)"
echo ""
echo " Check frames in: checks/join1_*.jpg  join2_*.jpg  join3_*.jpg"
echo "=============================================="
