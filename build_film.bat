@echo off
setlocal enabledelayedexpansion

REM =============================================================
REM  build_film.bat  -  Assemble AI video clips into one film
REM  Clips: clips/clip1.mp4 … clips/clipN.mp4  (1280x720, 24fps)
REM
REM  Steps:
REM   1. xfade (fade) at every join  (0.25 s overlap)
REM   2. delogo  -  covers the Veo 2 watermark (bottom-right)
REM   3. colorlevels  -  push dark greys to black (blackpoint 0.045)
REM   4. film_master.mp4  (crf 17, no audio)
REM   5. Web versions: site/media/film.mp4, film_mobile.mp4, poster.jpg
REM   6. Join-check frames exported to checks/
REM =============================================================

REM ---------- Veo 2 watermark  (1280x720 frame, after upscale) ----------
REM Location measured on these clips after normalization to 1280x720:
REM   x=1100  y=692  w=170  h=27
REM The region sits at the very bottom-right corner.
REM On dark content the watermark is nearly invisible (<10/255 luma)
REM but delogo smears the region to be safe.
REM NOTE: x+w must be < 1280 and y+h must be < 720.
set WM_X=1100
set WM_Y=692
set WM_W=170
set WM_H=27

echo.
echo [INFO] Veo watermark position: x=%WM_X%, y=%WM_Y%, w=%WM_W%, h=%WM_H%
echo [INFO] (measured on 1280x720 frame; adjust if clips are a different size)
echo.

REM ---------- discover clips ----------
set CLIP_COUNT=0
:count_loop
    set /a NEXT=%CLIP_COUNT%+1
    if exist "clips\clip!NEXT!.mp4" (
        set CLIP_COUNT=!NEXT!
        goto count_loop
    )

if %CLIP_COUNT% LSS 1 (
    echo [ERROR] No clips found in clips\clip1.mp4 ...
    exit /b 1
)
echo [INFO] Found %CLIP_COUNT% clip(s).

REM ---------- validate ffmpeg ----------
where ffmpeg >nul 2>&1
if errorlevel 1 (
    echo [INFO] ffmpeg not found - installing via winget...
    winget install --id Gyan.FFmpeg -e --source winget
    if errorlevel 1 (
        echo [ERROR] ffmpeg install failed. Install manually and re-run.
        exit /b 1
    )
)

REM ---------- output dirs ----------
if not exist site\media mkdir site\media
if not exist checks mkdir checks

REM =============================================================
REM  Build the complex xfade filter graph
REM
REM  IMPORTANT: Veo clips may have mixed resolutions (1280x720, 640x360, 1216x672, etc.)
REM  and mixed timebases (1/12288 vs 1/90000). Both are normalised before xfade.
REM
REM  Clip durations (seconds):
REM    clip1=7.930000  clip2=8.042667  clip3=6.013968  clip4=10.000000
REM
REM  xfade offset for join N = sum(durations 1..N) - N*0.25
REM    join1 (clip1->clip2): 7.930000 - 0.250 = 7.680000
REM    join2 (clip2->clip3): 7.930000+8.042667 - 2*0.250 = 15.472667
REM    join3 (clip3->clip4): 7.930000+8.042667+6.013968 - 3*0.250 = 21.236635
REM =============================================================

REM ---------- per-clip durations (adjust if you add/change clips) ----------
set DUR1=7.930000
set DUR2=8.042667
set DUR3=6.013968
set DUR4=10.000000

REM ---------- xfade offsets ----------
REM join1 = DUR1 - 0.25
set OFFSET1=7.680000
REM join2 = DUR1+DUR2 - 2*0.25
set OFFSET2=15.472667
REM join3 = DUR1+DUR2+DUR3 - 3*0.25
set OFFSET3=21.236635

set FADE_DUR=0.25

echo [INFO] xfade offsets:
echo        join1 (clip1-^>clip2): %OFFSET1% s
echo        join2 (clip2-^>clip3): %OFFSET2% s
echo        join3 (clip3-^>clip4): %OFFSET3% s
echo.

REM ---------- colour + delogo filter chain ----------
REM Applied AFTER the xfade graph:
REM   scale+setsar : normalise ALL clips to 1280x720 (Veo outputs mixed resolutions)
REM   fps+settb    : unify timebase (xfade requires identical timebases)
REM   format       : force yuv420p after xfade (xfade may output yuv444p)
REM   delogo       : covers the Veo watermark patch
REM   colorlevels  : black input 0.045 -> crush dark greys to black
set SCALE=scale=1280:720:flags=lanczos,setsar=1,fps=24,settb=1/24
set GRADE=format=yuv420p,delogo=x=%WM_X%:y=%WM_Y%:w=%WM_W%:h=%WM_H%,colorlevels=rimin=0.045:gimin=0.045:bimin=0.045

REM =============================================================
REM  STEP 1: film_master.mp4  (CRF 17, no audio, full 1280x720)
REM =============================================================
echo [STEP 1] Building film_master.mp4 ...

ffmpeg -y ^
  -i clips\clip1.mp4 ^
  -i clips\clip2.mp4 ^
  -i clips\clip3.mp4 ^
  -i clips\clip4.mp4 ^
  -filter_complex ^
    "[0:v]%SCALE%[s0]; ^
     [1:v]%SCALE%[s1]; ^
     [2:v]%SCALE%[s2]; ^
     [3:v]%SCALE%[s3]; ^
     [s0][s1]xfade=transition=fade:duration=%FADE_DUR%:offset=%OFFSET1%[v01]; ^
     [v01][s2]xfade=transition=fade:duration=%FADE_DUR%:offset=%OFFSET2%[v012]; ^
     [v012][s3]xfade=transition=fade:duration=%FADE_DUR%:offset=%OFFSET3%[vxf]; ^
     [vxf]%GRADE%[vout]" ^
  -map "[vout]" ^
  -c:v libx264 -crf 17 -preset slow ^
  -profile:v high -pix_fmt yuv420p ^
  -an ^
  film_master.mp4

if errorlevel 1 (
    echo [ERROR] film_master.mp4 build failed.
    exit /b 1
)
echo [OK] film_master.mp4 written.
echo.

REM =============================================================
REM  STEP 2: Web versions from film_master.mp4
REM  Every frame a keyframe (-g 1) for instant seek.
REM =============================================================

REM --- 2a: 1280px wide web version (CRF 27) ---
echo [STEP 2a] Building site/media/film.mp4 (1280px, crf 27) ...
ffmpeg -y ^
  -i film_master.mp4 ^
  -vf "scale=1280:-2" ^
  -c:v libx264 -crf 27 -preset slow ^
  -profile:v high -pix_fmt yuv420p ^
  -g 1 -keyint_min 1 ^
  -movflags +faststart ^
  -an ^
  site\media\film.mp4

if errorlevel 1 (
    echo [ERROR] site/media/film.mp4 build failed.
    exit /b 1
)
echo [OK] site/media/film.mp4 written.
echo.

REM --- 2b: 854px wide mobile version (CRF 28) ---
echo [STEP 2b] Building site/media/film_mobile.mp4 (854px, crf 28) ...
ffmpeg -y ^
  -i film_master.mp4 ^
  -vf "scale=854:-2" ^
  -c:v libx264 -crf 28 -preset slow ^
  -profile:v high -pix_fmt yuv420p ^
  -g 1 -keyint_min 1 ^
  -movflags +faststart ^
  -an ^
  site\media\film_mobile.mp4

if errorlevel 1 (
    echo [ERROR] site/media/film_mobile.mp4 build failed.
    exit /b 1
)
echo [OK] site/media/film_mobile.mp4 written.
echo.

REM --- 2c: poster.jpg (first frame of film_master) ---
echo [STEP 2c] Building site/media/poster.jpg ...
ffmpeg -y ^
  -i film_master.mp4 ^
  -vf "select=eq(n\,0),scale=1280:-2" ^
  -frames:v 1 ^
  -update 1 ^
  -q:v 2 ^
  site\media\poster.jpg

if errorlevel 1 (
    echo [ERROR] site/media/poster.jpg build failed.
    exit /b 1
)
echo [OK] site/media/poster.jpg written.
echo.

REM =============================================================
REM  STEP 3: Join-check frames  (3 joins x 5 frames each)
REM  Exports frames from [-0.4s .. +0.4s] around each join point
REM  into checks/join1_*.jpg, checks/join2_*.jpg, checks/join3_*.jpg
REM =============================================================
echo [STEP 3] Exporting join-check frames ...

REM join1 is at OFFSET1+FADE_DUR/2 = 7.680+0.125 = 7.805s in the joined video
set JC1_T=7.555
set JC2_T=15.223
set JC3_T=20.987

ffmpeg -y -ss %JC1_T% -i film_master.mp4 -frames:v 10 -vf fps=10 checks\join1_%%02d.jpg 2>nul
ffmpeg -y -ss %JC2_T% -i film_master.mp4 -frames:v 10 -vf fps=10 checks\join2_%%02d.jpg 2>nul
ffmpeg -y -ss %JC3_T% -i film_master.mp4 -frames:v 10 -vf fps=10 checks\join3_%%02d.jpg 2>nul

echo [OK] Check frames written to checks\
echo.

REM =============================================================
REM  REPORT
REM =============================================================
echo ==============================================
echo  FILM BUILD COMPLETE
echo ==============================================

REM Film length
for /f "tokens=*" %%D in ('ffprobe -v quiet -show_entries format^=duration -of csv^=p^=0 film_master.mp4') do set FILM_DUR=%%D
echo  Duration       : %FILM_DUR% seconds (expected ~31.24 s)

REM File sizes
for %%F in (film_master.mp4)        do echo  film_master    : %%~zF bytes (%%~nxF)
for %%F in (site\media\film.mp4)    do echo  film.mp4       : %%~zF bytes (%%~nxF)
for %%F in (site\media\film_mobile.mp4) do echo  film_mobile    : %%~zF bytes (%%~nxF)
for %%F in (site\media\poster.jpg)  do echo  poster.jpg     : %%~zF bytes (%%~nxF)

echo.
echo  Veo watermark covered at:
echo    x=%WM_X%  y=%WM_Y%  w=%WM_W%  h=%WM_H%  (1280x720 frame coords)
echo.
echo  Check frames in: checks\join1_*.jpg  join2_*.jpg  join3_*.jpg
echo ==============================================
endlocal
