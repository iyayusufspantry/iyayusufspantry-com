# Offline narration only. Uses an installed Windows voice; no upload or account change.
$ErrorActionPreference = 'Stop'
$pantryRepo = Split-Path -Parent $PSScriptRoot
$pantryVideoPlan = Join-Path $pantryRepo 'artifacts/launch-video-2026-11-15/plan.json'
$pantryPlan = Get-Content -Raw -LiteralPath $pantryVideoPlan | ConvertFrom-Json
Add-Type -AssemblyName System.Speech
$pantryNarrator = New-Object System.Speech.Synthesis.SpeechSynthesizer
try {
    $pantryNarrator.SelectVoice('Microsoft Zira Desktop')
    $pantryNarrator.Rate = 0
    $pantryNarrator.Volume = 100
    foreach ($pantryLine in $pantryPlan.utterances) {
        $pantryNarrator.SetOutputToWaveFile($pantryLine.wav)
        $pantryNarrator.Speak($pantryLine.text)
        $pantryNarrator.SetOutputToNull()
        Write-Output "Narrated $($pantryLine.key)"
    }
} finally {
    $pantryNarrator.Dispose()
}
