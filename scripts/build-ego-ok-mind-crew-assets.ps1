<#
.SYNOPSIS
  Ego-OK 5인 마음 크루 동적 합성 에셋 빌더
  - 마스터 캐릭터 5종 (투명 PNG, 머리끝~발끝 타이트 크롭): public/ego-ok/mind-crew/masters/{cp,np,a,fc,ac}.png
  - 243+ 권장구간(24~36점) A/B/C level 가이드선이 적용된 최종 무대 배경: public/ego-ok/mind-crew/stage-bg.png (1024x768)
  - 점수 10~50 비례 캐릭터 PNG 205종 (41 x 5): public/ego-ok/mind-crew/characters/{scale}/{10..50}.png
    각 이미지의 픽셀 높이 = Round((score / 50) * 440), 상단=머리끝, 하단=발끝.
#>
param(
  [switch]$GenerateVerifyPreview
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$crewDir = Join-Path $root 'public\ego-ok\mind-crew'
$refPath = Join-Path $crewDir 'reference-attached.jpg'
$stageBasePath = Join-Path $crewDir 'stage-base.jpg'
$stageBgPath = Join-Path $crewDir 'stage-bg.png'
$mastersDir = Join-Path $crewDir 'masters'
$charsDir = Join-Path $crewDir 'characters'

if (-not (Test-Path $refPath)) { throw "Missing reference image: $refPath" }
if (-not (Test-Path $stageBasePath)) { throw "Missing empty stage base: $stageBasePath" }

$csharp = @"
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Drawing.Text;
using System.IO;

public static class MindCrewBuilder
{
    public const int CanvasW = 1024;
    public const int CanvasH = 768;
    public const int FootY = 656;
    public const int MaxCharHeight = 440; // score=50 -> height=440 -> headY=216
    public const int MinScore = 10;
    public const int MaxScore = 50;

    public static int ScoreToHeight(int score)
    {
        int s = Math.Max(MinScore, Math.Min(MaxScore, score));
        return (int)Math.Round((s / 50.0) * MaxCharHeight);
    }

    public static float ScoreToHeadY(float score)
    {
        return FootY - (score / 50.0f) * MaxCharHeight;
    }

    private static bool IsLikelyBackdrop(Color c, int globalY)
    {
        int r = c.R, g = c.G, b = c.B;
        int lum = (int)(0.299 * r + 0.587 * g + 0.114 * b);
        int maxC = Math.Max(r, Math.Max(g, b));
        int minC = Math.Min(r, Math.Min(g, b));
        int sat = maxC - minC;

        // Character outline is dark ink (lum < 140) -> NEVER backdrop
        if (lum < 142) return false;

        // Warm cream wall above podium (y < 540): near white/cream or thin level line
        if (globalY < 540)
        {
            // Wall cream ~(248,244,234) or level line ~(220,210,192)
            if (lum >= 188 && r >= g - 4 && g >= b - 4 && sat <= 46) return true;
            // Warm glow around FC lantern is vivid yellow (r-b > 55) -> keep lantern glow inside
            return false;
        }

        // Podium area (y >= 540): warm tan/beige ~(240,220,190) and thin tan line ~(195,170,138)
        // Must NOT match white socks (high B, low R-B) or navy shoes/pants (low lum)
        if (lum >= 158 && r >= g && g >= b && (r - b) >= 14 && (r - b) <= 68 && sat <= 70)
        {
            return true;
        }
        // Very light cream strip near podium top edge
        if (lum >= 225 && r >= g - 2 && g >= b - 2 && (r - b) >= 8 && sat <= 38)
        {
            return true;
        }
        return false;
    }

    private static bool IsDarkOutline(Color c)
    {
        int lum = (int)(0.299 * c.R + 0.587 * c.G + 0.114 * c.B);
        return lum < 138;
    }

    public static void ExtractMaster(Bitmap refImg, string scaleName, int x1, int y1, int x2, int y2, string outPath)
    {
        int w = x2 - x1 + 1;
        int h = y2 - y1 + 1;
        bool[,] bg = new bool[w, h];
        Queue<int> q = new Queue<int>();

        Action<int, int> trySeed = (lx, ly) =>
        {
            if (lx < 0 || ly < 0 || lx >= w || ly >= h) return;
            if (bg[lx, ly]) return;
            Color c = refImg.GetPixel(x1 + lx, y1 + ly);
            if (IsLikelyBackdrop(c, y1 + ly))
            {
                bg[lx, ly] = true;
                q.Enqueue((ly << 16) | lx);
            }
        };

        // Seed all 4 borders of crop box
        for (int lx = 0; lx < w; lx++) { trySeed(lx, 0); trySeed(lx, h - 1); }
        for (int ly = 0; ly < h; ly++) { trySeed(0, ly); trySeed(w - 1, ly); }

        int[] dx = { 1, -1, 0, 0 };
        int[] dy = { 0, 0, 1, -1 };

        while (q.Count > 0)
        {
            int cur = q.Dequeue();
            int cx = cur & 0xFFFF;
            int cy = cur >> 16;
            for (int d = 0; d < 4; d++)
            {
                int nx = cx + dx[d];
                int ny = cy + dy[d];
                if (nx < 0 || ny < 0 || nx >= w || ny >= h || bg[nx, ny]) continue;
                Color nc = refImg.GetPixel(x1 + nx, y1 + ny);
                if (IsLikelyBackdrop(nc, y1 + ny))
                {
                    bg[nx, ny] = true;
                    q.Enqueue((ny << 16) | nx);
                }
            }
        }

        // Also clear enclosed tan/cream backdrop holes between legs/stool legs (only in lower body region y >= 540)
        bool[,] visHole = new bool[w, h];
        for (int ly = 0; ly < h; ly++)
        {
            int gy = y1 + ly;
            if (gy < 535) continue;
            for (int lx = 0; lx < w; lx++)
            {
                if (bg[lx, ly] || visHole[lx, ly]) continue;
                Color c = refImg.GetPixel(x1 + lx, gy);
                // Strictly tan podium color (not white socks: white socks have B > 220 & R-B < 18)
                int lum = (int)(0.299 * c.R + 0.587 * c.G + 0.114 * c.B);
                bool isPodiumFill = (lum >= 182 && c.R >= c.G && c.G >= c.B && (c.R - c.B) >= 20 && (c.R - c.B) <= 58 && c.B <= 218);
                if (!isPodiumFill) continue;

                // Collect connected component of strict podium fill
                List<int> comp = new List<int>();
                Queue<int> hq = new Queue<int>();
                visHole[lx, ly] = true;
                hq.Enqueue((ly << 16) | lx);
                bool touchesSkinOrLight = false;
                int minCompY = gy;
                while (hq.Count > 0)
                {
                    int cur = hq.Dequeue();
                    int cx = cur & 0xFFFF;
                    int cy = cur >> 16;
                    comp.Add(cur);
                    if (y1 + cy < minCompY) minCompY = y1 + cy;
                    for (int d = 0; d < 4; d++)
                    {
                        int nx = cx + dx[d];
                        int ny = cy + dy[d];
                        if (nx < 0 || ny < 0 || nx >= w || ny >= h || bg[nx, ny] || visHole[nx, ny]) continue;
                        int ngy = y1 + ny;
                        Color nc = refImg.GetPixel(x1 + nx, ngy);
                        int nlum = (int)(0.299 * nc.R + 0.587 * nc.G + 0.114 * nc.B);
                        bool npf = (ngy >= 520 && nlum >= 168 && nc.R >= nc.G && nc.G >= nc.B && (nc.R - nc.B) >= 18 && (nc.R - nc.B) <= 62 && nc.B <= 220);
                        if (npf)
                        {
                            visHole[nx, ny] = true;
                            hq.Enqueue((ny << 16) | nx);
                        }
                        else if (ngy < 530)
                        {
                            touchesSkinOrLight = true;
                        }
                    }
                }
                // Clear if reasonable hole between legs / stool legs in podium zone
                if (!touchesSkinOrLight && comp.Count >= 18 && minCompY >= 535)
                {
                    foreach (int p in comp)
                    {
                        bg[p & 0xFFFF, p >> 16] = true;
                    }
                }
            }
        }

        // Remove thin backdrop halo (1px anti-aliased fringe adjacent to bg) and build alpha image
        byte[,] alpha = new byte[w, h];
        for (int ly = 0; ly < h; ly++)
        {
            for (int lx = 0; lx < w; lx++)
            {
                if (bg[lx, ly]) { alpha[lx, ly] = 0; continue; }
                // Count bg neighbors
                int bgN = 0;
                for (int oy = -1; oy <= 1; oy++)
                {
                    for (int ox = -1; ox <= 1; ox++)
                    {
                        if (ox == 0 && oy == 0) continue;
                        int nx = lx + ox, ny = ly + oy;
                        if (nx < 0 || ny < 0 || nx >= w || ny >= h || bg[nx, ny]) bgN++;
                    }
                }
                Color c = refImg.GetPixel(x1 + lx, y1 + ly);
                int lum = (int)(0.299 * c.R + 0.587 * c.G + 0.114 * c.B);
                if (bgN > 0 && lum > 175 && !IsDarkOutline(c))
                {
                    // Soft fade on bright fringe pixels touching background
                    int aVal = Math.Max(0, 255 - (lum - 160) * 3);
                    alpha[lx, ly] = (byte)Math.Min(255, aVal);
                }
                else
                {
                    alpha[lx, ly] = 255;
                }
            }
        }

        // Compute tight bounding box of opaque pixels (alpha >= 40)
        int minX = w, minY = h, maxX = -1, maxY = -1;
        for (int ly = 0; ly < h; ly++)
        {
            for (int lx = 0; lx < w; lx++)
            {
                if (alpha[lx, ly] >= 40)
                {
                    if (lx < minX) minX = lx;
                    if (lx > maxX) maxX = lx;
                    if (ly < minY) minY = ly;
                    if (ly > maxY) maxY = ly;
                }
            }
        }
        if (maxX < minX || maxY < minY) throw new Exception("Empty extraction for " + scaleName);

        int tw = maxX - minX + 1;
        int th = maxY - minY + 1;
        using (Bitmap outBmp = new Bitmap(tw, th, PixelFormat.Format32bppArgb))
        {
            for (int ly = 0; ly < th; ly++)
            {
                for (int lx = 0; lx < tw; lx++)
                {
                    byte a = alpha[minX + lx, minY + ly];
                    if (a == 0)
                    {
                        outBmp.SetPixel(lx, ly, Color.FromArgb(0, 0, 0, 0));
                    }
                    else
                    {
                        Color c = refImg.GetPixel(x1 + minX + lx, y1 + minY + ly);
                        outBmp.SetPixel(lx, ly, Color.FromArgb(a, c.R, c.G, c.B));
                    }
                }
            }
            Directory.CreateDirectory(Path.GetDirectoryName(outPath));
            outBmp.Save(outPath, ImageFormat.Png);
            Console.WriteLine(string.Format("Master {0}: {1}x{2} (headY={3}, footY={4})", scaleName, tw, th, y1 + minY, y1 + maxY));
        }
    }

    public static void GenerateScaledCharacters(string masterPath, string outDir)
    {
        Directory.CreateDirectory(outDir);
        using (Bitmap master = new Bitmap(masterPath))
        {
            for (int score = MinScore; score <= MaxScore; score++)
            {
                int targetH = ScoreToHeight(score);
                int targetW = Math.Max(16, (int)Math.Round(master.Width * (targetH / (double)master.Height)));
                using (Bitmap scaled = new Bitmap(targetW, targetH, PixelFormat.Format32bppArgb))
                using (Graphics g = Graphics.FromImage(scaled))
                {
                    g.Clear(Color.Transparent);
                    g.CompositingMode = CompositingMode.SourceCopy;
                    g.CompositingQuality = CompositingQuality.HighQuality;
                    g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                    g.SmoothingMode = SmoothingMode.HighQuality;
                    g.PixelOffsetMode = PixelOffsetMode.HighQuality;

                    using (ImageAttributes ia = new ImageAttributes())
                    {
                        ia.SetWrapMode(WrapMode.TileFlipXY);
                        g.DrawImage(master, new Rectangle(0, 0, targetW, targetH), 0, 0, master.Width, master.Height, GraphicsUnit.Pixel, ia);
                    }
                    string outPath = Path.Combine(outDir, score + ".png");
                    scaled.Save(outPath, ImageFormat.Png);
                }
            }
        }
    }

    public static void BuildStageBackground(string stageBasePath, string outStageBgPath)
    {
        using (Bitmap src = new Bitmap(stageBasePath))
        using (Bitmap canvas = new Bitmap(CanvasW, CanvasH, PixelFormat.Format32bppArgb))
        using (Graphics g = Graphics.FromImage(canvas))
        {
            g.CompositingQuality = CompositingQuality.HighQuality;
            g.InterpolationMode = InterpolationMode.HighQualityBicubic;
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.TextRenderingHint = TextRenderingHint.AntiAliasGridFit;

            // 1. Draw empty stage scaled cleanly to 1024x768
            g.DrawImage(src, new Rectangle(0, 0, CanvasW, CanvasH));

            // 2. 243+ Recommended band (B level: 24~36점 -> boundaries 23.5 and 36.5)
            float y50 = ScoreToHeadY(50.0f);    // 216.0 (A top)
            float yAB = ScoreToHeadY(36.5f);    // 334.8 (A/B boundary = 243+ upper bound)
            float yBC = ScoreToHeadY(23.5f);    // 449.2 (B/C boundary = 243+ lower bound)
            float y10 = ScoreToHeadY(10.0f);    // 568.0 (C bottom)

            float leftX = 32f;
            float rightX = 994f;

            // Subtle warm emerald-amber translucent band for 243+ recommended zone (B level: 24~36)
            using (SolidBrush recBrush = new SolidBrush(Color.FromArgb(24, 249, 115, 22)))
            {
                g.FillRectangle(recBrush, leftX, yAB, rightX - leftX, yBC - yAB);
            }

            // Soft baseline guidelines for 50 (A top) and 10 (C bottom)
            using (Pen subtlePen = new Pen(Color.FromArgb(90, 180, 162, 138), 1.2f))
            {
                g.DrawLine(subtlePen, leftX, y50, rightX, y50);
                g.DrawLine(subtlePen, leftX, y10, rightX, y10);
            }

            // 243+ Recommended boundary dashed lines (matching Plus243FocusChart orange dashed line)
            using (Pen recPen = new Pen(Color.FromArgb(190, 234, 88, 12), 1.8f))
            {
                recPen.DashPattern = new float[] { 5f, 4f };
                g.DrawLine(recPen, leftX, yAB, rightX, yAB);
                g.DrawLine(recPen, leftX, yBC, rightX, yBC);
            }

            // Right-side level labels (A level, B level 권장구간, C level)
            using (Font levelFont = new Font("Malgun Gothic", 14.0f, FontStyle.Bold, GraphicsUnit.Pixel))
            using (Font subFont = new Font("Malgun Gothic", 11.5f, FontStyle.Regular, GraphicsUnit.Pixel))
            using (SolidBrush textMuted = new SolidBrush(Color.FromArgb(215, 108, 92, 74)))
            using (SolidBrush textRec = new SolidBrush(Color.FromArgb(238, 194, 65, 12)))
            using (StringFormat sfRight = new StringFormat { Alignment = StringAlignment.Far, LineAlignment = StringAlignment.Center })
            {
                float labelRightX = 996f;
                float yA = (y50 + yAB) * 0.5f;
                float yB = (yAB + yBC) * 0.5f;
                float yC = (yBC + y10) * 0.5f;

                g.DrawString("A level", levelFont, textMuted, labelRightX, yA - 8f, sfRight);
                g.DrawString("37~50 과잉", subFont, textMuted, labelRightX, yA + 9f, sfRight);

                g.DrawString("B level", levelFont, textRec, labelRightX, yB - 8f, sfRight);
                g.DrawString("24~36 권장", subFont, textRec, labelRightX, yB + 9f, sfRight);

                g.DrawString("C level", levelFont, textMuted, labelRightX, yC - 8f, sfRight);
                g.DrawString("10~23 부족", subFont, textMuted, labelRightX, yC + 9f, sfRight);
            }

            canvas.Save(outStageBgPath, ImageFormat.Png);
            Console.WriteLine(string.Format("Stage background saved: {0} (y50={1:F1}, yAB={2:F1}, yBC={3:F1}, y10={4:F1})", outStageBgPath, y50, yAB, yBC, y10));
        }
    }

    public static void RenderVerifyComposite(string stageBgPath, string charsDir, int[] scores, string outPath)
    {
        string[] scales = { "cp", "np", "a", "fc", "ac" };
        int[] centers = { 156, 327, 498, 669, 840 };
        using (Bitmap bg = new Bitmap(stageBgPath))
        using (Bitmap canvas = new Bitmap(bg))
        using (Graphics g = Graphics.FromImage(canvas))
        {
            g.CompositingQuality = CompositingQuality.HighQuality;
            g.InterpolationMode = InterpolationMode.HighQualityBicubic;
            g.SmoothingMode = SmoothingMode.HighQuality;
            for (int i = 0; i < 5; i++)
            {
                string p = Path.Combine(charsDir, scales[i], scores[i] + ".png");
                using (Bitmap ch = new Bitmap(p))
                {
                    int x = centers[i] - (ch.Width / 2);
                    int y = FootY - ch.Height;
                    g.DrawImage(ch, x, y, ch.Width, ch.Height);
                }
            }
            canvas.Save(outPath, ImageFormat.Png);
        }
    }
}
"@

Add-Type -TypeDefinition $csharp -ReferencedAssemblies System.Drawing

Write-Host "[1/3] Extracting 5 master characters from attached reference..."
$refBmp = New-Object System.Drawing.Bitmap($refPath)
try {
  # Bounding boxes strictly below floating name badges (verified vertical gaps)
  [MindCrewBuilder]::ExtractMaster($refBmp, 'cp', 86, 240, 244, 666, (Join-Path $mastersDir 'cp.png'))
  [MindCrewBuilder]::ExtractMaster($refBmp, 'np', 262, 306, 408, 666, (Join-Path $mastersDir 'np.png'))
  [MindCrewBuilder]::ExtractMaster($refBmp, 'a',  426, 254, 588, 666, (Join-Path $mastersDir 'a.png'))
  [MindCrewBuilder]::ExtractMaster($refBmp, 'fc', 622, 370, 758, 666, (Join-Path $mastersDir 'fc.png'))
  [MindCrewBuilder]::ExtractMaster($refBmp, 'ac', 794, 290, 918, 666, (Join-Path $mastersDir 'ac.png'))
}
finally {
  $refBmp.Dispose()
}

Write-Host "[2/3] Building 243+ recommended-zone stage background (1024x768)..."
[MindCrewBuilder]::BuildStageBackground($stageBasePath, $stageBgPath)

Write-Host "[3/3] Generating 41 (10..50) x 5 = 205 proportional character PNGs..."
foreach ($scale in @('cp', 'np', 'a', 'fc', 'ac')) {
  $masterFile = Join-Path $mastersDir "$scale.png"
  $scaleDir = Join-Path $charsDir $scale
  [MindCrewBuilder]::GenerateScaledCharacters($masterFile, $scaleDir)
  $count = (Get-ChildItem -Path $scaleDir -Filter '*.png').Count
  Write-Host "  - $scale : $count files generated ($scaleDir)"
}

if ($GenerateVerifyPreview) {
  $tmpDir = Join-Path $root 'tmp-mind-crew-verify'
  New-Item -ItemType Directory -Force -Path $tmpDir | Out-Null
  [MindCrewBuilder]::RenderVerifyComposite($stageBgPath, $charsDir, @(43, 20, 33, 28, 42), (Join-Path $tmpDir 'verify-acba.png'))
  [MindCrewBuilder]::RenderVerifyComposite($stageBgPath, $charsDir, @(50, 10, 36, 24, 37), (Join-Path $tmpDir 'verify-bounds.png'))
  Write-Host "Verify previews saved in $tmpDir"
}

Write-Host "Done!"
