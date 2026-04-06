$envFile = Get-Content ".env.local"
$envs = @("production", "preview", "development")

foreach ($line in $envFile) {
    $line = $line.Trim()
    if ($line -and !$line.StartsWith('#')) {
        $parts = $line -split '=', 2
        $name = $parts[0].Trim()
        $value = $parts[1].Trim().Trim('"')
        
        foreach ($env in $envs) {
            Write-Host "Setting $name for $env..." -ForegroundColor Gray
            Write-Output "`n" | vercel env add $name $env --value $value --force --yes 2>&1 | Out-Null
        }
        Write-Host "$name successfully set for all environments" -ForegroundColor Green
    }
}

Write-Host ""
Write-Host "All environment variables pushed to Vercel!" -ForegroundColor Cyan
