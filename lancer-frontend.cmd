@echo off
chcp 65001 >nul
title ShopFlow - installation et lancement du frontend
echo.
echo === 1/4  Mise a jour de Node.js (version LTS) ===
echo Acceptez les conditions de winget et la fenetre Windows si elles s'affichent.
echo.
winget install --id OpenJS.NodeJS.LTS -e
if errorlevel 1 winget upgrade --id OpenJS.NodeJS.LTS -e

set "PATH=C:\Program Files\nodejs;%PATH%"

echo.
echo === 2/4  Verification de la version ===
node -v
node -e "process.exit(+process.versions.node.split('.')[0] >= 22 ? 0 : 1)"
if errorlevel 1 (
  echo.
  echo Node.js est toujours trop ancien. Desinstallez "Node.js" dans
  echo Parametres ^> Applications, puis relancez ce script.
  pause
  exit /b 1
)

rem Ajoute Node.js au PATH de l'utilisateur une fois pour toutes (sans rien ecraser).
powershell -NoProfile -Command "$p=[Environment]::GetEnvironmentVariable('Path','User'); if ($p -notlike '*Program Files\nodejs*') { [Environment]::SetEnvironmentVariable('Path', ($p.TrimEnd(';') + ';C:\Program Files\nodejs'), 'User') }"

echo.
echo === 3/4  Installation des dependances ===
cd /d "%~dp0frontend"
if exist node_modules rmdir /s /q node_modules
call npm install
if errorlevel 1 (
  echo L'installation a echoue. Copiez le message ci-dessus et envoyez-le a Claude.
  pause
  exit /b 1
)

echo.
echo === 4/4  Lancement du site : ouvrez http://localhost:5173 ===
start "" http://localhost:5173
call npm run dev
pause
