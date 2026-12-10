# Builds site/public/index.html: the public route page, published to the public artifact.
# It is site/index.html without the parts marked app (/*app*/ ... /*/app*/ in CSS and JS,
# <!--app--> ... <!--/app--> in HTML): auto-track only works in the desktop app, so a
# browser never runs that code. site/index.html stays the full source the tools test.
# Run after every change to site/index.html:  powershell -File site\build-public.ps1
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$src = [IO.File]::ReadAllText("$here\index.html", [Text.Encoding]::UTF8)
$out = [regex]::Replace($src, '(?s)\r?\n?/\*app\*/.*?/\*/app\*/', '')
$out = [regex]::Replace($out, '(?s)[ \t]*<!--app-->.*?<!--/app-->\r?\n?', '')
foreach ($left in 'app*/', '<!--app', 'trk', 'DESK') {
  if ($out.Contains($left)) { throw "App-only code left in the public page ('$left'): check the app markers" }
}
New-Item -ItemType Directory -Force "$here\public" | Out-Null
[IO.File]::WriteAllText("$here\public\index.html", $out, [Text.UTF8Encoding]::new($false))
"Wrote $here\public\index.html ($($src.Length) -> $($out.Length) chars)"
