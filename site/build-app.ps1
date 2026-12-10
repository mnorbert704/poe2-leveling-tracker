# Builds site/app/index.html: the desktop-app copy of the route page.
# It is site/index.html plus the manifest tag that asks for full access, which lets the
# installed app read the game's logs/Client.txt live. Public artifacts may not ask for
# full access, so this copy is published as a separate, private artifact.
# Run after every change to site/index.html:  powershell -File site\build-app.ps1
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$src = [IO.File]::ReadAllText("$here\index.html", [Text.Encoding]::UTF8)
$tag = '<script type="application/json" id="claude-artifacts-manifest">{"permissions":["full-access"]}</script>'
$out = $src.Replace('<link rel="preconnect"', "$tag`n<link rel=""preconnect""")
$out = $out.Replace('<title>PoE2 leveling route</title>', '<title>PoE2 leveling tracker</title>')
if ($out -eq $src) { throw "Anchor not found: index.html changed shape" }
New-Item -ItemType Directory -Force "$here\app" | Out-Null
[IO.File]::WriteAllText("$here\app\index.html", $out, [Text.UTF8Encoding]::new($false))
"Wrote $here\app\index.html"
