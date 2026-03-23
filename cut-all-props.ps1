# Batch cut all Quilted Metropolis props
$rootDir = "d:\Fatman Playwright"
$outputDir = "stage/assets/props"

# List of prop images to cut
$props = @(
    "Fatman Quilted Metroplis Stage _lightbulb1.png_01/Fatman Quilted Metroplis Stage _lightbulb1.png_0001.png",
    "Fatman Quilted Metroplis Stage _lightbulb2.png_01/Fatman Quilted Metroplis Stage _lightbulb2.png_0001.png",
    "Fatman Quilted Metroplis Stage _pillar1.png_01/Fatman Quilted Metroplis Stage _pillar1.png_0001.png",
    "Fatman Quilted Metroplis Stage _pillar2.png_01/Fatman Quilted Metroplis Stage _pillar2.png_0001.png",
    "Fatman Quilted Metroplis Stage _rain-puddle1.png_01/Fatman Quilted Metroplis Stage _rain-puddle1.png_0001.png",
    "Fatman Quilted Metroplis Stage _rain-puddle2.png_01/Fatman Quilted Metroplis Stage _rain-puddle2.png_0001.png",
    "Fatman Quilted Metroplis Stage _streetlamp1.png_01/Fatman Quilted Metroplis Stage _streetlamp1.png_0001.png",
    "Fatman Quilted Metroplis Stage _streetlamp2.png_01/Fatman Quilted Metroplis Stage _streetlamp2.png_0001.png",
    "Fatman Quilted Metroplis Stage _trash-can-green.png_01/Fatman Quilted Metroplis Stage _trash-can-green.png_0001.png",
    "Fatman Quilted Metroplis Stage _velvet-curtain1.png_01/Fatman Quilted Metroplis Stage _velvet-curtain1.png_0001.png",
    "Fatman Quilted Metroplis Stage _velvet-curtain2.png_01/Fatman Quilted Metroplis Stage _velvet-curtain2.png_0001.png"
)

cd $rootDir
Write-Host "Cutting remaining Quilted Metropolis props..." -ForegroundColor Green

foreach ($prop in $props) {
    $inputPath = "stage/Quilted Metroplis props/$prop"
    Write-Host "Cutting: $prop" -ForegroundColor Yellow
    & npx tsx scripts/cut-spritesheet.ts $inputPath --output-dir $outputDir
    Write-Host "Done: $prop" -ForegroundColor Cyan
}

Write-Host "All props cut successfully!" -ForegroundColor Green
