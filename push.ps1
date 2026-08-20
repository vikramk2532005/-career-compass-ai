# Automated Git Push Script for Career Compass AI
$repoUrl = "https://github.com/vikramk2532005/-career-compass-ai.git"
$gitCmd = "git"

# 1. Check if Git is installed globally
if (Get-Command git -ErrorAction SilentlyContinue) {
    Write-Host "Git is already installed on your system." -ForegroundColor Green
} else {
    Write-Host "Git is not installed. Downloading a portable, lightweight version of Git (MinGit)..." -ForegroundColor Yellow
    $portableDir = Join-Path $PSScriptRoot ".git-portable"
    $zipPath = Join-Path $PSScriptRoot "mingit.zip"
    $gitCmd = Join-Path $portableDir "cmd\git.exe"

    if (-not (Test-Path $gitCmd)) {
        if (-not (Test-Path $portableDir)) {
            New-Item -ItemType Directory -Force -Path $portableDir | Out-Null
        }
        
        # Download MinGit (portable)
        $downloadUrl = "https://github.com/git-for-windows/git/releases/download/v2.45.2.windows.1/MinGit-2.45.2-64-bit.zip"
        Write-Host "Downloading MinGit..."
        Invoke-WebRequest -Uri $downloadUrl -OutFile $zipPath

        # Extract MinGit
        Write-Host "Extracting MinGit..."
        Expand-Archive -Path $zipPath -DestinationPath $portableDir -Force
        
        # Clean up zip
        Remove-Item -Force $zipPath
        Write-Host "MinGit set up successfully." -ForegroundColor Green
    } else {
        Write-Host "Portable Git is already present." -ForegroundColor Green
    }
}

# 2. Setup git repository
Write-Host "Initializing Git repository..." -ForegroundColor Cyan
& $gitCmd init

# Configure basic git info if not set
& $gitCmd config user.name "Vikram"
& $gitCmd config user.email "vikramk2052005@gmail.com"

# Stage all files
Write-Host "Staging files..." -ForegroundColor Cyan
& $gitCmd add .

# Commit
Write-Host "Committing files..." -ForegroundColor Cyan
& $gitCmd commit -m "Deploy Career Compass AI extracted project files"

# Set remote origin
Write-Host "Linking repository remote..." -ForegroundColor Cyan
& $gitCmd remote remove origin 2>$null
& $gitCmd remote add origin $repoUrl
& $gitCmd branch -M main

# Push to GitHub
Write-Host ""
Write-Host "Pushing to GitHub repository..." -ForegroundColor Magenta
Write-Host "GitHub will open a login popup to authenticate your credentials." -ForegroundColor Yellow
& $gitCmd push -u origin main --force

Write-Host ""
Write-Host "Push complete! Netlify should now detect the files and build successfully." -ForegroundColor Green
Read-Host "Press Enter to exit"
