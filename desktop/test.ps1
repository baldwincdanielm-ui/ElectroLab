$ErrorActionPreference = 'Stop'
$zip = Join-Path $PSScriptRoot ('dist\ElectroLab-' + (Get-Content "$PSScriptRoot\..\package.json" -Raw | ConvertFrom-Json).version + '-Portable-x64.zip')
$temp = New-Item -ItemType Directory -Path (Join-Path ([IO.Path]::GetTempPath()) ('ElectroLab-test-' + [guid]::NewGuid()))
$lab = Join-Path $temp.FullName 'ElectroLab'
try {
    [IO.Compression.ZipFile]::ExtractToDirectory($zip, $temp.FullName)
    $compiler = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
    $test = Join-Path $lab 'Smoke.exe'
    & $compiler /nologo /platform:x64 /codepage:65001 /r:System.Windows.Forms.dll /r:System.Drawing.dll "/r:$lab\ElectroLab.exe" "/r:$lab\Microsoft.Web.WebView2.Core.dll" "/out:$test" "$PSScriptRoot\Smoke.cs"
    if ($LASTEXITCODE) { throw 'Smoke test did not compile' }
    & $test
    if ($LASTEXITCODE) { throw 'Smoke test failed' }
} finally {
    # WebView2 may finish writing its temporary profile after the host exits.
    for ($i=0; $i -lt 30; $i++) {
        if ($temp.Parent.FullName -ne [IO.Path]::GetTempPath().TrimEnd('\') -or $temp.Name -notmatch '^ElectroLab-test-[a-f0-9-]{36}$') { break }
        Start-Sleep -Milliseconds 400
        try {
            Remove-Item -LiteralPath $temp.FullName -Force -Recurse -ErrorAction Stop
            break
        } catch { if ($i -eq 29) { Write-Warning $_ } }
    }
}
