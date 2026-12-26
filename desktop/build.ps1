# Run with PowerShell 7 on Windows x64. No administrator access or .NET SDK required.
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
Push-Location $PSScriptRoot
try {
    $cache = Join-Path $PSScriptRoot '.cache'
    $app = Join-Path $PSScriptRoot 'out\ElectroLab'
    $dist = Join-Path $PSScriptRoot 'dist'
    $web = Join-Path $app 'web'
    New-Item -ItemType Directory -Force -Path $cache,$web,$dist | Out-Null
    $version = (Get-Content -Raw ..\package.json | ConvertFrom-Json).version
    if ($version -notmatch '^\d+\.\d+\.\d+$') { throw 'Expected a numeric app version.' }
    $compiler = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
    function Expand-DesktopDependency($name, $ver, $sha256) {
        $file = "$name.$ver.nupkg"
        $archive = Join-Path $cache $file
        if (!(Test-Path -LiteralPath $archive)) {
            $uri = "https://api.nuget.org/v3-flatcontainer/$name/$ver/$file"
            Invoke-WebRequest -Uri $uri -OutFile "$archive.part" -MaximumRetryCount 2
            Move-Item -LiteralPath "$archive.part" -Destination $archive
        }
        if ((Get-FileHash $archive).Hash -ne $sha256) { throw "Hash mismatch: $file" }
        $target = Join-Path $cache "$name.$ver"
        [IO.Compression.ZipFile]::ExtractToDirectory($archive, $target, $true)
        return $target
    }
    node ..\build.js
    if ($LASTEXITCODE) { throw 'Failed to build ElectroLab.html' }
    $sdk = Expand-DesktopDependency 'microsoft.web.webview2' '1.0.4402.50' 'ce932a5fc2e49a050839434eec3d31f8ff0b7cb8e2ffcc79cb541b256f4b1f2b'
    $inno = Expand-DesktopDependency 'tools.innosetup' '7.1.1' '116cc1548c861f2f9bb9aef9b3017ed834e49804b6435853a8b6ba2e8f76ba67'
    $icon = Join-Path $cache 'ElectroLab.ico'
    & .\icon.ps1 -File $icon
    $core = 'Microsoft.Web.WebView2.Core.dll'
    $forms = 'Microsoft.Web.WebView2.WinForms.dll'
    Copy-Item -LiteralPath "$sdk\lib\net462\$core","$sdk\lib\net462\$forms","$sdk\runtimes\win-x64\native\WebView2Loader.dll" -Destination $app
    Copy-Item -LiteralPath "$sdk\LICENSE.txt" -Destination "$app\WebView2-LICENSE.txt"
    Copy-Item -LiteralPath "$sdk\NOTICE.txt" -Destination "$app\WebView2-NOTICE.txt"
    Copy-Item -LiteralPath '..\LICENSE' -Destination "$app\LICENSE.txt"
    Copy-Item -LiteralPath '..\ElectroLab.html' -Destination "$web\index.html"
    $versionFile = Join-Path $cache 'Version.cs'
    "[assembly:System.Reflection.AssemblyVersion(""$version.0"")]" | Set-Content -LiteralPath $versionFile
    $references = @('/nologo','/platform:x64','/codepage:65001','/r:System.Windows.Forms.dll','/r:System.Drawing.dll',"/r:$app\$core","/r:$app\$forms")
    & $compiler @references /target:winexe /optimize+ "/win32icon:$icon" /win32manifest:ElectroLab.manifest "/out:$app\ElectroLab.exe" ElectroLab.cs $versionFile
    if ($LASTEXITCODE) { throw 'Failed to build the desktop host' }

    # Do not distribute stray files left by a previous build or desktop session.
    $expected = @($core,$forms,'WebView2Loader.dll','ElectroLab.exe','WebView2-LICENSE.txt','WebView2-NOTICE.txt','LICENSE.txt','web\index.html')
    $entries = Get-ChildItem -LiteralPath $app -Force -Recurse -File | ForEach-Object { [IO.Path]::GetRelativePath($app, $_.FullName) }
    if (Compare-Object $expected $entries) { throw "Unexpected file list under $app. Check the build directory." }
    & "$inno\tools\ISCC.exe" /Qp "/DAppVer=$version" setup.iss
    if ($LASTEXITCODE) { throw 'Failed to build the Windows installer' }
    $portable = Join-Path $dist "ElectroLab-$version-Portable-x64.zip"
    $setup = Join-Path $dist "ElectroLab-$version-Setup-x64.exe"
    [IO.Compression.ZipFile]::CreateFromDirectory($app,"$portable.tmp",[IO.Compression.CompressionLevel]::Optimal,$true)
    Move-Item -LiteralPath "$portable.tmp" -Destination $portable -Force
    Get-FileHash -LiteralPath $setup,$portable | ForEach-Object {
        $_.Hash.ToLowerInvariant() + '  ' + [IO.Path]::GetFileName($_.Path)
    } | Set-Content -Encoding ascii -LiteralPath "$dist\SHA256SUMS.txt"
    Get-ChildItem $dist | Format-Table Name,Length
} finally {
    Pop-Location
}
