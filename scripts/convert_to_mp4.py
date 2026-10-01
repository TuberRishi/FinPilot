import os
import subprocess
from PIL import Image

def webp_to_mp4():
    webp_path = 'brag-output/brag.webp'
    audio_path = 'brag-output/composition/assets/music/happy-beats-business-moves-vol-1-by-ende-dot-app.mp3'
    output_mp4 = 'brag-output/brag.mp4'
    temp_dir = 'scratch/frames_temp'
    os.makedirs(temp_dir, exist_ok=True)

    print("Reading WebP...")
    im = Image.open(webp_path)
    n_frames = getattr(im, 'n_frames', 1)
    print(f"Extracting {n_frames} frames...")

    for i in range(n_frames):
        im.seek(i)
        # Ensure RGB
        frame = im.convert('RGB')
        frame.save(f'{temp_dir}/frame_{i:04d}.png')

    print("Encoding with FFmpeg...")
    # 70 frames over 20 seconds = 3.5 fps input, output 30 fps smooth
    # scale to 1920x1080 with padding to maintain aspect ratio
    ffmpeg_cmd = [
        r"C:\ProgramData\chocolatey\bin\ffmpeg.exe",
        "-y",
        "-framerate", str(n_frames / 20.0),
        "-i", f"{temp_dir}/frame_%04d.png",
        "-i", audio_path,
        "-vf", "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=black,fps=30",
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "192k",
        "-shortest",
        output_mp4
    ]

    result = subprocess.run(ffmpeg_cmd, capture_output=True, text=True)
    if result.returncode == 0:
        print(f"Success! Video written to {output_mp4}")
    else:
        print("FFmpeg error:", result.stderr)

if __name__ == '__main__':
    webp_to_mp4()
