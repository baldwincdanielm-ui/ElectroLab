[Setup]
AppId={{20E6AD54-000B-47B6-A069-C6F35904E802}
AppName=ElectroLab
AppVersion={#AppVer}
AppPublisher=ElectroLab
AppPublisherURL=https://github.com/baldwincdanielm-ui/ElectroLab
AppSupportURL=https://github.com/baldwincdanielm-ui/ElectroLab/issues
VersionInfoVersion={#AppVer}.0
SetupArchitecture=x64
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0.17763
PrivilegesRequired=lowest
DefaultDirName={localappdata}\Programs\ElectroLab
DefaultGroupName=ElectroLab
DisableProgramGroupPage=yes
DisableDirPage=no
AllowNoIcons=yes
UninstallDisplayIcon={app}\ElectroLab.exe
OutputDir=dist
OutputBaseFilename=ElectroLab-{#AppVer}-Setup-x64
SetupIconFile=.cache\ElectroLab.ico
WizardStyle=modern
Compression=lzma2
SolidCompression=yes
CloseApplications=no
AppMutex=Local\ElectroLab.20E6AD54

[Languages]
Name: "zh"; MessagesFile: "compiler:Languages\ChineseSimplified.isl"
Name: "en"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"; Flags: unchecked

[Files]
Source: "out\ElectroLab\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs

[Icons]
Name: "{userprograms}\ElectroLab"; Filename: "{app}\ElectroLab.exe"; WorkingDir: "{app}"
Name: "{userdesktop}\ElectroLab"; Filename: "{app}\ElectroLab.exe"; WorkingDir: "{app}"; Tasks: desktopicon

[Run]
Filename: "{app}\ElectroLab.exe"; Description: "{cm:LaunchProgram,ElectroLab}"; Flags: nowait postinstall skipifsilent

[CustomMessages]
zh.WebViewMissing=此电脑未检测到 Microsoft Edge WebView2 运行时。请先安装运行时，再重新打开安装包。是否前往微软官网下载？%n%n如需离线安装，请选择 Evergreen 独立安装程序 (x64)。
en.WebViewMissing=Microsoft Edge WebView2 Runtime was not detected. Install the runtime and then restart Setup. Open the Microsoft download page?%n%nFor offline installation choose the Evergreen Standalone Installer (x64).

[Code]
function HasRuntime(Root: Integer): Boolean;
var Version: String;
begin
  Result := RegQueryStringValue(Root,
    'SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}',
    'pv', Version) and (Version <> '') and (Version <> '0.0.0.0');
end;

function InitializeSetup(): Boolean;
var Err: Integer;
begin
  Result := HasRuntime(HKLM32) or HasRuntime(HKCU);
  if not Result then
    if SuppressibleMsgBox(CustomMessage('WebViewMissing'), mbConfirmation, MB_YESNO, IDNO) = IDYES then
      ShellExec('open', 'https://developer.microsoft.com/microsoft-edge/webview2/', '', '', SW_SHOW, ewNoWait, Err);
end;
