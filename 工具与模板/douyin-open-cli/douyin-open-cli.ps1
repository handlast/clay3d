$projectRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$env:DOUYIN_OPEN_CLI_AUTH_DIR = Join-Path $projectRoot '.local\douyin-open-cli-auth'
& (Join-Path $PSScriptRoot 'bin\douyin-open-cli.exe') @args
exit $LASTEXITCODE
