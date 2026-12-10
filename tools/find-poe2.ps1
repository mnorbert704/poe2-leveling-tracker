# Prints "source|install folder" for every Path of Exile 2 install the registry knows about.
# The same script is embedded in site/index.html (REGSCRIPT) for the desktop app; keep them in sync.
$ErrorActionPreference = 'SilentlyContinue'
$ProgressPreference = 'SilentlyContinue'
foreach ($r in 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall', 'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall', 'HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall') {
  Get-ChildItem $r | ForEach-Object { $p = Get-ItemProperty $_.PSPath; if ($p.DisplayName -like 'Path of Exile 2*' -and $p.InstallLocation) { 'registry|' + $p.InstallLocation } }
}
foreach ($k in 'HKCU:\Software\GrindingGearGames\Path of Exile 2', 'HKLM:\SOFTWARE\GrindingGearGames\Path of Exile 2', 'HKLM:\SOFTWARE\WOW6432Node\GrindingGearGames\Path of Exile 2') {
  $v = (Get-ItemProperty $k).InstallLocation; if ($v) { 'registry|' + $v }
}
$s = (Get-ItemProperty 'HKCU:\Software\Valve\Steam').SteamPath
if ($s) {
  $f = Join-Path $s 'steamapps\libraryfolders.vdf'
  if (Test-Path $f) {
    foreach ($m in [regex]::Matches((Get-Content $f -Raw), '"path"\s+"([^"]+)"')) {
      $d = Join-Path ($m.Groups[1].Value -replace '\\\\', '\') 'steamapps\common\Path of Exile 2'
      if (Test-Path $d) { 'steam library|' + $d }
    }
  }
}
