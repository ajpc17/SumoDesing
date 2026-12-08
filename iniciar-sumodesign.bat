@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion
cd /d "%~dp0"
title SumoDesign - Iniciar y diagnosticar

:menu
cls
echo ==============================================
echo    SumoDesign - Panel de inicio
echo ==============================================
echo    1. Iniciar la aplicacion  [http://localhost:3000]
echo    2. Diagnostico completo   [busca que esta mal]
echo    3. Reinstalar dependencias [npm install]
echo    4. Limpiar cache y reiniciar
echo    5. Salir
echo.
set "op="
set /p op=Elige una opcion [1-5]: 
if "%op%"=="1" goto iniciar
if "%op%"=="2" goto diagnostico
if "%op%"=="3" goto reinstalar
if "%op%"=="4" goto limpiar
if "%op%"=="5" exit /b 0
goto menu

:: ---------------------------------------------------------------
:iniciar
cls
where node >nul 2>&1
if errorlevel 1 (
  echo [X] Node.js no esta instalado. Descargalo en https://nodejs.org ^(version 18 o superior^) y vuelve a abrir este archivo.
  pause & goto menu
)
if not exist package.json (
  echo [X] No encuentro package.json. Pon este archivo dentro de la carpeta sumodesign-app.
  pause & goto menu
)
if not exist .env.local (
  echo [X] Falta el archivo .env.local con tus llaves de Supabase. Copia .env.example como .env.local y completalo.
  pause & goto menu
)
if not exist node_modules (
  echo Instalando dependencias por primera vez, puede tardar unos minutos...
  call npm install
  if errorlevel 1 ( echo [X] Fallo npm install. Prueba la opcion 2 para ver el detalle. & pause & goto menu )
)
netstat -ano | findstr ":3000" | findstr "LISTENING" >nul 2>&1
if not errorlevel 1 (
  echo [!] El puerto 3000 ya esta en uso. Probablemente la app ya esta corriendo en otra ventana.
  echo     Abre http://localhost:3000 o cierra esa ventana y vuelve a intentar.
  start "" http://localhost:3000
  pause & goto menu
)
echo Iniciando SumoDesign... se abrira el navegador en unos segundos.
echo Los errores de la aplicacion apareceran en esta ventana. Para detenerla pulsa Ctrl+C.
echo.
start "" cmd /c "timeout /t 8 /nobreak >nul & start http://localhost:3000"
call npm run dev
echo.
echo La aplicacion se detuvo. Si fue por un error, copialo de arriba o usa la opcion 2.
pause & goto menu

:: ---------------------------------------------------------------
:reinstalar
cls
echo Reinstalando dependencias...
call npm install
echo.
if errorlevel 1 (echo [X] npm install fallo.) else (echo [OK] Dependencias instaladas.)
pause & goto menu

:limpiar
cls
if exist .next rmdir /s /q .next
echo [OK] Cache .next eliminada.
pause & goto iniciar

:: ---------------------------------------------------------------
:diagnostico
cls
set "LOG=%~dp0diagnostico.txt"
set /a ERRS=0
echo SumoDesign - diagnostico %date% %time% > "%LOG%"
echo ==============================================
echo    Diagnostico de SumoDesign
echo ==============================================
echo.

echo [1/6] Node.js y npm...
where node >nul 2>&1
if errorlevel 1 (
  echo   [X] Node.js no esta instalado. Descargalo en https://nodejs.org
  echo [X] Node.js no instalado >> "%LOG%"
  set /a ERRS+=1
  goto resumen
)
for /f %%v in ('node -v') do set NODEV=%%v
for /f %%v in ('npm -v') do set NPMV=%%v
echo   [OK] Node !NODEV! / npm !NPMV!
echo Node !NODEV! npm !NPMV! >> "%LOG%"

echo [2/6] Archivos del proyecto...
if not exist package.json (
  echo   [X] No encuentro package.json. Este archivo debe estar dentro de sumodesign-app.
  set /a ERRS+=1 & goto resumen
)
if not exist node_modules (
  echo   [!] Faltan las dependencias. Instalando...
  call npm install >> "%LOG%" 2>&1
  if errorlevel 1 ( echo   [X] Fallo npm install. Detalle en diagnostico.txt & set /a ERRS+=1 & goto resumen )
)
echo   [OK] Proyecto y dependencias presentes

echo [3/6] Variables de Supabase ^(.env.local^)...
set "SBURL=" & set "SBKEY=" & set "SITE="
if not exist .env.local (
  echo   [X] Falta .env.local. Copia .env.example como .env.local y completalo.
  set /a ERRS+=1 & goto resumen
)
for /f "usebackq tokens=1,* delims==" %%a in (".env.local") do (
  if "%%a"=="NEXT_PUBLIC_SUPABASE_URL" set "SBURL=%%b"
  if "%%a"=="NEXT_PUBLIC_SUPABASE_ANON_KEY" set "SBKEY=%%b"
  if "%%a"=="NEXT_PUBLIC_SITE_URL" set "SITE=%%b"
)
set "SBURL=!SBURL:"=!" & set "SBKEY=!SBKEY:"=!"
if "!SBURL!"=="" ( echo   [X] Falta NEXT_PUBLIC_SUPABASE_URL en .env.local & set /a ERRS+=1 )
if "!SBKEY!"=="" ( echo   [X] Falta NEXT_PUBLIC_SUPABASE_ANON_KEY en .env.local & set /a ERRS+=1 )
if "!SITE!"=="" ( echo   [!] Falta NEXT_PUBLIC_SITE_URL ^(usa http://localhost:3000^) )
echo !SBURL! | findstr /i "TU-PROYECTO" >nul && ( echo   [X] La URL todavia tiene el valor de ejemplo & set /a ERRS+=1 )
if "!SBURL!"=="" goto resumen
if "!SBKEY!"=="" goto resumen
echo   [OK] URL: !SBURL!

echo [4/6] Conexion con Supabase y tablas...
where curl >nul 2>&1
if errorlevel 1 ( echo   [!] No encuentro curl, me salto esta prueba. & goto compilar )
set "CODE="
for /f %%c in ('curl -s -o nul -m 15 -w "%%{http_code}" -H "apikey: !SBKEY!" "!SBURL!/rest/v1/"') do set CODE=%%c
if not "!CODE!"=="200" (
  echo   [X] No conecta con Supabase ^(respuesta !CODE!^). Revisa la URL y la clave anon, y que el proyecto no este pausado.
  echo Conexion Supabase: !CODE! >> "%LOG%"
  set /a ERRS+=1 & goto compilar
)
echo   [OK] Conecta con Supabase
for %%t in (talleres metodos_pago pedidos integrantes pagos inventario movimientos_inventario productos) do (
  set "C="
  for /f %%c in ('curl -s -o nul -m 15 -w "%%{http_code}" -H "apikey: !SBKEY!" -H "Authorization: Bearer !SBKEY!" "!SBURL!/rest/v1/%%t?select=id&limit=1"') do set C=%%c
  if "!C!"=="200" ( echo   [OK] Tabla %%t ) else ( echo   [X] Tabla %%t no responde ^(!C!^). Falta ejecutar una migracion. & echo Tabla %%t: !C! >> "%LOG%" & set /a ERRS+=1 )
)
call :rpc pedido_publico "{\"p_slug\":\"x\"}"
call :rpc mi_estado "{\"p_integrante\":\"00000000-0000-0000-0000-000000000000\"}"
call :rpc inscribir_integrante "{\"p_slug\":\"x\",\"p_nombre\":\"x\",\"p_talla\":\"M\",\"p_espalda\":\"\",\"p_detalle\":\"\"}"
call :rpc registrar_pago "{\"p_integrante\":\"00000000-0000-0000-0000-000000000000\",\"p_monto\":1,\"p_metodo\":\"efectivo\",\"p_referencia\":null,\"p_comprobante\":null}"
call :rpc coord_pedido "{\"p_token\":\"x\"}"
call :rpc coord_aprobar_diseno "{\"p_token\":\"x\"}"
call :rpc coord_pedir_correccion "{\"p_token\":\"x\",\"p_nota\":\"abc\"}"
call :rpc coord_repetir "{\"p_token\":\"x\",\"p_fecha\":\"2030-01-01\"}"

:compilar
echo [5/6] Revision de tipos ^(TypeScript^)...
call npx tsc --noEmit >> "%LOG%" 2>&1
if errorlevel 1 ( echo   [X] Hay errores de TypeScript. Detalle en diagnostico.txt & set /a ERRS+=1 ) else ( echo   [OK] Sin errores de tipos )

echo [6/6] Compilacion de produccion ^(tarda un minuto^)...
call npm run build >> "%LOG%" 2>&1
if errorlevel 1 ( echo   [X] La compilacion fallo. Detalle en diagnostico.txt & set /a ERRS+=1 ) else ( echo   [OK] Compila sin errores )

:resumen
echo.
echo ==============================================
if !ERRS! EQU 0 (
  echo   Todo en orden. Puedes iniciar la app con la opcion 1.
) else (
  echo   Se encontraron !ERRS! problema^(s^). Revisa las lineas con [X] de arriba.
  echo   Detalle completo en: diagnostico.txt
  echo   Mandame esas lineas o el archivo para ayudarte a corregirlo.
)
echo ==============================================
set "ab="
set /p ab=Abrir diagnostico.txt ahora? [s/n]: 
if /i "!ab!"=="s" start notepad "%LOG%"
pause & goto menu

:: Comprueba que una funcion de la base exista: 404 = falta la migracion; 200/400 = existe.
:rpc
set "R="
for /f %%c in ('curl -s -o nul -m 15 -w "%%{http_code}" -X POST -H "Content-Type: application/json" -H "apikey: !SBKEY!" -H "Authorization: Bearer !SBKEY!" -d %2 "!SBURL!/rest/v1/rpc/%1"') do set R=%%c
if "!R!"=="404" ( echo   [X] Funcion %1 no existe o sus parametros no coinciden. Falta una migracion. & echo Funcion %1: 404 >> "%LOG%" & set /a ERRS+=1 ) else ( echo   [OK] Funcion %1 )
exit /b
