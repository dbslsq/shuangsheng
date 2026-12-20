param([switch]$Test)
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$csc="$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
& $csc /nologo /target:winexe /optimize+ /codepage:65001 /define:SOLO '/out:双生.exe' /win32icon:assets\neon.ico src\Twins.cs
if ($LASTEXITCODE) { exit $LASTEXITCODE }
if ($Test) {
    & $csc /nologo /codepage:65001 /out:TwinsTests.exe src\Twins.cs tests\TwinsTests.cs
    if ($LASTEXITCODE) { exit $LASTEXITCODE }
    & .\TwinsTests.exe
    exit $LASTEXITCODE
}
