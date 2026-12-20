param([string]$Jdk = "$env:ProgramFiles\Android\Android Studio\jbr",
      [string]$KeyStore = "$env:USERPROFILE\.android\debug.keystore")
$ErrorActionPreference = 'Stop'
$tools = "$env:ANDROID_HOME\build-tools\35.0.1"
$platform = "$env:ANDROID_HOME\platforms\android-35\android.jar"
$root = Split-Path $PSScriptRoot
$build = "$root\build\$([guid]::NewGuid())"
function Invoke-BuildTool($program) {
    & $program @args
    if ($LASTEXITCODE -ne 0) { throw "$program failed ($LASTEXITCODE)" }
}
New-Item -ItemType Directory -Path "$build\assets\mascot\hoshiguga","$build\classes" -Force | Out-Null
Push-Location $build
try {
    foreach ($file in 'index.html','app.js','quiz.js') { Copy-Item "$root\$file" assets }
    $mascot = "$root\mascot\hoshiguga"
    Copy-Item "$mascot\assets" assets\mascot\hoshiguga -Recurse
    Copy-Item "$mascot\guga-motion.css" assets\mascot\hoshiguga
    $manifest = Get-Content "$PSScriptRoot\AndroidManifest.xml" -Raw -Encoding UTF8
    New-Item -ItemType Directory res\drawable-nodpi | Out-Null
    if (Test-Path "$root\art\icon.png") {
        Copy-Item "$root\art\icon.png" res\drawable-nodpi
    } else {
        Copy-Item "$mascot\assets\icon.png" res\drawable-nodpi
    }
    Invoke-BuildTool "$tools\aapt2.exe" compile --dir res -o compiled.zip
    Set-Content AndroidManifest.xml $manifest -Encoding utf8
    Invoke-BuildTool "$tools\aapt2.exe" link -o base.apk -I $platform --manifest AndroidManifest.xml compiled.zip
    Invoke-BuildTool "$Jdk\bin\javac.exe" --release 8 -encoding UTF-8 -classpath $platform -d classes "$PSScriptRoot\MainActivity.java"
    Invoke-BuildTool "$Jdk\bin\jar.exe" cf code.jar -C classes .
    Invoke-BuildTool "$Jdk\bin\java.exe" -cp "$tools\lib\d8.jar" com.android.tools.r8.D8 --lib $platform --min-api 28 code.jar
    Invoke-BuildTool "$Jdk\bin\jar.exe" uf base.apk classes.dex assets
    Invoke-BuildTool "$tools\zipalign.exe" -f 4 base.apk aligned.apk
    if (!(Test-Path $KeyStore)) {
        Invoke-BuildTool "$Jdk\bin\keytool.exe" -genkeypair -keystore $KeyStore -alias androiddebugkey -storepass android -keypass android -keyalg RSA -validity 10000 -dname 'CN=Android Debug,O=Android,C=US'
    }
    $signer = "$tools\lib\apksigner.jar"
    Invoke-BuildTool "$Jdk\bin\java.exe" -jar $signer sign --ks $KeyStore --ks-key-alias androiddebugkey --ks-pass pass:android --out fe.apk aligned.apk
    Invoke-BuildTool "$Jdk\bin\java.exe" -jar $signer verify --verbose fe.apk
    Copy-Item fe.apk "$root\build\QuickQuiz-FE.apk" -Force
} finally { Pop-Location }
